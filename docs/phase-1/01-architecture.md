# System Architecture

> Version: 1.0

> Status: Draft

> Depends On: `00-overview.md`

---

# 1. Purpose

Dokumen ini menjelaskan arsitektur internal AI Router for OpenClaw.

Tujuan utama arsitektur adalah memastikan sistem memiliki karakteristik berikut:

- Modular
- Provider Independent
- Configuration Driven
- Lightweight
- Easy to Extend
- Easy to Test
- Low Resource Consumption

Seluruh komponen dirancang agar dapat berjalan pada server dengan RAM 1–2 GB tanpa memerlukan Redis, PostgreSQL, atau layanan eksternal lainnya.

---

# 2. Architectural Principles

Seluruh pengembangan wajib mengikuti prinsip berikut.

## 2.1 Separation of Concerns

Setiap module hanya memiliki satu tanggung jawab.

Contoh:

| Module | Responsibility |
|----------|----------------|
| API | Menerima HTTP Request |
| Routing | Menentukan tujuan request |
| Provider | Berkomunikasi dengan AI Provider |
| Graphify | Mengelola Context Memory |
| Database | Persistensi data |
| Cache | Menyimpan state sementara |

Module tidak boleh mengambil tanggung jawab module lain.

---

## 2.2 Dependency Inversion

Core Router tidak boleh mengetahui implementasi provider.

Core hanya mengenal interface.

```
Routing Engine
      │
      ▼
 AIProvider Interface
      │
 ┌────┴─────┐
 ▼          ▼
Groq   OpenRouter
```

Provider baru tidak boleh memerlukan perubahan pada Routing Engine.

---

## 2.3 Plugin Architecture

Seluruh provider diimplementasikan sebagai plugin.

```
providers/

    base/

    groq/

    openrouter/

    ollama/

    gemini/

    claude/
```

Menambahkan provider cukup dengan membuat folder baru.

Core tidak berubah.

---

## 2.4 Configuration Driven

Seluruh perilaku sistem dikendalikan oleh konfigurasi.

Contoh:

- timeout
- retry
- provider priority
- model mapping
- routing rule

Tidak boleh menggunakan hardcoded value kecuali default internal.

---

## 2.5 Lightweight First

Pemilihan teknologi selalu mempertimbangkan konsumsi resource.

Prioritas:

1. CPU rendah
2. RAM rendah
3. Startup cepat
4. Dependency sedikit

---

# 3. High Level Architecture

```
                        Client
                           │
                           ▼
                 OpenAI Compatible API
                           │
                           ▼
                 Request Processing Layer
                           │
       ┌────────────────────┼────────────────────┐
       ▼                    ▼                    ▼
 Authentication      Graphify Engine      Routing Engine
                                              │
                                              ▼
                                       Provider Registry
                                              │
                       ┌──────────────────────┼──────────────────────┐
                       ▼                      ▼                      ▼
                   OpenRouter              Groq                  Ollama
```

---

# 4. Layered Architecture

Sistem dibagi menjadi beberapa layer.

```
Presentation Layer

↓

Application Layer

↓

Domain Layer

↓

Infrastructure Layer
```

---

## Presentation Layer

Bertanggung jawab menerima request.

Berisi:

```
api/

routes/

middleware/

schemas/
```

Tidak mengandung business logic.

---

## Application Layer

Berisi seluruh service utama.

```
services/

routing/

graphify/
```

Seluruh orchestration dilakukan di layer ini.

---

## Domain Layer

Berisi aturan bisnis.

Contoh:

- Intent Detection
- Provider Selection
- Context Compression
- Retry Policy

Domain tidak mengetahui Fastify maupun SQLite.

---

## Infrastructure Layer

Berisi implementasi.

Contoh:

- SQLite
- LanceDB
- HTTP Client
- Provider SDK
- File Storage

Infrastructure dapat diganti tanpa mempengaruhi Domain.

---

# 5. Component Diagram

```
                 +------------------+
                 | Fastify API      |
                 +--------+---------+
                          |
                          ▼
                +--------------------+
                | Request Pipeline   |
                +---------+----------+
                          |
      +-------------------+-------------------+
      |                   |                   |
      ▼                   ▼                   ▼
Graphify Engine    Routing Engine     Authentication
      |                   |
      |                   ▼
      |           Provider Registry
      |                   |
      ▼                   ▼
 LanceDB            AI Providers
      |
      ▼
 SQLite
```

---

# 6. Internal Modules

```
src/

api/

routing/

providers/

graphify/

database/

cache/

config/

utils/

services/
```

---

## API Module

Responsibilities

- Request Validation
- Authentication
- Response Formatting
- Streaming

Tidak boleh:

- memilih provider
- memilih model
- query database langsung

---

## Routing Module

Responsibilities

- Intent Detection
- Model Selection
- Provider Selection
- Retry Decision

Tidak boleh:

- memanggil SQLite
- parsing HTTP

---

## Graphify Module

Responsibilities

- Entity Extraction
- Relation Building
- Retrieval
- Prompt Building

Graphify tidak boleh mengetahui provider.

---

## Provider Module

Responsibilities

- Request Translation
- API Call
- Stream Conversion
- Error Mapping

Provider tidak boleh mengetahui Graphify.

---

## Database Module

Responsibilities

- SQLite
- LanceDB
- Migration
- Repository

---

## Cache Module

Responsibilities

- Provider Health
- API Key
- Prompt Cache
- Rate Limiter

---

# 7. Dependency Rules

Dependency hanya boleh mengarah ke bawah.

```
API

↓

Services

↓

Routing

↓

Provider

↓

Infrastructure
```

Tidak boleh terjadi:

```
Provider

↓

Routing
```

atau

```
Database

↓

API
```

Karena menyebabkan circular dependency.

---

# 8. Folder Structure

```
src/

├── api/
│
├── routing/
│
├── graphify/
│
├── providers/
│
├── services/
│
├── database/
│
├── cache/
│
├── config/
│
├── types/
│
├── utils/
│
└── app.ts
```

Setiap module memiliki:

```
module/

index.ts

types.ts

service.ts

repository.ts

errors.ts
```

Jika diperlukan.

---

# 9. Communication Flow

```
HTTP Request

↓

API

↓

Request Pipeline

↓

Graphify

↓

Routing

↓

Provider

↓

Provider Response

↓

Streaming Adapter

↓

HTTP Response
```

Setiap komponen hanya menerima input dari komponen sebelumnya.

---

# 10. Error Handling Strategy

Semua error harus dinormalisasi.

Internal Error

↓

Router Error

↓

OpenAI Compatible Error

Contoh:

```
Provider Timeout

↓

{
    "error": {
        "message": "...",
        "type": "provider_timeout"
    }
}
```

Client tidak boleh menerima error mentah dari provider.

---

# 11. Configuration Loading

Saat startup:

```
Start

↓

Load Config

↓

Validate Config

↓

Initialize SQLite

↓

Initialize LanceDB

↓

Register Providers

↓

Health Check

↓

Ready
```

Jika salah satu tahap gagal, aplikasi tidak boleh menerima request.

---

# 12. Extensibility

Arsitektur dirancang agar mudah dikembangkan.

### Menambah Provider

- Buat folder provider baru.
- Implementasikan `AIProvider`.
- Tambahkan ke Provider Registry.
- Tambahkan konfigurasi.

Tidak perlu mengubah Routing Engine.

---

### Menambah Router Baru

Contoh:

```
Translation Router
```

Langkah:

- Tambahkan rule baru.
- Tambahkan mapping model.
- Tidak perlu mengubah provider.

---

### Menambah Database Baru

Misalnya PostgreSQL.

Cukup membuat Repository baru.

Business Logic tidak berubah.

---

# 13. Design Decisions

| Decision | Reason |
|-----------|--------|
| Fastify | Performa tinggi dan ringan |
| TypeScript | Type safety |
| SQLite | Zero infrastructure |
| LanceDB | Embedded vector database |
| LRU Cache | Tidak membutuhkan Redis |
| Plugin Provider | Mudah menambah provider |
| Layered Architecture | Mudah dirawat |
| Configuration Driven | Fleksibel tanpa rebuild |

---

# 14. Acceptance Criteria

Dokumen ini dianggap selesai jika:

- [ ] Struktur layer telah didefinisikan.
- [ ] Dependency antar module jelas.
- [ ] Tidak ada circular dependency.
- [ ] Seluruh provider menggunakan plugin.
- [ ] Arsitektur mendukung penambahan provider baru tanpa mengubah core.
- [ ] Seluruh konfigurasi berada di luar source code.
- [ ] Sistem dapat berjalan dalam satu container Docker.

---

# Next Document

Dokumen berikutnya:

`02-request-lifecycle.md`

Dokumen tersebut akan menjelaskan secara rinci alur satu request mulai dari diterima oleh API hingga dikirim ke provider, termasuk authentication, Graphify, routing, retry, failover, streaming, dan response formatting.
