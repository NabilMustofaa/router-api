import { ChatRequest, ChatResponse } from '../types/index.js';
import { AIProvider } from './base.js';
import { ProviderHealth, ModelInfo, StreamChunk } from './types.js';
import { config } from '../config/index.js';

export class OpenRouterProvider implements AIProvider {
  readonly id = 'openrouter';
  readonly name = 'OpenRouter';
  readonly priority = 90; // Default priority below Groq

  private getHeaders() {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.openrouterApiKey}`,
      'HTTP-Referer': 'https://github.com/NabilMustofaa/router-api',
      'X-Title': 'AI Router for OpenClaw',
    };
  }

  async health(): Promise<ProviderHealth> {
    if (!config.openrouterApiKey) {
      return { status: 'DOWN', latency: 0, error: 'API key not configured' };
    }

    const start = Date.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const res = await fetch('https://openrouter.ai/api/v1/models', {
        headers: this.getHeaders(),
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
    if (!config.openrouterApiKey) return [];
    try {
      const res = await fetch('https://openrouter.ai/api/v1/models', {
        headers: this.getHeaders(),
      });
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const data = (await res.json()) as any;
      return data.data.map((m: any) => ({
        id: m.id,
        name: m.name || m.id,
        capabilities: ['chat', 'streaming'],
        contextWindow: m.context_length || 4096,
      }));
    } catch {
      return [];
    }
  }

  async chat(request: ChatRequest, modelOverride?: string): Promise<ChatResponse> {
    if (!config.openrouterApiKey) {
      throw new Error('OpenRouter API Key is not configured');
    }

    const upstreamModel = modelOverride || request.model;
    const body = {
      model: upstreamModel,
      messages: request.messages,
      temperature: request.temperature,
      top_p: request.top_p,
      max_tokens: request.max_tokens,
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

    return (await res.json()) as ChatResponse;
  }

  async *stream(request: ChatRequest, modelOverride?: string): AsyncGenerator<StreamChunk, void, unknown> {
    if (!config.openrouterApiKey) {
      throw new Error('OpenRouter API Key is not configured');
    }

    const upstreamModel = modelOverride || request.model;
    const body = {
      model: upstreamModel,
      messages: request.messages,
      temperature: request.temperature,
      top_p: request.top_p,
      max_tokens: request.max_tokens,
      stream: true,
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

    const reader = res.body;
    if (!reader) {
      throw new Error('OpenRouter streaming response has no body');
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
        if (trimmed === 'data: [DONE]') return;

        if (trimmed.startsWith('data: ')) {
          try {
            const rawJson = trimmed.slice(6);
            const parsed = JSON.parse(rawJson);
            const content = parsed.choices?.[0]?.delta?.content || '';
            const finishReason = parsed.choices?.[0]?.finish_reason || null;

            if (content || finishReason) {
              yield { content, finishReason };
            }
          } catch {
            // Ignore parse errors on incomplete lines
          }
        }
      }
    }
  }
}

export const openRouterProvider = new OpenRouterProvider();
export default openRouterProvider;
