
# API & Runtime Interface

> Version: 1.0
>
> Status: Draft
>
> Depends On:
>
> - 00-overview.md
> - 01-system-architecture.md
> - 04-routing-engine.md
> - 05-knowledge-engine.md
> - 06-storage-architecture.md

---

# 1. Purpose

Dokumen ini mendefinisikan bagaimana client berinteraksi dengan AI Router.

REST API bukan bagian dari Business Logic.

REST API hanyalah Adapter.

```

Client

↓

REST API

↓

Runtime Engine

↓

Provider

```

Dengan desain ini nantinya Runtime dapat memiliki banyak Entry Point.

---

# 2. Runtime Architecture

```
                 Runtime Engine
                        │
        ┌───────────────┼────────────────┐
        ▼               ▼                ▼
 REST Adapter     MCP Adapter      CLI Adapter
        │
        ▼
 HTTP Client
```

Seluruh adapter hanya menerjemahkan request.

---

# 3. API Principles

API harus:

- Stateless
- OpenAI Compatible
- Streaming Friendly
- Versioned
- Predictable
- Backward Compatible

---

# 4. Supported Endpoints

## Chat

```
POST /v1/chat/completions
```

---

## Responses

```
POST /v1/responses
```

---

## Embeddings

```
POST /v1/embeddings
```

---

## Models

```
GET /v1/models
```

---

## Health

```
GET /health
```

---

## Provider Status

```
GET /v1/providers
```

---

## Metrics

```
GET /v1/metrics
```

---

# 5. Internal Flow

```
REST Request

↓

Request Mapper

↓

ChatRequest

↓

Runtime Engine

↓

ChatResponse

↓

Response Mapper

↓

REST Response
```

REST Layer tidak mengetahui Provider.

---

# 6. Domain Objects

Seluruh Runtime menggunakan Domain Object.

## ChatRequest

```ts
interface ChatRequest {

    messages

    model

    stream

    metadata

    tools

}
```

---

## ChatResponse

```ts
interface ChatResponse {

    id

    model

    usage

    choices

}
```

---

## RoutingDecision

```ts
interface RoutingDecision {

    provider

    model

    capabilities

}
```

---

## KnowledgeContext

```ts
interface KnowledgeContext {

    summary

    entities

    relations

}
```

---

# 7. API Versioning

Seluruh endpoint berada pada.

```
/v1/
```

Jika terjadi breaking change.

```
/v2/
```

Core Runtime tetap sama.

---

# 8. Error Response

Seluruh error menggunakan format OpenAI.

```
{
    "error": {

        "message":"",

        "type":"",

        "code":""

    }
}
```

Tidak ada stacktrace.

---

# 9. Streaming

Streaming menggunakan SSE.

```
Provider Stream

↓

Stream Adapter

↓

OpenAI SSE

↓

Client
```

Seluruh provider harus menghasilkan format stream yang sama.

---

# 10. Metadata

Client dapat mengirim metadata.

Contoh.

```json
{
    "metadata": {

        "budget":"low",

        "latency":"fast",

        "workspace":"openclaw"

    }
}
```

Metadata digunakan Routing Engine.

---

# 11. Future Adapters

Runtime dirancang agar dapat memiliki adapter lain.

```
REST

CLI

MCP

gRPC

WebSocket

Discord

Telegram

VSCode
```

Tanpa mengubah Runtime.

---

# 12. Acceptance Criteria

- [ ] REST hanya Adapter.
- [ ] Runtime tidak mengetahui HTTP.
- [ ] Domain Object digunakan di seluruh sistem.
- [ ] OpenAI Compatible.
- [ ] Streaming SSE.
- [ ] Mendukung Versioning.

---

# Next Document

08-runtime-core.md