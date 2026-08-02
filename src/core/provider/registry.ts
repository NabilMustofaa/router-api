import { ProviderPlugin } from './base.js';

export class ProviderRegistry {
  private providers = new Map<string, ProviderPlugin>();

  register(provider: ProviderPlugin): void {
    this.providers.set(provider.metadata.id, provider);
  }

  get(id: string): ProviderPlugin | undefined {
    return this.providers.get(id);
  }

  getAll(): ProviderPlugin[] {
    // Sort by priority descending (higher priority first)
    return Array.from(this.providers.values()).sort(
      (a, b) => b.metadata.priority - a.metadata.priority
    );
  }
}

export const registry = new ProviderRegistry();
