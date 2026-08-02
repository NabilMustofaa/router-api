# Request Lifecycle

> Version: 1.0
>
> Status: Draft
>
> Depends On:
>
> - 00-overview.md
> - 01-system-architecture.md

---

# 1. Purpose

Dokumen ini mendefinisikan bagaimana sebuah request diproses oleh AI Router dari awal hingga akhir.

Tujuan utama pipeline ini adalah:

- Modular
- Deterministic
- Mudah diuji
- Mudah diperluas
- Mudah di-debug

Setiap tahap harus memiliki satu tanggung jawab (Single Responsibility Principle).

---

# 2. Request Flow Overview

```
                 HTTP Request
                       │
                       ▼
              Authentication
                       │
                       ▼
               Rate Limiter
                       │
                       ▼
             Request Validation
                       │
                       ▼
             Context Retrieval
                       │
                       ▼
             Graphify Engine
                       │
                       ▼
              Intent Router
                       │
                       ▼
              Model Router
                       │
                       ▼
            Provider Router
                       │
                       ▼
              Provider Adapter
                       │
                       ▼
               AI Provider API
                       │
                       ▼
             Streaming Adapter
                       │
                       ▼
             Response Formatter
                       │
                       ▼
                HTTP Response
```

---

# 3. Pipeline Stages

Pipeline terdiri dari beberapa tahap yang dijalankan secara berurutan.

| Stage | Required | Can Fail | Retry |
|--------|----------|----------|-------|
| Authentication | Yes | Yes | No |
| Rate Limiter | Yes | Yes | No |
| Validation | Yes | Yes | No |
| Context Retrieval | Yes | No | No |
| Graphify | Yes | No | No |
| Intent Router | Yes | No | No |
| Model Router | Yes | No | No |
| Provider Router | Yes | No | No |
| Provider Call | Yes | Yes | Yes |
| Streaming | Optional | No | No |
| Response Formatter | Yes | No | No |

---

# 4. Stage 1 — Authentication

## Responsibility

Memastikan client memiliki API Key yang valid.

Input

```
Authorization: Bearer xxxx
```

Output

```
Authenticated User
```

Jika gagal

```
401 Unauthorized
```

Authentication tidak boleh mengetahui provider.

---

# 5. Stage 2 — Rate Limiter

Responsibility

Mencegah abuse.

Menggunakan:

```
LRU Cache
```

Karena V1 tidak menggunakan Redis.

Contoh:

```
API Key

↓

30 request / menit
```

Jika limit tercapai

```
429 Too Many Requests
```

---

# 6. Stage 3 — Request Validation

Validasi:

- endpoint
- model
- messages
- stream
- images
- tools

Contoh validasi:

```
messages

↓

minimal 1
```

```
role

↓

system

user

assistant
```

Jika invalid

```
400 Bad Request
```

---

# 7. Stage 4 — Context Retrieval

Tahap ini mengambil context yang relevan.

Bukan seluruh riwayat.

Input

```
Current Prompt
```

Output

```
Relevant Context
```

Data berasal dari:

- LanceDB
- SQLite

---

# 8. Stage 5 — Graphify Engine

Graphify bertugas:

```
Current Prompt

↓

Extract Entity

↓

Find Relation

↓

Build Context

↓

Compressed Prompt
```

Contoh

User

```
Deploy project Node saya lagi error.
```

Graphify menemukan

```
Project

↓

OpenClaw
```

```
Framework

↓

Node.js
```

```
Deployment

↓

Docker
```

Kemudian Graphify membuat context singkat.

```
User sedang mengembangkan OpenClaw menggunakan Node.js
dan Docker.
```

Bukan mengirim seluruh chat.

---

# 9. Stage 6 — Intent Router

Intent Router menentukan kategori request.

Output

```
General

Coding

Reasoning

Vision
```

Rule berasal dari:

```
routing/rules.json
```

Bukan hardcoded.

---

# 10. Stage 7 — Model Router

Model Router menentukan model terbaik.

Contoh

```
Intent

↓

Coding

↓

Qwen Coder
```

atau

```
Reasoning

↓

DeepSeek R1
```

Model Router tidak mengetahui provider.

---

# 11. Stage 8 — Provider Router

Provider Router memilih provider terbaik.

Input

```
Qwen Coder
```

Output

```
Groq
```

atau

```
OpenRouter
```

Pemilihan berdasarkan:

- priority
- latency
- health
- availability
- cost

---

# 12. Stage 9 — Provider Adapter

Provider Adapter menerjemahkan request.

Contoh

```
Internal Request

↓

Groq Format
```

atau

```
OpenRouter Format
```

Core Router tidak mengetahui format provider.

---

# 13. Stage 10 — Provider API

Provider menerima request.

```
POST

/chat/completions
```

atau endpoint provider lain.

Jika timeout

↓

Retry Policy.

---

# 14. Retry Strategy

```
Groq

↓

Timeout

↓

Retry

↓

Timeout

↓

OpenRouter

↓

Success
```

Retry maksimal mengikuti konfigurasi.

```
providers.json
```

---

# 15. Streaming Adapter

Jika

```
stream=true
```

Provider stream akan diterjemahkan menjadi

OpenAI SSE.

```
Provider Chunk

↓

Normalize

↓

SSE Chunk
```

Client tidak mengetahui provider.

---

# 16. Response Formatter

Semua response harus menjadi format OpenAI.

Provider

↓

Normalize

↓

OpenAI JSON

Contoh

```
choices

usage

model

id
```

Semua provider harus menghasilkan struktur yang sama.

---

# 17. Error Normalization

Provider error

↓

Internal Error

↓

OpenAI Error

Contoh

```
Groq Timeout
```

↓

```
{
 "error":{

   "type":"provider_timeout",

   "message":"Provider timeout."

 }
}
```

Jangan pernah mengembalikan stacktrace provider.

---

# 18. Logging

Setelah request selesai.

Simpan

- latency
- model
- provider
- retry
- token
- duration
- status

Ke

SQLite.

---

# 19. Request Sequence Diagram

```
Client

│

│ POST /chat/completions

▼

API

│

▼

Authentication

│

▼

Graphify

│

▼

Routing

│

▼

Provider

│

▼

Provider Response

│

▼

Formatter

│

▼

Client
```

---

# 20. State Machine

```
Received

↓

Authenticated

↓

Validated

↓

Graphified

↓

Routed

↓

Provider Selected

↓

Waiting Response

↓

Streaming

↓

Completed
```

Jika gagal

```
Any State

↓

Error

↓

Normalized Error

↓

Completed
```

---

# 21. Performance Goals

| Stage | Target |
|----------|----------|
| Authentication | <5 ms |
| Validation | <2 ms |
| Graphify | <30 ms |
| Routing | <5 ms |
| Provider Selection | <2 ms |
| Response Formatting | <2 ms |

Target tambahan:

- Pipeline Overhead < 50 ms
- Tidak ada blocking operation
- Async di seluruh pipeline

---

# 22. Middleware Pipeline

Setiap stage diimplementasikan sebagai middleware.

```
Authentication

↓

RateLimit

↓

Validation

↓

Context

↓

Graphify

↓

Routing

↓

Provider

↓

Formatter
```

Middleware harus:

- independen
- reusable
- unit-testable

---

# 23. Acceptance Criteria

Pipeline dianggap selesai apabila:

- [ ] Semua request melewati pipeline yang sama.
- [ ] Tidak ada provider yang dipanggil langsung dari API Layer.
- [ ] Graphify selalu berjalan sebelum Routing.
- [ ] Routing tidak mengetahui implementasi provider.
- [ ] Provider dapat diganti tanpa mengubah pipeline.
- [ ] Streaming mendukung SSE OpenAI.
- [ ] Error selalu dinormalisasi.
- [ ] Seluruh pipeline bersifat asynchronous.

---

# Next Document

`03-provider-system.md`

Dokumen berikutnya akan mendefinisikan Plugin Provider System, Provider Registry, Capability Detection, Health Check, Retry Policy, dan mekanisme penambahan provider baru tanpa mengubah Core Router.