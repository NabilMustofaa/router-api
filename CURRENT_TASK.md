# Current Task

> This document tells the AI Coding Agent what to work on **RIGHT NOW**.
>
> Ignore future phases unless explicitly instructed.

---

# Current Sprint

Sprint 1 — Project Bootstrap

Status:

🟡 In Progress

---

# Sprint Goal

Build the minimum project structure and expose OpenAI-compatible endpoints.

No business logic yet.

---

# Tasks

## Project Setup

- [ ] Initialize Node.js project
- [ ] Configure TypeScript
- [ ] Configure Fastify
- [ ] Configure Drizzle ORM
- [ ] Configure ESLint
- [ ] Configure Prettier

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

- [ ] GET /health
- [ ] GET /v1/models
- [ ] POST /v1/chat/completions
- [ ] POST /v1/embeddings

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