import { ChatRequest, ChatResponse, EmbeddingRequest, EmbeddingResponse } from '../types/index.js';
import { ProviderHealth, ModelInfo, StreamChunk } from './types.js';

export interface AIProvider {
  readonly id: string;
  readonly name: string;
  readonly priority: number;
  
  health(): Promise<ProviderHealth>;
  models(): Promise<ModelInfo[]>;
  
  // modelOverride is the actual upstream model ID to use
  chat(request: ChatRequest, modelOverride?: string): Promise<ChatResponse>;
  stream(request: ChatRequest, modelOverride?: string): AsyncGenerator<StreamChunk, void, unknown>;
  
  embeddings?(request: EmbeddingRequest, modelOverride?: string): Promise<EmbeddingResponse>;
}
