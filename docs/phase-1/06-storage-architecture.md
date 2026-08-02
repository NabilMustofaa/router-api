# Storage Architecture

> Version: 1.0
>
> Status: Draft
>
> Depends On:
>
> - 00-overview.md
> - 01-system-architecture.md
> - 05-knowledge-engine.md

---

# 1. Purpose

Storage Layer bertanggung jawab menyediakan mekanisme penyimpanan data yang konsisten untuk seluruh sistem.

Core Router tidak boleh mengetahui jenis storage yang digunakan.

Storage dapat berupa:

- SQLite
- LanceDB
- File System
- Memory Cache
- PostgreSQL (Future)
- S3 (Future)

---

# 2. Design Goals

Storage Layer harus memenuhi prinsip berikut.

- Embedded First
- Zero Infrastructure
- Repository Pattern
- Replaceable
- Testable
- Transaction Safe
- Lightweight

---

# 3. Storage Architecture

```
Application Layer
        │
        ▼
Repository Interface
        │
        ▼
Storage Layer
        │
 ┌──────┼───────────────┐
 ▼      ▼               ▼
SQLite LanceDB      File System
```

Application hanya mengenal Repository.

---

# 4. Repository Pattern

Setiap jenis data memiliki repository sendiri.

```
repositories/

UserRepository

ProviderRepository

MemoryRepository

EventRepository

RequestLogRepository

ConfigurationRepository
```

Business Logic tidak boleh melakukan query SQL secara langsung.

---

# 5. Storage Responsibilities

| Storage | Responsibility |
|----------|----------------|
| SQLite | Metadata & Relational Data |
| LanceDB | Vector Search |
| File System | Configuration & Export |
| LRU Cache | Runtime Cache |

---

# 6. SQLite Schema

SQLite digunakan untuk data relasional.

```
users

api_keys

providers

models

request_logs

events

sessions

graph_entities

graph_relations
```

---

# 7. LanceDB Collections

LanceDB hanya menyimpan vector.

```
user_memory

project_memory

conversation_summary

entity_embedding

document_embedding
```

Tidak menyimpan relational data.

---

# 8. File System

File digunakan untuk.

```
config/

rules/

logs/

exports/

backup/
```

Configuration tidak disimpan di database.

---

# 9. LRU Cache

Cache hanya menyimpan data sementara.

Contoh.

```
Provider Health

API Keys

Rate Limit

Routing Decision

Embedding Cache

Prompt Cache
```

TTL dapat diatur.

---

# 10. Storage Interface

Seluruh repository mengikuti interface umum.

```ts
interface Repository<T> {

    create()

    update()

    delete()

    findById()

    findMany()

}
```

Implementasi storage bebas berbeda.

---

# 11. Transaction Strategy

Operasi berikut harus atomik.

- membuat request log
- menyimpan event
- menyimpan entity
- menyimpan relation

Jika salah satu gagal.

Rollback dilakukan.

---

# 12. Read/Write Separation

Untuk performa.

```
Write

↓

SQLite
```

```
Read

↓

SQLite

+

LRU Cache
```

Memory tidak selalu membaca database.

---

# 13. Index Strategy

SQLite.

Index:

- api_key
- provider
- timestamp
- session_id
- user_id

LanceDB.

Index:

- embedding
- cosine similarity
- metadata

---

# 14. Backup Strategy

SQLite.

Backup:

```
Daily

↓

Compressed

↓

backup/
```

LanceDB.

```
Weekly

↓

Snapshot
```

---

# 15. Migration Strategy

Gunakan migration.

```
V1

↓

Migration

↓

V2

↓

Migration

↓

V3
```

Tidak menggunakan SQL manual.

---

# 16. Future Storage

Storage Layer dirancang agar dapat mendukung.

- PostgreSQL
- MySQL
- Qdrant
- Milvus
- Chroma
- Redis
- MongoDB

Tanpa mengubah Business Logic.

---

# 17. Acceptance Criteria

Storage Layer dianggap selesai jika.

- [ ] Seluruh akses data melalui Repository.
- [ ] Tidak ada SQL pada Business Logic.
- [ ] Storage dapat diganti tanpa mengubah Service.
- [ ] Cache bersifat opsional.
- [ ] Migration tersedia.
- [ ] Backup tersedia.

---

# Next Document

07-api-specification.md
