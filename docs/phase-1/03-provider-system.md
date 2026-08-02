# Provider System

> Version: 1.0
>
> Status: Draft
>
> Depends On:
>
> - 00-overview.md
> - 01-system-architecture.md
> - 02-request-lifecycle.md

---

# 1. Purpose

Dokumen ini mendefinisikan bagaimana AI Router berinteraksi dengan berbagai AI Provider melalui sistem plugin yang modular.

Tujuan utama desain ini adalah:

- Provider independent
- Mudah menambah provider baru
- Tidak ada perubahan pada Core Router
- Mendukung berbagai capability model
- Mendukung failover otomatis

---

# 2. Design Philosophy

Core Router tidak boleh mengetahui implementasi provider.

Core hanya mengenal dua konsep:

- AI Model
- AI Provider

Seluruh komunikasi dilakukan melalui interface standar.

```

Client

↓

Routing Engine

↓

Provider Registry

↓

AIProvider Interface

↓

Provider Implementation

↓

Remote API

```

---

# 3. Provider Plugin Architecture

Setiap provider berada pada folder terpisah.

```

providers/

base/

openrouter/

groq/

ollama/

openai/

gemini/

claude/

```

Setiap provider wajib mengimplementasikan interface yang sama.

---

# 4. AIProvider Interface

```ts
export interface AIProvider {

    readonly id: string;

    readonly name: string;

    readonly priority: number;

    health(): Promise<ProviderHealth>;

    models(): Promise<ModelInfo[]>;

    chat(request: ChatRequest): Promise<ChatResponse>;

    stream(request: ChatRequest): AsyncGenerator<StreamChunk>;

    embeddings(request: EmbeddingRequest): Promise<EmbeddingResponse>;

}
```

Core Router hanya bergantung pada interface ini.

---

# 5. Provider Registry

Provider Registry adalah pusat registrasi seluruh provider.

```

Provider Registry

│

├── Groq

├── OpenRouter

├── Ollama

├── Gemini

└── Claude

```

Responsibilities:

- register provider
- unregister provider
- provider lookup
- health monitoring
- model discovery

---

# 6. Startup Flow

Saat aplikasi dijalankan.

```

Load Config

↓

Register Provider

↓

Validate API Key

↓

Load Models

↓

Health Check

↓

Ready

```

Provider yang gagal health check tidak dimasukkan ke routing.

---

# 7. Provider Metadata

Setiap provider memiliki metadata.

Contoh:

```json
{
  "id": "groq",
  "priority": 100,
  "timeout": 30000,
  "retry": 1,
  "enabled": true
}
```

Metadata berasal dari file konfigurasi.

Bukan hardcoded.

---

# 8. Capability-Based Design

Daripada hanya mengenal "Coding" atau "Vision",

setiap model memiliki capability.

Contoh:

```json
{
  "model": "qwen3-coder",
  "capabilities": [
    "chat",
    "coding",
    "tool_calling",
    "long_context",
    "streaming"
  ]
}
```

Contoh lain:

```json
{
  "model": "gemini-2.5-pro",
  "capabilities": [
    "vision",
    "reasoning",
    "json_mode",
    "tool_calling",
    "audio"
  ]
}
```

Dengan pendekatan ini, Router tidak perlu mengetahui nama model.

Router hanya mencari capability yang dibutuhkan.

---

# 9. Capability Resolver

Capability Resolver bertugas menerjemahkan kebutuhan request menjadi daftar capability.

Contoh:

Request:

```
Analyze this image
```

Capability:

```
vision
```

Request:

```
Generate JSON only
```

Capability:

```
json_mode
```

Request:

```
Debug this Python code
```

Capability:

```
coding
```

Output resolver berupa daftar capability.

---

# 10. Model Registry

Model Registry menyimpan metadata seluruh model.

Contoh:

```json
{
  "id": "deepseek-r1",
  "provider": "openrouter",
  "contextWindow": 128000,
  "cost": 0.3,
  "latency": 40,
  "capabilities": [
    "reasoning",
    "streaming"
  ]
}
```

Router mengambil model dari registry.

Bukan dari provider langsung.

---

# 11. Model Selection Flow

```

Request

↓

Capability Resolver

↓

Model Registry

↓

Candidate Models

↓

Ranking

↓

Selected Model

```

---

# 12. Provider Selection Flow

Setelah model dipilih.

Router mencari provider yang menyediakan model tersebut.

```

Selected Model

↓

Available Providers

↓

Health Check

↓

Priority

↓

Latency

↓

Cost

↓

Selected Provider

```

---

# 13. Provider Health

Health disimpan pada LRU Cache.

Status:

- UP
- DEGRADED
- DOWN

Health diperbarui secara periodik.

Misal:

- setiap 60 detik
- saat terjadi timeout
- saat retry berhasil

---

# 14. Retry Strategy

Jika provider gagal.

```

Groq

↓

Retry

↓

Timeout

↓

OpenRouter

↓

Success

```

Retry mengikuti konfigurasi provider.

---

# 15. Error Mapping

Setiap provider memiliki format error berbeda.

Semuanya dipetakan menjadi Internal Error.

Contoh:

```

429

↓

RateLimitError

```

```

408

↓

ProviderTimeout

```

```

500

↓

ProviderInternalError

```

Selanjutnya dikonversi menjadi format OpenAI.

---

# 16. Streaming Support

Setiap provider memiliki format stream berbeda.

Provider Adapter bertanggung jawab mengubahnya menjadi format SSE OpenAI.

Core Router tidak mengetahui implementasi stream.

---

# 17. Future Providers

Arsitektur ini dirancang agar mendukung provider baru tanpa perubahan pada Core.

Contoh:

- Azure OpenAI
- AWS Bedrock
- Vertex AI
- Together AI
- Fireworks
- SambaNova
- Cerebras
- DeepInfra
- Mistral API

Menambah provider hanya memerlukan implementasi plugin baru.

---

# 18. Acceptance Criteria

Provider System dianggap selesai jika:

- [ ] Provider menggunakan interface standar.
- [ ] Core Router tidak bergantung pada provider tertentu.
- [ ] Provider baru dapat ditambahkan tanpa mengubah Routing Engine.
- [ ] Model dipilih melalui Model Registry.
- [ ] Provider dipilih melalui Provider Registry.
- [ ] Capability menjadi dasar pemilihan model.
- [ ] Retry dan Failover berjalan otomatis.
- [ ] Error selalu dinormalisasi.

---

# Next Document

`04-routing-engine.md`

Dokumen berikutnya akan mendefinisikan jantung AI Router:

- Capability Resolver
- Rule Engine
- Model Ranking
- Provider Ranking
- Routing Algorithm
- Cost Optimizer
- Latency Optimizer
- Smart Failover

Dokumen ini akan menjadi dasar implementasi seluruh keputusan routing pada sistem.
