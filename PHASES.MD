# Project Phases

Dokumen ini menjelaskan scope setiap phase.

Semua implementasi HARUS mengikuti dokumen ini.

---

# Phase 1 — MVP

Target:

Membangun AI Router yang dapat digunakan oleh OpenClaw.

## Features

### REST API

- OpenAI Compatible API
- Chat Completion
- Embeddings
- Models Endpoint
- Health Endpoint

---

### Providers

- OpenRouter
- Groq
- Ollama

---

### Routing

- General
- Coding
- Vision
- Reasoning

Routing menggunakan keyword sederhana.

Tidak menggunakan AI Classifier.

---

### Graphify

Versi sederhana.

Flow:

User Prompt

↓

Summary

↓

SQLite

↓

Retrieve

↓

Inject

Belum menggunakan:

- Knowledge Graph
- Entity Graph
- Vector Search

---

### Storage

- SQLite
- Drizzle ORM

Tidak menggunakan PostgreSQL.

---

### Deployment

- Docker
- Docker Compose

Target:

1 Container

1 Volume

---

### Streaming

- Server Sent Events (SSE)

---

# Phase 2

Mulai meningkatkan fleksibilitas Runtime.

## Features

- Capability Registry
- Plugin System
- Runtime Pipeline
- Better Graphify
- Prompt Cache
- Context Compression
- Better Routing
- Provider Discovery

---

# Phase 3

Ekosistem.

## Features

- MCP Support
- Dashboard
- Analytics
- Plugin Marketplace
- Authentication
- Multi Adapter
- Multi Workspace
- Observability

---

# Out of Scope (Phase 1)

JANGAN implementasikan fitur berikut.

- Redis
- PostgreSQL
- Qdrant
- Knowledge Graph
- Vector Database
- Plugin Marketplace
- Dashboard
- MCP
- Capability Registry
- AI Classifier
- Multi Node Cluster
- Distributed Cache
- Event Bus
- CQRS
- Microservices

Semua fitur tersebut berada di Phase 2 atau Phase 3.

---

# Development Priority

Prioritas implementasi.

1. REST API
2. Provider
3. Routing
4. Graphify
5. SQLite
6. Streaming
7. Docker

Selalu selesaikan prioritas di atas sebelum mengerjakan fitur lain.

---

# Definition of MVP

Project dianggap selesai apabila memenuhi seluruh kondisi berikut.

- REST API berjalan.
- OpenRouter dapat digunakan.
- Groq dapat digunakan.
- Ollama dapat digunakan.
- Routing bekerja.
- Graphify Summary bekerja.
- SQLite menyimpan data.
- Docker berjalan.
- OpenClaw dapat menggunakan AI Router tanpa modifikasi.