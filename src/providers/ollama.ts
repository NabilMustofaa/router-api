import { ChatRequest, ChatResponse, EmbeddingRequest, EmbeddingResponse } from '../types/index.js';
import { AIProvider } from './base.js';
import { ProviderHealth, ModelInfo, StreamChunk } from './types.js';
import { config } from '../config/index.js';

export class OllamaProvider implements AIProvider {
  readonly id = 'ollama';
  readonly name = 'Ollama';
  readonly priority = 80; // Default priority below OpenRouter

  async health(): Promise<ProviderHealth> {
    const start = Date.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // 3s health check

      const res = await fetch(`${config.ollamaHost}/api/tags`, {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.status === 200) {
        return { status: 'UP', latency: Date.now() - start };
      } else {
        return { status: 'DEGRADED', latency: Date.now() - start, error: `HTTP status ${res.status}` };
      }
    } catch (err: any) {
      return { status: 'DOWN', latency: 0, error: err.message };
    }
  }

  async models(): Promise<ModelInfo[]> {
    try {
      const res = await fetch(`${config.ollamaHost}/api/tags`);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const data = (await res.json()) as any;
      return (data.models || []).map((m: any) => ({
        id: m.name,
        name: m.name,
        capabilities: ['chat', 'streaming', 'embeddings'],
        contextWindow: 2048,
      }));
    } catch {
      return [];
    }
  }

  async chat(request: ChatRequest, modelOverride?: string): Promise<ChatResponse> {
    const upstreamModel = modelOverride || request.model;
    const body = {
      model: upstreamModel,
      messages: request.messages,
      options: {
        temperature: request.temperature,
        top_p: request.top_p,
        num_predict: request.max_tokens,
      },
      stream: false,
    };

    const res = await fetch(`${config.ollamaHost}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Ollama API returned error: ${res.status} - ${errorText}`);
    }

    const ollamaRes = (await res.json()) as any;
    const id = `chatcmpl-${Math.random().toString(36).substring(2, 11)}`;

    return {
      id,
      object: 'chat.completion',
      created: Math.floor(Date.now() / 1000),
      model: request.model,
      choices: [
        {
          index: 0,
          message: {
            role: 'assistant',
            content: ollamaRes.message?.content || '',
          },
          logprobs: null,
          finish_reason: 'stop',
        },
      ],
      usage: {
        prompt_tokens: ollamaRes.prompt_eval_count || 0,
        completion_tokens: ollamaRes.eval_count || 0,
        total_tokens: (ollamaRes.prompt_eval_count || 0) + (ollamaRes.eval_count || 0),
      },
    };
  }

  async *stream(request: ChatRequest, modelOverride?: string): AsyncGenerator<StreamChunk, void, unknown> {
    const upstreamModel = modelOverride || request.model;
    const body = {
      model: upstreamModel,
      messages: request.messages,
      options: {
        temperature: request.temperature,
        top_p: request.top_p,
        num_predict: request.max_tokens,
      },
      stream: true,
    };

    const res = await fetch(`${config.ollamaHost}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Ollama API returned error: ${res.status} - ${errorText}`);
    }

    const reader = res.body;
    if (!reader) {
      throw new Error('Ollama streaming response has no body');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    for await (const chunk of reader as any) {
      buffer += decoder.decode(chunk, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        try {
          const parsed = JSON.parse(trimmed);
          const content = parsed.message?.content || '';
          const finishReason = parsed.done ? ('stop' as const) : null;
          
          if (content || finishReason) {
            yield { content, finishReason };
          }
        } catch {
          // Ignore parse errors on incomplete lines
        }
      }
    }
  }

  async embeddings(request: EmbeddingRequest, modelOverride?: string): Promise<EmbeddingResponse> {
    const upstreamModel = modelOverride || request.model;
    const inputs = Array.isArray(request.input) ? request.input : [request.input];

    const data = await Promise.all(
      inputs.map(async (inp, index) => {
        const promptStr = typeof inp === 'string' ? inp : JSON.stringify(inp);
        const res = await fetch(`${config.ollamaHost}/api/embeddings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: upstreamModel,
            prompt: promptStr,
          }),
        });

        if (!res.ok) {
          throw new Error(`Ollama embeddings HTTP error: ${res.status}`);
        }

        const json = (await res.json()) as any;
        return {
          object: 'embedding' as const,
          index,
          embedding: json.embedding,
        };
      })
    );

    return {
      object: 'list',
      data,
      model: request.model,
      usage: {
        prompt_tokens: 0,
        total_tokens: 0,
      },
    };
  }
}

export const ollamaProvider = new OllamaProvider();
export default ollamaProvider;
