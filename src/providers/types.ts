export interface ProviderHealth {
  status: 'UP' | 'DEGRADED' | 'DOWN';
  latency: number;
  error?: string;
}

export interface ModelInfo {
  id: string;
  name: string;
  capabilities: string[];
  contextWindow: number;
}

export interface StreamChunk {
  content: string;
  finishReason: 'stop' | 'length' | 'tool_calls' | 'content_filter' | null;
}
