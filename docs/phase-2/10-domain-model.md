# Domain Model

> Version: 1.0
>
> Status: Stable
>
> Depends On:
>
> - 00-overview.md
> - 01-system-architecture.md
> - 04-routing-engine.md
> - 05-knowledge-engine.md
> - 09-project-structure.md

---

# 1. Purpose

Dokumen ini mendefinisikan seluruh Domain Object yang digunakan oleh AI Router.

Seluruh module WAJIB menggunakan object pada dokumen ini.

Tidak diperbolehkan membuat object baru tanpa alasan yang jelas.

Dengan demikian seluruh sistem memiliki bahasa yang sama.

---

# 2. Core Domain

```
Request
        │
        ▼
RoutingDecision
        │
        ▼
ProviderRequest
        │
        ▼
ProviderResponse
        │
        ▼
ChatResponse
```

---

# 3. ChatRequest

Representasi request internal.

```ts
export interface ChatRequest {

    id: string;

    sessionId?: string;

    userId?: string;

    model?: string;

    stream: boolean;

    messages: ChatMessage[];

    metadata?: Metadata;

    tools?: ToolDefinition[];

}
```

---

# 4. ChatMessage

```ts
export interface ChatMessage {

    role:
        | "system"
        | "user"
        | "assistant"
        | "tool";

    content: string;

    name?: string;

}
```

---

# 5. ChatResponse

```ts
export interface ChatResponse {

    id: string;

    model: string;

    provider: string;

    choices: Choice[];

    usage: TokenUsage;

}
```

---

# 6. TokenUsage

```ts
export interface TokenUsage {

    promptTokens: number;

    completionTokens: number;

    totalTokens: number;

}
```

---

# 7. RoutingDecision

Objek hasil Routing Engine.

```ts
export interface RoutingDecision {

    providerId: string;

    modelId: string;

    capabilities: Capability[];

    fallbackProviders: string[];

    stream: boolean;

}
```

Routing Engine hanya menghasilkan object ini.

Tidak melakukan HTTP Request.

---

# 8. ProviderRequest

Objek yang dikirim ke Provider Plugin.

```ts
export interface ProviderRequest {

    request: ChatRequest;

    routing: RoutingDecision;

    context: KnowledgeContext;

}
```

---

# 9. ProviderResponse

```ts
export interface ProviderResponse {

    model: string;

    content: string;

    usage: TokenUsage;

    finishReason: string;

}
```

---

# 10. ProviderModel

Metadata model.

```ts
export interface ProviderModel {

    id: string;

    provider: string;

    name: string;

    contextWindow: number;

    maxOutput: number;

    capabilities: Capability[];

    enabled: boolean;

}
```

---

# 11. Capability

Capability merupakan inti sistem.

```ts
export type Capability =

    | "chat"

    | "vision"

    | "reasoning"

    | "coding"

    | "streaming"

    | "tool_calling"

    | "json_mode"

    | "structured_output"

    | "audio"

    | "embedding";
```

Routing Engine bekerja berdasarkan Capability.

---

# 12. KnowledgeContext

```ts
export interface KnowledgeContext {

    summary: string;

    entities: GraphNode[];

    relations: GraphEdge[];

    memories: MemoryEntry[];

}
```

---

# 13. GraphNode

```ts
export interface GraphNode {

    id: string;

    type: string;

    value: string;

    score: number;

}
```

---

# 14. GraphEdge

```ts
export interface GraphEdge {

    from: string;

    to: string;

    relation: string;

}
```

---

# 15. MemoryEntry

```ts
export interface MemoryEntry {

    id: string;

    type:

        | "session"

        | "user"

        | "project"

        | "summary";

    content: string;

    importance: number;

}
```

---

# 16. EventRecord

```ts
export interface EventRecord {

    id: string;

    type: string;

    timestamp: number;

    payload: unknown;

}
```

---

# 17. ProviderHealth

```ts
export interface ProviderHealth {

    provider: string;

    status:

        | "UP"

        | "DOWN"

        | "DEGRADED";

    latency: number;

}
```

---

# 18. Metadata

Metadata dikirim oleh client.

```ts
export interface Metadata {

    budget?:

        | "low"

        | "balanced"

        | "high";

    latency?:

        | "fast"

        | "balanced";

    workspace?: string;

    tags?: string[];

}
```

---

# 19. ToolDefinition

```ts
export interface ToolDefinition {

    name: string;

    description: string;

    schema: object;

}
```

---

# 20. EmbeddingRequest

```ts
export interface EmbeddingRequest {

    model: string;

    input: string[];

}
```

---

# 21. EmbeddingResponse

```ts
export interface EmbeddingResponse {

    vectors: number[][];

}
```

---

# 22. HealthStatus

```ts
export interface HealthStatus {

    component: string;

    status: string;

    details?: Record<string, unknown>;

}
```

---

# 23. Domain Rules

Seluruh module wajib menggunakan Domain Object.

Contoh.

Routing

↓

RoutingDecision

Provider

↓

ProviderRequest

Knowledge

↓

KnowledgeContext

REST Adapter

↓

ChatRequest

---

# 24. Forbidden

Tidak diperbolehkan.

```
Routing

↓

ProviderResponse
```

atau.

```
Knowledge

↓

HTTP Request
```

atau.

```
Provider

↓

SQLite
```

Semua komunikasi harus melalui Domain Object.

---

# 25. Acceptance Criteria

- [ ] Tidak ada module yang menggunakan object milik module lain.
- [ ] Seluruh komunikasi menggunakan Domain Object.
- [ ] Capability menjadi dasar Routing.
- [ ] Provider tidak mengetahui HTTP.
- [ ] Knowledge tidak mengetahui Provider.
- [ ] Adapter tidak mengetahui SQLite.