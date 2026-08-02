import { 
  ProviderRequest, 
  ProviderResponse, 
  ProviderStreamChunk, 
  ProviderModel, 
  ProviderHealth, 
  Capability 
} from '../../types/index.js';

export interface ProviderMetadata {
  id: string;
  name: string;
  version: string;
  priority: number;
  supportsStreaming: boolean;
  supportsEmbeddings: boolean;
  supportsVision: boolean;
  supportsTools: boolean;
}

export interface ProviderPlugin {
  metadata: ProviderMetadata;

  initialize(): Promise<void>;
  shutdown(): Promise<void>;
  health(): Promise<ProviderHealth>;
  listModels(): Promise<ProviderModel[]>;

  chat(request: ProviderRequest): Promise<ProviderResponse>;
  stream(request: ProviderRequest): AsyncGenerator<ProviderStreamChunk, void, unknown>;
  
  // Optional embedding capabilities
  embeddings?(input: string[], modelId: string): Promise<number[][]>;
}

/**
 * Type helper for declaring a provider plugin
 */
export function defineProvider(plugin: ProviderPlugin): ProviderPlugin {
  return plugin;
}
