# AI Router for OpenClaw
# Phase 1 - Implementation Plan

> Goal:
>
> Deliver a working AI Router MVP that is OpenAI-compatible, lightweight, and production-ready.
>
> Target Duration: 2–3 Weeks
>
> Target LOC: < 5,000
>
> Status: In Progress

---

# Phase 1 Scope

## Core Features

- OpenAI Compatible REST API
- OpenRouter Provider
- Groq Provider
- Ollama Provider
- Automatic Model Routing
- Graphify Summary Memory
- SQLite Storage
- Streaming (SSE)
- Docker Deployment

Anything outside this scope belongs to Phase 2.

---

# Development Order

Implementation MUST follow this order.

```
Overview
    ↓
Architecture
    ↓
REST API
    ↓
Provider
    ↓
Routing
    ↓
Graphify
    ↓
Storage
    ↓
Deployment
```

Do NOT skip steps.

---

# Sprint 1

## Goal

Project bootstrap.

## Documents

- 00-overview.md
- 01-architecture.md
- 07-api-specification.md

## Tasks

- Create project
- Setup Fastify
- Setup TypeScript
- Configure ESLint
- Configure Docker
- Create health endpoint
- Create OpenAI compatible routes

### Deliverables

```
GET /health

GET /v1/models

POST /v1/chat/completions
```

### Acceptance Criteria

- Project builds successfully
- Fastify server starts
- Health endpoint works
- OpenAI endpoints return placeholder response

---

# Sprint 2

## Goal

Provider Integration.

## Documents

- 03-provider-system.md

## Tasks

Implement:

- OpenRouter
- Groq
- Ollama

Create common provider interface.

Implement provider selection.

### Acceptance Criteria

- All providers can respond
- Health check available
- Streaming supported where available

---

# Sprint 3

## Goal

Routing Engine.

## Documents

- 04-routing-engine.md

## Tasks

Implement:

General Router

Coding Router

Vision Router

Reasoning Router

Routing rules use simple keyword detection.

No AI classifier.

### Acceptance Criteria

Correct provider/model selected for:

- Chat
- Code
- Vision
- Reasoning

---

# Sprint 4

## Goal

Graphify V1.

## Documents

- 05-graphify-engine.md
- 06-storage-architecture.md

## Tasks

Implement:

Summary extraction

Summary storage

Summary retrieval

Prompt injection

SQLite storage.

No vector search.

No knowledge graph.

### Acceptance Criteria

Conversation summary reused.

Prompt size reduced.

SQLite persists data.

---

# Sprint 5

## Goal

Deployment.

## Documents

- 15-deployment.md

## Tasks

Dockerize project.

Environment configuration.

Persistent storage.

Health check.

Logging.

### Acceptance Criteria

docker compose up

starts successfully.

SQLite persists.

Providers work.

Streaming works.

---

# Out of Scope

The following features MUST NOT be implemented.

- Plugin Marketplace
- Capability Registry
- Dynamic Plugin Loader
- Pipeline Engine
- Vector Database
- Knowledge Graph
- Multi Adapter
- Dashboard
- Analytics
- Distributed Cache
- Redis
- PostgreSQL

These belong to Phase 2.

---

# Success Criteria

The project is considered complete when:

- OpenClaw can communicate using OpenAI API.
- Router automatically selects provider.
- Streaming works.
- Graphify Summary reduces prompt size.
- SQLite stores memory.
- Docker deployment works.
- Runs on 1 GB RAM VPS.

---

# Definition of Done

- Build passes.
- No TypeScript errors.
- Basic tests pass.
- Docker image builds.
- Documentation updated.
- Code follows project structure.