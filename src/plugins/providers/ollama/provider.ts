import { 
  ProviderRequest, 
  ProviderResponse, 
  ProviderStreamChunk, 
  ProviderModel, 
  ProviderHealth,
  Capability
} from '../../../types/index.js';
import { ProviderPlugin, defineProvider } from '../../../core/provider/base.js';
import { config } from '../../../shared/config/index.js';

export class OllamaProvider implements ProviderPlugin {
  readonly metadata = {
    id: 'ollama',
    name: 'Ollama',
    version: '1.0.0',
    priority: 80,
    supportsStreaming: true,
    supportsEmbeddings: true,
    supportsVision: false,
    supportsTools: false,
  };

  async initialize(): Promise<void> {}
  async shutdown(): Promise<void> {}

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
        return { provider: 'ollama', status: 'UP', latency: Date.now() - start };
      } else {
        return { provider: 'ollama', status: 'DEGRADED', latency: Date.now() - start };
      }
    } catch (err: any) {
      return { provider: 'ollama', status: 'DOWN', latency: Date.now() - start };
    }
  }

  async listModels(): Promise<ProviderModel[]> {
    try {
      const res = await fetch(`${config.ollamaHost}/api/tags`);
      if (!res.ok) return [];

      const data = (await res.json()) as any;
      return (data.models || []).map((m: any) => ({
        id: m.name,
        provider: 'ollama',
        name: m.name,
        contextWindow: 4096, // default ollama context window
        maxOutput: 2048,
        capabilities: ['chat', 'streaming', 'embedding'] as Capability[],
        enabled: true,
      }));
    } catch {
      return [];
    }
  }

  async chat(request: ProviderRequest): Promise<ProviderResponse> {
    const upstreamModel = request.routing.upstreamModelId || request.request.model;
    const body = {
      model: upstreamModel,
      messages: request.request.messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      options: {
        temperature: request.request.temperature,
        top_p: request.request.top_p,
        num_predict: request.request.max_tokens,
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
    return {
      model: request.routing.modelId,
      content: ollamaRes.message?.content || '',
      usage: {
        promptTokens: ollamaRes.prompt_eval_count || 0,
        completionTokens: ollamaRes.eval_count || 0,
        totalTokens: (ollamaRes.prompt_eval_count || 0) + (ollamaRes.eval_count || 0),
      },
      finishReason: 'stop',
    };
  }

  async *stream(request: ProviderRequest): AsyncGenerator<ProviderStreamChunk, void, unknown> {
    const upstreamModel = request.routing.upstreamModelId || request.request.model;
    const body = {
      model: upstreamModel,
      messages: request.request.messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      options: {
        temperature: request.request.temperature,
        top_p: request.request.top_p,
        num_predict: request.request.max_tokens,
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
      throw new Error(`Ollama Streaming API returned error: ${res.status} - ${errorText}`);
    }

    if (!res.body) {
      throw new Error('Ollama response stream is empty');
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;

          try {
            // Ollama streams JSON objects per line (NDJSON)
            const parsed = JSON.parse(trimmed);
            const content = parsed.message?.content || '';
            const finishReason = parsed.done ? 'stop' : null;

            if (content || finishReason) {
              yield { content, finishReason };
            }
          } catch {
            // Ignore incomplete chunks
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  async embeddings(inputs: string[], modelId: string): Promise<number[][]> {
    // Ollama's embeddings API only takes one string at a time, resolve concurrently
    const vectors = await Promise.all(
      inputs.map(async (promptStr) => {
        const res = await fetch(`${config.ollamaHost}/api/embeddings`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: modelId,
            prompt: promptStr,
          }),
        });

        if (!res.ok) {
          throw new Error(`Ollama embeddings HTTP error: ${res.status}`);
        }

        const json = (await res.json()) as any;
        return json.embedding as number[];
      })
    );

    return vectors;
  }
}

export default defineProvider(new OllamaProvider());
