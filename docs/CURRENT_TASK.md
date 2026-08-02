# Current Task

> This document tells the AI Coding Agent what to work on **RIGHT NOW**.
>
> Ignore future phases unless explicitly instructed.

---

# Current Sprint

Phase 2: Decoupled Runtime & Plugins

Status:

🟢 Completed

---

# Sprint Goal

Complete Phase 2 implementation: decoupled architectural layout, dynamic loaders, SDK contracts, and lifecycle orchestration.

---

# Tasks

## Project Setup

- [x] Initialize Node.js project
- [x] Configure TypeScript
- [x] Configure Fastify
- [x] Configure Drizzle ORM
- [x] Configure ESLint
- [x] Configure Prettier

---

## Basic Structure

Create folders:

```
src/

api/

providers/

routing/

graphify/

db/

types/

utils/
```

---

## API

Implement:

- [x] GET /health
- [x] GET /v1/models
- [x] POST /v1/chat/completions
- [x] POST /v1/embeddings

Responses may be mocked.

---

## Do NOT Implement Yet

Do not create:

- Graphify logic
- Routing logic
- Provider integration
- Plugin system
- Authentication
- Dashboard

---

# Acceptance Criteria

- Project builds successfully.
- Fastify starts.
- API endpoints exist.
- Docker runs.
- No TypeScript errors.

---

# Next Sprint

Provider Integration.