import { Engine } from '../runtime/index.js';
import { HealthStatus } from '../../types/index.js';
import { pluginLoader } from './loader.js';
import { registry } from './registry.js';
import { config } from '../../shared/config/index.js';

function isProviderConfigured(providerId: string): boolean {
  if (providerId === 'groq') return !!config.groqApiKey;
  if (providerId === 'openrouter') return !!config.openrouterApiKey;
  if (providerId === 'ollama') return true;
  return false;
}

export class ProviderEngine implements Engine {
  readonly id = 'provider';

  async initialize(): Promise<void> {
    // Dynamically scan and load ESM plugins
    await pluginLoader.loadPlugins();
    console.log('[ProviderEngine] Provider plugins dynamic load initialization complete.');
  }

  async start(): Promise<void> {
    const plugins = registry.getAll();
    for (const p of plugins) {
      console.log(`[ProviderEngine] Running lifecycle boot for: "${p.metadata.id}"`);
      await p.initialize();
    }
    console.log('[ProviderEngine] Provider engine startup complete.');
  }

  async stop(): Promise<void> {
    const plugins = registry.getAll();
    for (const p of plugins) {
      console.log(`[ProviderEngine] Running lifecycle shutdown for: "${p.metadata.id}"`);
      await p.shutdown();
    }
    console.log('[ProviderEngine] Provider engine stopped.');
  }

  async health(): Promise<HealthStatus> {
    const plugins = registry.getAll();
    const details: Record<string, any> = {};
    let overallStatus = 'UP';

    for (const p of plugins) {
      if (isProviderConfigured(p.metadata.id)) {
        try {
          const h = await p.health();
          details[p.metadata.id] = h;
          if (h.status === 'DOWN') {
            overallStatus = 'DEGRADED';
          }
        } catch (err: any) {
          overallStatus = 'DEGRADED';
          details[p.metadata.id] = { status: 'DOWN', error: err.message || err };
        }
      }
    }

    return {
      component: 'provider',
      status: overallStatus,
      details,
    };
  }
}

export const providerEngine = new ProviderEngine();
export default providerEngine;
