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

export class OpenRouterProvider implements ProviderPlugin {
  readonly metadata = {
    id: 'openrouter',
    name: 'OpenRouter',
    version: '1.0.0',
    priority: 90,
    supportsStreaming: true,
    supportsEmbeddings: false,
    supportsVision: false,
    supportsTools: true,
  };

  async initialize(): Promise<void> {}
  async shutdown(): Promise<void> {}

  private getHeaders() {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.openrouterApiKey}`,
      'HTTP-Referer': 'https://github.com/NabilMustofaa/router-api',
      'X-Title': 'AI Router',
    };
  }

  async health(): Promise<ProviderHealth> {
    if (!config.openrouterApiKey) {
      return { provider: 'openrouter', status: 'DOWN', latency: 0 };
    }

    const start = Date.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s health timeout

      const res = await fetch('https://openrouter.ai/api/v1/models', {
        headers: this.getHeaders(),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.status === 200) {
        return { provider: 'openrouter', status: 'UP', latency: Date.now() - start };
      } else {
        return { provider: 'openrouter', status: 'DEGRADED', latency: Date.now() - start };
      }
    } catch (err: any) {
      return { provider: 'openrouter', status: 'DOWN', latency: Date.now() - start };
    }
  }

  async listModels(): Promise<ProviderModel[]> {
    if (!config.openrouterApiKey) return [];

    try {
      const res = await fetch('https://openrouter.ai/api/v1/models', {
        headers: this.getHeaders(),
      });
      if (!res.ok) return [];

      const data = (await res.json()) as any;
      return (data.data || []).map((m: any) => ({
        id: m.id,
        provider: 'openrouter',
        name: m.name || m.id,
        contextWindow: m.context_length || 8192,
        maxOutput: 4096,
        capabilities: ['chat', 'streaming'] as Capability[],
        enabled: true,
      }));
    } catch {
      return [];
    }
  }

  async chat(request: ProviderRequest): Promise<ProviderResponse> {
    if (!config.openrouterApiKey) {
      throw new Error('OpenRouter API Key is not configured');
    }

    const upstreamModel = request.routing.upstreamModelId || request.request.model;
    const body = {
      model: upstreamModel,
      messages: request.request.messages,
      temperature: request.request.temperature,
      top_p: request.request.top_p,
      max_tokens: request.request.max_tokens,
      stream: false,
    };

    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`OpenRouter API returned error: ${res.status} - ${errorText}`);
    }

    const openRouterRes = (await res.json()) as any;
    return {
      model: request.routing.modelId,
      content: openRouterRes.choices?.[0]?.message?.content || '',
      usage: {
        promptTokens: openRouterRes.usage?.prompt_tokens || 0,
        completionTokens: openRouterRes.usage?.completion_tokens || 0,
        totalTokens: openRouterRes.usage?.total_tokens || 0,
      },
      finishReason: openRouterRes.choices?.[0]?.finish_reason || 'stop',
    };
  }

  async *stream(request: ProviderRequest): AsyncGenerator<ProviderStreamChunk, void, unknown> {
    if (!config.openrouterApiKey) {
      throw new Error('OpenRouter API Key is not configured');
    }

    const upstreamModel = request.routing.upstreamModelId || request.request.model;
    const body = {
      model: upstreamModel,
      messages: request.request.messages,
      temperature: request.request.temperature,
      top_p: request.request.top_p,
      max_tokens: request.request.max_tokens,
      stream: true,
    };

    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`OpenRouter Streaming API returned error: ${res.status} - ${errorText}`);
    }

    if (!res.body) {
      throw new Error('OpenRouter response stream is empty');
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
          if (!trimmed || trimmed === 'data: [DONE]') continue;

          if (trimmed.startsWith('data: ')) {
            try {
              const dataStr = trimmed.slice(6);
              const parsed = JSON.parse(dataStr);
              const content = parsed.choices?.[0]?.delta?.content || '';
              const finishReason = parsed.choices?.[0]?.finish_reason || null;

              if (content || finishReason) {
                yield { content, finishReason };
              }
            } catch {
              // Ignore partial chunk parse errors
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }
}

export default defineProvider(new OpenRouterProvider());
