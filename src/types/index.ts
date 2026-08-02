// --- Phase 2 Domain Models (Internal representation) ---

export type Capability =
  | 'chat'
  | 'vision'
  | 'reasoning'
  | 'coding'
  | 'streaming'
  | 'tool_calling'
  | 'json_mode'
  | 'structured_output'
  | 'audio'
  | 'embedding';

export interface Metadata {
  budget?: 'low' | 'balanced' | 'high';
  latency?: 'fast' | 'balanced';
  workspace?: string;
  tags?: string[];
  session_id?: string; // Phase 1 compatibility
}

export interface ToolDefinition {
  name: string;
  description: string;
  schema: object;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  name?: string;
  tool_call_id?: string;
}

export interface ChatRequest {
  id: string;
  sessionId?: string;
  userId?: string;
  model: string;
  stream: boolean;
  messages: ChatMessage[];
  metadata?: Metadata;
  tools?: ToolDefinition[];
  temperature?: number;
  top_p?: number;
  max_tokens?: number;
  presence_penalty?: number;
  frequency_penalty?: number;
  tool_choice?: any;
  response_format?: { type: 'json_object' | 'text' };
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface Choice {
  index: number;
  message: ChatMessage;
  finishReason: string | null;
}

export interface ChatResponse {
  id: string;
  model: string;
  provider: string;
  choices: Choice[];
  usage: TokenUsage;
}

export interface RoutingDecision {
  providerId: string;
  modelId: string;
  capabilities: Capability[];
  fallbackProviders: string[];
  stream: boolean;
  upstreamModelId?: string; // Phase 1 compatibility
  intent?: 'general' | 'coding' | 'reasoning' | 'vision'; // Phase 1 compatibility
}

export interface GraphNode {
  id: string;
  type: string;
  value: string;
  score: number;
}

export interface GraphEdge {
  from: string;
  to: string;
  relation: string;
}

export interface MemoryEntry {
  id: string;
  type: 'session' | 'user' | 'project' | 'summary';
  content: string;
  importance: number;
}

export interface KnowledgeContext {
  summary: string;
  entities: GraphNode[];
  relations: GraphEdge[];
  memories: MemoryEntry[];
}

export interface ProviderRequest {
  request: ChatRequest;
  routing: RoutingDecision;
  context: KnowledgeContext;
}

export interface ProviderResponse {
  model: string;
  content: string;
  usage: TokenUsage;
  finishReason: string;
}

export interface ProviderStreamChunk {
  content: string;
  finishReason: string | null;
}

export interface ProviderModel {
  id: string;
  provider: string;
  name: string;
  contextWindow: number;
  maxOutput: number;
  capabilities: Capability[];
  enabled: boolean;
}

export interface EventRecord {
  id: string;
  type: string;
  timestamp: number;
  payload: unknown;
}

export interface ProviderHealth {
  provider: string;
  status: 'UP' | 'DOWN' | 'DEGRADED';
  latency: number;
}

export interface EmbeddingRequest {
  model: string;
  input: string[];
}

export interface EmbeddingResponse {
  vectors: number[][];
}

export interface HealthStatus {
  component: string;
  status: string;
  details?: Record<string, unknown>;
}

// --- External / Adapter Compatibility types (OpenAI compatible API) ---

export interface Message extends ChatMessage {}

export interface ChatChoice {
  index: number;
  message: ChatMessage;
  logprobs: any | null;
  finish_reason: 'stop' | 'length' | 'tool_calls' | 'content_filter' | null;
}

// Rename OpenAI ChatResponse to avoid naming conflicts with domain ChatResponse
export interface OpenAIChatResponse {
  id: string;
  object: 'chat.completion';
  created: number;
  model: string;
  system_fingerprint?: string;
  choices: ChatChoice[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface ChatChunkChoice {
  index: number;
  delta: {
    role?: 'assistant';
    content?: string;
  };
  logprobs: any | null;
  finish_reason: 'stop' | 'length' | 'tool_calls' | 'content_filter' | null;
}

export interface ChatChunkResponse {
  id: string;
  object: 'chat.completion.chunk';
  created: number;
  model: string;
  system_fingerprint?: string;
  choices: ChatChunkChoice[];
}

export interface OpenAIEmbeddingRequest {
  model: string;
  input: string | string[] | number[] | number[][];
  user?: string;
}

export interface EmbeddingObject {
  object: 'embedding';
  index: number;
  embedding: number[];
}

export interface OpenAIEmbeddingResponse {
  object: 'list';
  data: EmbeddingObject[];
  model: string;
  usage: {
    prompt_tokens: number;
    total_tokens: number;
  };
}
