# Knowledge Engine

> Version: 1.0
>
> Status: Draft
>
> Depends On:
>
> - 00-overview.md
> - 01-system-architecture.md
> - 02-request-lifecycle.md
> - 03-provider-system.md
> - 04-routing-engine.md

---

# 1. Purpose

Knowledge Engine bertanggung jawab mengelola seluruh konteks yang digunakan AI Router.

Berbeda dengan chatbot biasa yang mengirim seluruh riwayat percakapan ke LLM, Knowledge Engine hanya mengirim informasi yang relevan.

Tujuan utamanya:

- Mengurangi token
- Mempercepat inferensi
- Menyediakan persistent memory
- Menyediakan semantic retrieval
- Menyediakan context compression

Knowledge Engine merupakan pembeda utama AI Router dibanding AI Gateway lainnya.

---

# 2. High Level Architecture

```
                 Current Request
                        │
                        ▼
                Context Analyzer
                        │
                        ▼
               Knowledge Engine
                        │
     ┌──────────┬────────────┬───────────────┐
     ▼          ▼            ▼               ▼
Entity Store Relation Store Session Memory User Memory
     │
     ▼
Semantic Retrieval
     │
     ▼
Prompt Builder
     │
     ▼
Compressed Prompt
```

---

# 3. Responsibilities

Knowledge Engine memiliki lima tanggung jawab utama.

| Module | Responsibility |
|----------|----------------|
| Extractor | Mengambil entity dari request |
| Memory | Menyimpan informasi |
| Retrieval | Mengambil informasi relevan |
| Compression | Mengurangi token |
| Prompt Builder | Menyusun prompt akhir |

---

# 4. Knowledge Lifecycle

Setiap request mengikuti lifecycle berikut.

```
Incoming Prompt

↓

Extract Entity

↓

Extract Relation

↓

Store Memory

↓

Retrieve Context

↓

Compress

↓

Prompt Builder

↓

LLM
```

---

# 5. Entity Extraction

Extractor bertugas menemukan informasi penting.

Contoh entity:

- Person
- Project
- Repository
- Company
- Programming Language
- Framework
- API
- Database
- Error Code
- Issue
- Requirement

Contoh:

Prompt

```
Deploy OpenClaw menggunakan Docker dan Fastify.
```

Entity:

```
Project

↓

OpenClaw
```

```
Framework

↓

Fastify
```

```
Container

↓

Docker
```

---

# 6. Relation Extraction

Selain entity.

Knowledge Engine juga menyimpan hubungan.

Contoh:

```
OpenClaw

↓

uses

↓

Fastify
```

```
OpenClaw

↓

uses

↓

SQLite
```

```
OpenClaw

↓

uses

↓

OpenRouter
```

Knowledge menjadi graph.

---

# 7. Memory Types

Knowledge Engine memiliki beberapa jenis memory.

## Session Memory

Berlaku selama percakapan aktif.

Contoh:

```
Hari ini kita sedang membahas AI Router.
```

---

## User Memory

Informasi yang berlaku lintas sesi.

Contoh:

```
User lebih menyukai TypeScript.
```

---

## Project Memory

Informasi mengenai suatu proyek.

Contoh:

```
OpenClaw menggunakan Fastify.
```

---

## Temporary Memory

Memory yang memiliki TTL.

Contoh:

```
Retry terakhir menggunakan Groq.
```

---

# 8. Knowledge Store

Storage dibagi menjadi dua.

SQLite

Menyimpan metadata.

LanceDB

Menyimpan embedding.

Contoh:

SQLite

```
Entity

Relation

Timestamp

Importance
```

LanceDB

```
Embedding

Vector

Metadata
```

---

# 9. Retrieval

Saat request baru datang.

Knowledge Engine mencari context yang paling relevan.

Bukan seluruh history.

```
Prompt

↓

Embedding

↓

Similarity Search

↓

Top K

↓

Relevant Context
```

Top K dapat diatur.

Default:

```
5
```

---

# 10. Context Compression

Setelah context ditemukan.

Knowledge Engine melakukan kompresi.

Contoh.

Sebelum:

```
40 chat
```

Sesudah:

```
Ringkasan

+

Entity

+

Relation
```

Token menjadi jauh lebih kecil.

---

# 11. Prompt Builder

Prompt Builder menggabungkan.

```
System Prompt

+

Relevant Memory

+

Current Prompt
```

Menjadi prompt akhir.

Provider tidak mengetahui proses ini.

---

# 12. Importance Score

Tidak semua memory sama penting.

Contoh.

```
User Name

Score 100
```

```
Favorite IDE

Score 70
```

```
Temporary Error

Score 20
```

Memory dengan skor rendah dapat dihapus.

---

# 13. Memory Expiration

Memory memiliki lifecycle.

```
Create

↓

Update

↓

Decay

↓

Delete
```

Memory lama akan perlahan kehilangan importance.

---

# 14. Garbage Collection

Secara periodik.

Knowledge Engine melakukan:

- remove expired
- merge duplicate
- compress graph
- rebuild index

Tidak dilakukan saat request.

---

# 15. Retrieval Strategy

Prioritas retrieval.

1. Session Memory
2. User Memory
3. Project Memory
4. Semantic Search
5. Summary

Semakin dekat dengan request semakin tinggi prioritas.

---

# 16. Prompt Budget

Knowledge Engine tidak boleh melebihi token budget.

Misal.

```
Context Budget

2000 token
```

Jika melebihi.

```
Summary

↓

Remove Low Score

↓

Rebuild Prompt
```

---

# 17. Future Extensions

Knowledge Engine dirancang agar dapat mendukung.

- Document RAG
- Workspace Memory
- MCP Resources
- Git Repository Memory
- File Memory
- Image Memory
- Audio Memory
- Agent Memory

Tanpa mengubah Routing Engine.

---

# 18. Acceptance Criteria

Knowledge Engine dianggap selesai jika.

- [ ] Entity dapat diekstrak.
- [ ] Relation dapat dibangun.
- [ ] Memory dapat disimpan.
- [ ] Retrieval menggunakan semantic search.
- [ ] Prompt selalu dikompresi.
- [ ] Memory memiliki lifecycle.
- [ ] Garbage Collection berjalan periodik.
- [ ] Token budget selalu dipatuhi.

---

# Next Document

06-database-design.md
