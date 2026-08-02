# Project Structure

> Version: 1.0

---

# 1. Directory Layout

src/
├── adapters/
│   ├── rest/
│   ├── middleware/
│   └── serializers/
│
├── core/
│   ├── runtime/
│   ├── routing/
│   ├── knowledge/
│   ├── provider/
│   └── storage/
│
├── plugins/
│   └── providers/
│
├── shared/
│   ├── cache/
│   ├── config/
│   ├── events/
│   ├── logger/
│   ├── errors/
│   └── utils/
│
├── types/
│
├── app.ts
│
└── server.ts

---

# 2. Module Responsibilities

## adapters

Menghubungkan dunia luar dengan Runtime.

Contoh:

- REST API
- OpenAI Adapter

Tidak mengandung business logic.

---

## core/runtime

Lifecycle aplikasi.

- startup
- shutdown
- service registry

---

## core/routing

Menentukan model dan provider.

Tidak mengetahui HTTP.

---

## core/knowledge

Mengelola:

- Entity
- Summary
- Retrieval
- Compression

---

## core/provider

Provider Registry.

Provider Factory.

Provider Manager.

---

## core/storage

Repository.

SQLite.

LanceDB.

Migration.

---

## plugins

Provider eksternal.

Misalnya.

plugins/providers/groq

plugins/providers/openrouter

plugins/providers/ollama

---

## shared

Kode yang dipakai bersama.

Contoh.

Logger.

Config.

LRU Cache.

Event Emitter.

---

## types

Seluruh Domain Object.

ChatRequest.

ChatResponse.

RoutingDecision.

KnowledgeContext.

ProviderModel.

---

# 3. Dependency Rules

Allowed

Adapters

↓

Core

↓

Storage

Shared

Not Allowed

Plugin

↓

REST

Knowledge

↓

Provider

Routing

↓

SQLite

---

# 4. Coding Rules

- Tidak ada import silang antar module.
- Tidak ada business logic pada adapter.
- Tidak ada SQL di luar repository.
- Tidak ada provider yang dipanggil langsung dari routing.
- Tidak ada akses file langsung di luar Config Service.

---

# 5. Naming Convention

Folder:

kebab-case

Class:

PascalCase

Interface:

PascalCase

File:

kebab-case.ts

Enum:

PascalCase

Type:

PascalCase

---

# 6. Acceptance Criteria

- [ ] Struktur folder sesuai dokumen.
- [ ] Tidak ada circular dependency.
- [ ] Seluruh provider berada di plugins/.
- [ ] Domain Object berada di types/.
