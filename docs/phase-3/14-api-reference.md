# API Reference

> Version: 1.0
>
> Status: Stable
>
> API Style: OpenAI Compatible
>
> Protocol: HTTP + JSON + Server-Sent Events (SSE)

---

# 1. API Principles

AI Router mengikuti spesifikasi OpenAI API agar dapat digunakan sebagai drop-in replacement.

Prinsip utama:

- OpenAI Compatible
- Stateless
- JSON-based
- Streaming via SSE
- Consistent Error Format
- Backward Compatible

---

# 2. Base URL

```
http://localhost:3000/v1
```

---

# 3. Authentication

Menggunakan Bearer Token.

Header:

```
Authorization: Bearer <API_KEY>
```

Jika token tidak valid:

```
401 Unauthorized
```

---

# 4. POST /chat/completions

Endpoint utama untuk Chat Completion.

## Request

```json
{
  "model": "auto",
  "messages": [
    {
      "role": "user",
      "content": "Explain Fastify"
    }
  ],
  "stream": false,
  "metadata": {
    "budget": "balanced",
    "workspace": "openclaw"
  }
}
```

---

## Internal Flow

```
Request

↓

ChatRequest

↓

Knowledge Engine

↓

Routing Engine

↓

Provider

↓

Response
```

---

## Response

```json
{
  "id": "chat_001",
  "object": "chat.completion",
  "created": 1710000000,
  "model": "llama-4",
  "choices": [
    {
      "index": 0,
      "finish_reason": "stop",
      "message": {
        "role": "assistant",
        "content": "Fastify adalah..."
      }
    }
  ],
  "usage": {
    "prompt_tokens": 120,
    "completion_tokens": 80,
    "total_tokens": 200
  }
}
```

---

# 5. Streaming

Jika:

```json
{
  "stream": true
}
```

Response menggunakan SSE.

```
data: {...}

data: {...}

data: [DONE]
```

Runtime bertanggung jawab melakukan normalisasi stream dari setiap provider.

---

# 6. POST /responses (Future)

Mendukung endpoint Responses API.

```
POST /v1/responses
```

Tujuan:

- Multi-modal
- Tool Calling
- Structured Output

---

# 7. POST /embeddings

## Request

```json
{
  "model": "embedding-auto",
  "input": [
    "Fastify"
  ]
}
```

---

## Response

```json
{
  "data": [
    {
      "embedding": [0.12, 0.55, ...],
      "index": 0
    }
  ]
}
```

---

# 8. GET /models

Mengembalikan seluruh model yang tersedia.

Runtime akan menggabungkan model dari seluruh Provider Plugin.

Contoh.

```json
{
  "data": [
    {
      "id": "llama-4",
      "provider": "groq",
      "capabilities": [
        "chat",
        "streaming"
      ]
    },
    {
      "id": "qwen-vl",
      "provider": "openrouter",
      "capabilities": [
        "vision",
        "chat"
      ]
    }
  ]
}
```

---

# 9. GET /providers

Endpoint internal.

Mengembalikan status provider.

```json
{
  "providers": [
    {
      "id": "groq",
      "status": "UP",
      "latency": 120
    }
  ]
}
```

---

# 10. GET /health

Response.

```json
{
  "status": "UP",
  "version": "1.0.0",
  "uptime": 123456
}
```

---

# 11. Error Format

Semua endpoint menggunakan format berikut.

```json
{
  "error": {
    "type": "rate_limit",
    "message": "Rate limit exceeded",
    "code": "RATE_LIMIT"
  }
}
```

Tidak pernah mengembalikan stacktrace.

---

# 12. HTTP Status Code

| Status | Meaning |
|---------|---------|
| 200 | Success |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 408 | Timeout |
| 429 | Rate Limited |
| 500 | Internal Error |
| 502 | Provider Error |
| 503 | Service Unavailable |

---

# 13. Headers

Response wajib menyertakan.

```
X-Provider

X-Model

X-Latency

X-Router-Version
```

Opsional:

```
X-Knowledge-Hit

X-Cache-Hit

X-Fallback
```

Header ini sangat berguna untuk debugging.

---

# 14. API Compatibility

Target kompatibilitas:

- OpenAI SDK
- LangChain
- LlamaIndex
- Open WebUI
- OpenClaw
- LiteLLM Clients

Tanpa perubahan kode client.

---

# 15. Acceptance Criteria

- [ ] OpenAI Compatible.
- [ ] Mendukung Streaming SSE.
- [ ] Error konsisten.
- [ ] Endpoint versioned.
- [ ] Header observability tersedia.
- [ ] Model berasal dari Runtime Registry.