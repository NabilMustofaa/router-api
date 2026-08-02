import { ChatRequest } from '../../types/index.js';
import { config, modelMappings, rules, UpstreamModel } from '../../shared/config/index.js';
import { registry } from '../provider/index.js';

import { Engine } from '../runtime/index.js';
import { HealthStatus } from '../../types/index.js';

export interface RoutingDecision {
  modelId: string;
  providerId: string;
  upstreamModelId: string;
  intent: 'general' | 'coding' | 'reasoning' | 'vision';
}

function isProviderConfigured(providerId: string): boolean {
  if (providerId === 'groq') return !!config.groqApiKey;
  if (providerId === 'openrouter') return !!config.openrouterApiKey;
  if (providerId === 'ollama') return true;
  return false;
}

export class RoutingEngine implements Engine {
  readonly id = 'routing';

  async initialize(): Promise<void> {
    console.log('[RoutingEngine] Routing engine initialized.');
  }

  async start(): Promise<void> {
    console.log('[RoutingEngine] Routing engine started.');
  }

  async stop(): Promise<void> {
    console.log('[RoutingEngine] Routing engine stopped.');
  }

  async health(): Promise<HealthStatus> {
    return { component: 'routing', status: 'UP' };
  }
  /**
   * Analyze the messages payload to check for attached images
   */
  private analyzeContext(messages: any[]): { hasImages: boolean; promptText: string } {
    let hasImages = false;
    let promptText = '';

    for (const message of messages) {
      if (Array.isArray(message.content)) {
        for (const contentBlock of message.content) {
          if (contentBlock && typeof contentBlock === 'object') {
            if (contentBlock.type === 'image_url') {
              hasImages = true;
            } else if (contentBlock.type === 'text') {
              promptText += ' ' + (contentBlock.text || '');
            }
          }
        }
      } else if (typeof message.content === 'string') {
        promptText += ' ' + message.content;
      }
    }

    return { hasImages, promptText: promptText.trim() };
  }

  /**
   * Detect intent based on context analysis and keyword matching
   */
  detectIntent(messages: any[]): 'general' | 'coding' | 'reasoning' | 'vision' {
    const { hasImages, promptText } = this.analyzeContext(messages);

    if (hasImages) {
      return 'vision';
    }

    const lower = promptText.toLowerCase();
    let codingHits = 0;
    let reasoningHits = 0;
    let visionHits = 0;

    for (const word of rules.coding) {
      if (lower.includes(word.toLowerCase())) codingHits++;
    }
    for (const word of rules.reasoning) {
      if (lower.includes(word.toLowerCase())) reasoningHits++;
    }
    for (const word of rules.vision) {
      if (lower.includes(word.toLowerCase())) visionHits++;
    }

    if (visionHits > codingHits && visionHits > reasoningHits && visionHits > 0) {
      return 'vision';
    }
    if (codingHits > reasoningHits && codingHits > 0) {
      return 'coding';
    }
    if (reasoningHits > codingHits && reasoningHits > 0) {
      return 'reasoning';
    }

    return 'general';
  }

  /**
   * Resolve intent to client model ID
   */
  private getModelForIntent(intent: 'general' | 'coding' | 'reasoning' | 'vision'): string {
    switch (intent) {
      case 'coding':
        return 'qwen3-coder';
      case 'reasoning':
        return 'deepseek-r1';
      case 'vision':
        return 'gemini-2.5-flash';
      case 'general':
      default:
        return 'llama-3-8b';
    }
  }

  /**
   * Route the incoming chat request
   */
  routeChat(request: ChatRequest): RoutingDecision {
    const intent = this.detectIntent(request.messages);
    
    // Default model resolution
    let modelId = request.model;
    
    // Bypassed if client specified a mapped model ID
    const isMappedModel = modelMappings.some((m) => m.id === modelId);
    if (!isMappedModel || modelId === 'auto') {
      modelId = this.getModelForIntent(intent);
    }

    const mapping = modelMappings.find((m) => m.id === modelId);
    if (!mapping) {
      throw new Error(`Model mapping not found for resolved model: ${modelId}`);
    }

    // Resolve the first configured active provider
    const upstream = mapping.upstream.find((u) => {
      const p = registry.get(u.providerId);
      return p && isProviderConfigured(u.providerId);
    });

    if (!upstream) {
      // Fallback to the highest priority upstream candidate even if not configured
      const fallback = mapping.upstream[0];
      return {
        modelId,
        providerId: fallback.providerId,
        upstreamModelId: fallback.upstreamModelId,
        intent,
      };
    }

    return {
      modelId,
      providerId: upstream.providerId,
      upstreamModelId: upstream.upstreamModelId,
      intent,
    };
  }

  /**
   * Get the next fallback provider for a model after a failure
   */
  getFallbackProvider(modelId: string, failedProviderId: string): UpstreamModel | null {
    const mapping = modelMappings.find((m) => m.id === modelId);
    if (!mapping) return null;

    const failedIndex = mapping.upstream.findIndex((u) => u.providerId === failedProviderId);
    if (failedIndex === -1) return null;

    // Search for next configured active provider in order
    for (let i = failedIndex + 1; i < mapping.upstream.length; i++) {
      const candidate = mapping.upstream[i];
      if (isProviderConfigured(candidate.providerId)) {
        return candidate;
      }
    }

    return null;
  }
}

export const routingEngine = new RoutingEngine();
export default routingEngine;
