import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { 
  ChatRequest, 
  EmbeddingRequest, 
  OpenAIChatResponse, 
  ChatChunkResponse,
  ProviderRequest,
  OpenAIEmbeddingResponse
} from '../../types/index.js';
import { registry } from '../../core/provider/index.js';
import { modelMappings, config } from '../../shared/config/index.js';
import { routingEngine } from '../../core/routing/engine.js';
import { graphifyEngine } from '../../core/knowledge/engine.js';
import { runtime } from '../../core/runtime/index.js';

function isProviderConfigured(providerId: string): boolean {
  if (providerId === 'groq') return !!config.groqApiKey;
  if (providerId === 'openrouter') return !!config.openrouterApiKey;
  if (providerId === 'ollama') return true;
  return false;
}

export const apiRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // GET /health
  fastify.get('/health', async (_request, _reply) => {
    const health = await runtime.getHealth();
    return {
      status: health.status,
      timestamp: Date.now(),
      providers: health.details.provider?.details || {},
    };
  });

  // GET /v1/models
  fastify.get('/v1/models', async (_request, _reply) => {
    return {
      object: 'list',
      data: modelMappings.map((m) => ({
        id: m.id,
        object: 'model',
        created: 1718582400,
        owned_by: 'system',
      })),
    };
  });

  // POST /v1/chat/completions
  fastify.post<{ Body: ChatRequest }>('/v1/chat/completions', async (request, reply) => {
    const { messages, stream } = request.body;

    if (!messages || messages.length === 0) {
      reply.status(400);
      return {
        error: {
          message: 'messages array is required and cannot be empty',
          type: 'invalid_request_error',
          code: 'parameter_missing',
        },
      };
    }

    try {
      // Extract sessionId if exists in metadata and backup last user prompt before any injection
      const sessionId = request.body.metadata?.session_id;
      const lastUserMsg = request.body.messages.filter((m) => m.role === 'user').pop()?.content || '';

      // Load and inject memory summary
      let summary = '';
      if (sessionId) {
        const retrieved = await graphifyEngine.retrieveSummary(sessionId);
        if (retrieved) {
          summary = retrieved;
          request.body.messages = graphifyEngine.injectSummary(request.body.messages, summary);
        }
      }

      // 1. Let the routing engine make the initial decision
      const decision = routingEngine.routeChat(request.body);
      let providerId = decision.providerId;
      let upstreamModelId = decision.upstreamModelId || '';
      const modelId = decision.modelId;

      let provider = registry.get(providerId);

      // Loop for retries/failover
      while (true) {
        if (!provider) {
          const fallback = routingEngine.getFallbackProvider(modelId, providerId);
          if (fallback) {
            fastify.log.info(`Provider ${providerId} not found, failing over to ${fallback.providerId}`);
            providerId = fallback.providerId;
            upstreamModelId = fallback.upstreamModelId;
            provider = registry.get(providerId);
            continue;
          } else {
            reply.status(503);
            return {
              error: {
                message: `No active provider found for model ${modelId}`,
                type: 'api_error',
                code: 'provider_not_found',
              },
            };
          }
        }

        try {
          fastify.log.info(`Routing request to provider: ${providerId} using upstream model: ${upstreamModelId} (Intent: ${decision.intent})`);
          
          // Build ProviderRequest domain object
          const providerRequest: ProviderRequest = {
            request: request.body,
            routing: {
              providerId,
              modelId,
              capabilities: [],
              fallbackProviders: [],
              stream: !!stream,
              upstreamModelId,
            },
            context: {
              summary: summary || '',
              entities: [],
              relations: [],
              memories: [],
            },
          };

          if (stream) {
            reply.raw.writeHead(200, {
              'Content-Type': 'text/event-stream',
              'Cache-Control': 'no-cache',
              'Connection': 'keep-alive',
            });

            const chunkId = `chatcmpl-${Math.random().toString(36).substring(2, 11)}`;
            const created = Math.floor(Date.now() / 1000);
            let isFirst = true;
            let fullContent = '';

            const generator = provider.stream(providerRequest);
            
            for await (const chunk of generator) {
              if (chunk.content) {
                fullContent += chunk.content;
              }
              const sseChunk: ChatChunkResponse = {
                id: chunkId,
                object: 'chat.completion.chunk',
                created,
                model: decision.modelId, // Echo resolved model ID
                choices: [
                  {
                    index: 0,
                    delta: isFirst 
                      ? { role: 'assistant', content: chunk.content } 
                      : { content: chunk.content },
                    logprobs: null,
                    finish_reason: (chunk.finishReason as any) || null,
                  },
                ],
              };
              isFirst = false;
              reply.raw.write(`data: ${JSON.stringify(sseChunk)}\n\n`);
            }

            reply.raw.write('data: [DONE]\n\n');
            reply.raw.end();

            // Trigger background summary update after sending all chunks
            if (sessionId && lastUserMsg && fullContent) {
              graphifyEngine.updateSummary(sessionId, lastUserMsg, fullContent).catch((err) => {
                fastify.log.error(`[Graphify] Background summary update error: ${err.message || err}`);
              });
            }
            return;
          } else {
            const response = await provider.chat(providerRequest);
            
            // Map ProviderResponse to OpenAI ChatResponse
            const openAIResponse: OpenAIChatResponse = {
              id: `chatcmpl-${Math.random().toString(36).substring(2, 11)}`,
              object: 'chat.completion',
              created: Math.floor(Date.now() / 1000),
              model: response.model,
              choices: [
                {
                  index: 0,
                  message: {
                    role: 'assistant',
                    content: response.content,
                  },
                  logprobs: null,
                  finish_reason: (response.finishReason as any) || 'stop',
                },
              ],
              usage: {
                prompt_tokens: response.usage.promptTokens,
                completion_tokens: response.usage.completionTokens,
                total_tokens: response.usage.totalTokens,
              },
            };

            // Trigger background summary update
            const assistantMsg = response.content || '';
            if (sessionId && lastUserMsg && assistantMsg) {
              graphifyEngine.updateSummary(sessionId, lastUserMsg, assistantMsg).catch((err) => {
                fastify.log.error(`[Graphify] Background summary update error: ${err.message || err}`);
              });
            }

            return openAIResponse;
          }
        } catch (err: any) {
          fastify.log.error(`Call to provider ${providerId} failed: ${err.message || err}`);
          
          const fallback = routingEngine.getFallbackProvider(modelId, providerId);
          if (fallback) {
            fastify.log.warn(`Failing over to next provider: ${fallback.providerId} using upstream model: ${fallback.upstreamModelId}`);
            providerId = fallback.providerId;
            upstreamModelId = fallback.upstreamModelId || '';
            provider = registry.get(providerId);
            continue;
          } else {
            throw err;
          }
        }
      }
    } catch (err: any) {
      fastify.log.error(err);
      reply.status(502);
      return {
        error: {
          message: err.message || 'Bad Gateway: Error communicating with AI provider(s)',
          type: 'api_error',
        },
      };
    }
  });

  // POST /v1/embeddings
  fastify.post<{ Body: EmbeddingRequest }>('/v1/embeddings', async (request, reply) => {
    const { model, input } = request.body;

    if (!input) {
      reply.status(400);
      return {
        error: {
          message: 'input is required',
          type: 'invalid_request_error',
          code: 'parameter_missing',
        },
      };
    }

    const mapping = modelMappings.find((m) => m.id === model);
    if (!mapping) {
      reply.status(400);
      return {
        error: {
          message: `Model ${model} is not supported or mapped`,
          type: 'invalid_request_error',
          code: 'model_not_found',
        },
      };
    }

    const upstream = mapping.upstream.find((u) => {
      const p = registry.get(u.providerId);
      return p && typeof p.embeddings === 'function' && isProviderConfigured(u.providerId);
    });

    if (!upstream) {
      reply.status(503);
      return {
        error: {
          message: `No active provider found for embedding model ${model}`,
          type: 'api_error',
          code: 'provider_not_found',
        },
      };
    }

    const provider = registry.get(upstream.providerId)!;

    try {
      const inputs = Array.isArray(input) ? input : [input];
      const vectors = await provider.embeddings!(inputs, upstream.upstreamModelId);
      
      const openAIEmbeddingResponse: OpenAIEmbeddingResponse = {
        object: 'list',
        data: vectors.map((vec, index) => ({
          object: 'embedding',
          index,
          embedding: vec,
        })),
        model: request.body.model,
        usage: {
          prompt_tokens: 0,
          total_tokens: 0,
        },
      };

      return openAIEmbeddingResponse;
    } catch (err: any) {
      fastify.log.error(err);
      reply.status(502);
      return {
        error: {
          message: err.message || 'Bad Gateway: Error communicating with AI provider',
          type: 'api_error',
        },
      };
    }
  });
};

export default apiRoutes;
