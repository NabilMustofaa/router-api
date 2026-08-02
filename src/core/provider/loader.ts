import { readFileSync, readdirSync, existsSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { ProviderPlugin } from './base.js';
import { registry } from './registry.js';

export class PluginLoader {
  /**
   * Scan and dynamically import provider plugins from the plugins path
   */
  async loadPlugins(): Promise<void> {
    const __dirname = fileURLToPath(new URL('.', import.meta.url));
    // Path to plugins relative to loader path (both src/ and dist/ structures share the same depth)
    const pluginsDir = join(__dirname, '../../plugins/providers');

    if (!existsSync(pluginsDir)) {
      console.warn(`[PluginLoader] Plugins directory not found at: ${pluginsDir}`);
      return;
    }

    const dirs = readdirSync(pluginsDir, { withFileTypes: true })
      .filter((dirent) => dirent.isDirectory())
      .map((dirent) => dirent.name);

    for (const dirName of dirs) {
      try {
        const pluginPath = join(pluginsDir, dirName, 'provider.js');
        if (!existsSync(pluginPath)) {
          console.warn(`[PluginLoader] Plugin entry file not found at: ${pluginPath}`);
          continue;
        }

        // Dynamically import using standard file protocol for Windows compatibility
        const fileUrl = `file:///${pluginPath.replace(/\\/g, '/')}`;
        const module = await import(fileUrl);
        const plugin = module.default as ProviderPlugin;

        if (this.validatePlugin(plugin)) {
          registry.register(plugin);
          console.log(`[PluginLoader] Successfully initialized and loaded plugin: "${plugin.metadata.id}" v${plugin.metadata.version}`);
        } else {
          console.error(`[PluginLoader] Invalid provider plugin implementation in "${dirName}"`);
        }
      } catch (err: any) {
        console.error(`[PluginLoader] Failed to load plugin in folder "${dirName}":`, err.message || err);
      }
    }
  }

  /**
   * Validate if the imported module strictly complies with the ProviderPlugin interface
   */
  private validatePlugin(plugin: any): plugin is ProviderPlugin {
    return (
      plugin &&
      plugin.metadata &&
      typeof plugin.metadata.id === 'string' &&
      typeof plugin.metadata.name === 'string' &&
      typeof plugin.metadata.version === 'string' &&
      typeof plugin.initialize === 'function' &&
      typeof plugin.shutdown === 'function' &&
      typeof plugin.health === 'function' &&
      typeof plugin.listModels === 'function' &&
      typeof plugin.chat === 'function' &&
      typeof plugin.stream === 'function'
    );
  }
}

export const pluginLoader = new PluginLoader();
export default pluginLoader;
