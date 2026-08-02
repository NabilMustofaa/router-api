# AI Router for OpenClaw

> Version: 1.0 (Architecture Design Document)
>
> Status: Draft
>
> Target Platform: OpenClaw
>
> Language: TypeScript
>
> Runtime: Node.js 24+

---

# 1. Overview

AI Router for OpenClaw adalah lightweight AI Gateway yang menyediakan API kompatibel dengan OpenAI dan bertindak sebagai penghubung antara OpenClaw dengan berbagai AI Provider.

Router tidak hanya meneruskan request, tetapi juga melakukan optimisasi terhadap pemilihan model, pemilihan provider, pengurangan token menggunakan Graphify Context Engine, serta mekanisme failover otomatis.

Seluruh sistem dirancang agar dapat berjalan pada server dengan spesifikasi rendah tanpa membutuhkan infrastruktur tambahan seperti Redis, PostgreSQL, maupun layanan vector database eksternal.

---

# 2. Vision

Menyediakan AI Gateway yang:

- Ringan
- Modular
- Mudah diperluas
- Hemat token
- Provider independent
- OpenAI Compatible
- Mudah di-deploy

---

# 3. Goals

## Functional Goals

- Mendukung OpenAI Compatible API
- Mendukung Multiple AI Provider
- Mendukung Streaming Response (SSE)
- Mendukung Context Compression
- Mendukung Automatic Provider Routing
- Mendukung Automatic Model Selection
- Mendukung Knowledge Graph Memory

---

## Next Functional Goals

- RAM < 1 GB
- Startup < 3 detik
- Single Docker Container
- Zero External Infrastructure
- Mudah dikembangkan
- Mudah diuji (Unit Test)

---

# 4. Non Goals

Versi pertama tidak akan mendukung:

- Distributed Cluster
- Multi-region Deployment
- Horizontal Scaling
- Workflow Engine
- Agent Orchestration
- Fine-tuning Model
- RAG berbasis dokumen besar

Semua fitur tersebut dapat ditambahkan pada versi berikutnya tanpa mengubah arsitektur inti.

---

# 5. Core Principles

## 1. Provider Independent

Core Router tidak boleh bergantung pada provider tertentu.

Semua provider harus menggunakan interface yang sama.

Contoh:

OpenRouter

Groq

Ollama

Gemini

Claude

OpenAI

Semuanya diperlakukan sebagai plugin.

---

## 2. Configuration Driven

Tidak boleh ada routing yang di-hardcode.

Semua konfigurasi berada pada file konfigurasi.

Contoh:

- Provider Priority
- Timeout
- Retry
- Intent Rule
- Model Mapping

---

## 3. Stateless Core

Core Router tidak menyimpan state request.

Seluruh state berada pada:

- SQLite
- LanceDB
- LRU Cache

Dengan demikian router dapat di-restart kapan saja tanpa kehilangan konfigurasi.

---

## 4. Lightweight First

Seluruh keputusan desain harus mempertimbangkan penggunaan resource seminimal mungkin.

Target deployment:

- Raspberry Pi
- Mini PC
- VPS 1 GB
- Docker Container

---

# 6. High Level Architecture

```text
                OpenClaw
                    │
                    │
                    ▼
      OpenAI Compatible REST API
                    │
                    ▼
          Request Processing Pipeline
                    │
      ┌─────────────┴─────────────┐
      │                           │
      ▼                           ▼
  Graphify Engine          Routing Engine
      │                           │
      └─────────────┬─────────────┘
                    ▼
            Provider Registry
                    │
      ┌─────────────┼─────────────┐
      ▼             ▼             ▼
   Groq       OpenRouter      Ollama
```

---

# 7. Core Components

## API Layer

Bertanggung jawab menerima request dengan format OpenAI.

---

## Graphify Engine

Melakukan:

- Entity Extraction
- Relation Building
- Context Retrieval
- Context Compression

Tujuan utamanya adalah mengurangi jumlah token yang dikirim ke LLM.

---

## Routing Engine

Menentukan:

- Intent
- Model
- Provider

berdasarkan request yang diterima.

---

## Provider Registry

Mengelola seluruh provider yang tersedia.

Core Router hanya mengenal Provider Registry.

Core Router tidak pernah berkomunikasi langsung dengan provider.

---

## Database Layer

Menggunakan:

SQLite

untuk data relasional.

LanceDB

untuk Knowledge Graph dan Vector Search.

---

## Cache Layer

Menggunakan LRU Cache.

Digunakan untuk:

- Provider Health
- API Key
- Prompt Cache
- Rate Limiter

---

# 8. Design Philosophy

Dokumen ini mengikuti beberapa prinsip:

- Separation of Concern
- Dependency Inversion
- Plugin Architecture
- Single Responsibility
- Configuration over Hardcode
- Low Resource Consumption
- High Maintainability

---

# 9. Target Audience

Dokumen ini ditujukan untuk:

- Software Engineer
- AI Engineer
- Backend Engineer
- Contributor Open Source
- AI Coding Agent (Antigravity, Cursor, Claude Code)

---

# 10. Next Documents

Dokumen berikutnya akan menjelaskan setiap komponen secara detail.

| Document | Description |
|-----------|-------------|
| 01-system-architecture.md | Struktur sistem secara keseluruhan |
| 02-request-lifecycle.md | Alur request dari client hingga provider |
| 03-provider-system.md | Plugin provider dan registry |
| 04-routing-engine.md | Intent, Model, dan Provider Router |
| 05-graphify-engine.md | Desain Graphify Context Engine |
| 06-database-design.md | SQLite, LanceDB, dan cache |
| 07-api-specification.md | OpenAI Compatible API |
| 08-deployment.md | Docker dan deployment |
| 09-observability.md | Logging, metrics, monitoring |
| 10-roadmap.md | Roadmap pengembangan |
