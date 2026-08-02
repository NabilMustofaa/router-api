import { AIProvider } from './base.js';

export class ProviderRegistry {
  private providers = new Map<string, AIProvider>();

  register(provider: AIProvider): void {
    this.providers.set(provider.id, provider);
  }

  get(id: string): AIProvider | undefined {
    return this.providers.get(id);
  }

  getAll(): AIProvider[] {
    // Sort by priority descending (higher priority first)
    return Array.from(this.providers.values()).sort((a, b) => b.priority - a.priority);
  }
}

export const registry = new ProviderRegistry();
