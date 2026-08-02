# Runtime Flow

> Version: 1.0
>
> Status: Stable
>
> Depends On:
>
> - 04-routing-engine.md
> - 05-knowledge-engine.md
> - 07-api-specification.md
> - 08-runtime-core.md
> - 10-domain-model.md
> - 11-provider-plugin-sdk.md

---

# 1. Purpose

Dokumen ini menjelaskan lifecycle lengkap sebuah request yang diproses oleh AI Router.

Seluruh request harus mengikuti flow yang sama agar perilaku sistem tetap konsisten, mudah diuji, dan mudah dipelihara.

---

# 2. High-Level Flow

```
Client
    │
    ▼
REST Adapter
    │
    ▼
Request Validation
    │
    ▼
Runtime Core
    │
    ▼
Knowledge Engine
    │
    ▼
Routing Engine
    │
    ▼
Provider Manager
    │
    ▼
Provider Plugin
    │
    ▼
Provider Response
    │
    ▼
Response Mapper
    │
    ▼
Client
```

---

# 3. Request Lifecycle

Setiap request melewati tahapan berikut.

1. Receive Request
2. Validate Request
3. Normalize Request
4. Retrieve Knowledge
5. Compress Context
6. Resolve Routing
7. Execute Provider
8. Normalize Response
9. Store Knowledge
10. Emit Events
11. Return Response

---

# 4. Step 1 - Receive Request

REST Adapter menerima request dari client.

Contoh:

```
POST /v1/chat/completions
```

Adapter hanya:

- membaca body
- membaca header
- membaca API Key
- membuat ChatRequest

Tidak ada business logic.

---

# 5. Step 2 - Validate Request

Validasi dilakukan terhadap:

- Required field
- Message format
- API Key
- Payload size
- Model override

Jika gagal.

```
400 Bad Request
```

Runtime belum dijalankan.

---

# 6. Step 3 - Normalize Request

Semua request diubah menjadi Domain Object.

```
OpenAI Request

↓

ChatRequest
```

Seluruh engine hanya mengenal ChatRequest.

---

# 7. Step 4 - Retrieve Knowledge

Knowledge Engine:

- Extract Entity
- Extract Relation
- Retrieve Memory
- Retrieve Summary
- Retrieve Context

Output:

```
KnowledgeContext
```

---

# 8. Step 5 - Compress Context

Knowledge Engine menyusun prompt.

```
System Prompt

+

Summary

+

Relevant Memory

+

Current Prompt
```

History lama tidak dikirim.

---

# 9. Step 6 - Resolve Routing

Routing Engine menentukan.

- capability
- model
- provider
- fallback

Output.

```
RoutingDecision
```

---

# 10. Step 7 - Execute Provider

Provider Manager.

- memilih plugin
- membuat ProviderRequest
- menjalankan plugin

Plugin hanya menerima:

```
ProviderRequest
```

---

# 11. Step 8 - Retry & Failover

Jika provider gagal.

```
Provider A

↓

Retry

↓

Fail

↓

Provider B

↓

Success
```

Retry dilakukan oleh Runtime.

Bukan Plugin.

---

# 12. Step 9 - Normalize Response

ProviderResponse

↓

ChatResponse

↓

OpenAI Response

Seluruh provider menghasilkan format yang sama.

---

# 13. Step 10 - Store Knowledge

Setelah response berhasil.

Knowledge Engine.

- update memory
- update summary
- update graph
- update event

Dilakukan secara asynchronous apabila memungkinkan.

---

# 14. Step 11 - Emit Events

Runtime mengirim event.

```
request.completed

provider.selected

memory.updated

response.generated
```

Event digunakan untuk.

- logging
- metrics
- monitoring

---

# 15. Streaming Flow

Jika stream=true.

```
Provider

↓

Stream Chunk

↓

Normalize Chunk

↓

OpenAI SSE

↓

Client
```

Knowledge disimpan setelah stream selesai.

---

# 16. Error Flow

Jika provider gagal.

```
Timeout

↓

Retry

↓

Fallback

↓

Provider Error

↓

Client Error
```

Seluruh error dinormalisasi.

---

# 17. Runtime Timeline

```
Receive

↓

Validate

↓

Knowledge

↓

Routing

↓

Provider

↓

Response

↓

Memory

↓

Done
```

Flow tidak boleh berubah.

---

# 18. Observability

Setiap tahapan mencatat.

- Duration
- Status
- Provider
- Model
- Token Usage
- Retry Count
- Error

Tanpa menyimpan isi prompt secara default.

---

# 19. Performance Goals

Target untuk request normal.

| Stage | Target |
|--------|--------|
| Validation | < 2 ms |
| Routing | < 5 ms |
| Knowledge Retrieval | < 15 ms |
| Context Build | < 10 ms |
| Provider Selection | < 2 ms |
| Total Runtime Overhead | < 30 ms |

Tidak termasuk waktu inferensi model.

---

# 20. Acceptance Criteria

- [ ] Seluruh request mengikuti flow yang sama.
- [ ] Runtime tidak melewati tahapan.
- [ ] Retry dilakukan Runtime.
- [ ] Knowledge selalu diproses sebelum routing.
- [ ] Response selalu dinormalisasi.
- [ ] Event selalu diterbitkan.
- [ ] Logging tidak memblokir request.

---

# Next Document

13-config-reference.md