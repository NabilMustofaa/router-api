# Testing Strategy

> Version: 1.0
>
> Status: Stable

---

# 1. Purpose

Dokumen ini mendefinisikan strategi pengujian AI Router.

Tujuan utama:

- Menjamin perilaku Runtime tetap konsisten.
- Mencegah regression.
- Memastikan Provider Plugin memenuhi kontrak SDK.
- Memastikan Routing Engine menghasilkan keputusan yang benar.
- Memastikan kompatibilitas OpenAI API.

Testing merupakan bagian dari Definition of Done.

---

# 2. Testing Pyramid

```
                E2E
               /   \
      Integration
           /   \
        Unit Tests
```

Komposisi target:

- Unit Test: 70%
- Integration Test: 20%
- End-to-End Test: 10%

---

# 3. Unit Tests

Unit Test menguji satu module secara terisolasi.

Module yang wajib memiliki Unit Test:

- Routing Engine
- Knowledge Engine
- Provider Plugin
- Storage Repository
- Configuration Service
- Runtime Pipeline
- Event Bus
- Cache Service

Tidak boleh menggunakan HTTP sungguhan.

---

# 4. Integration Tests

Menguji interaksi antar module.

Contoh:

```
Knowledge Engine

↓

Routing Engine

↓

Provider Manager
```

Menggunakan dependency nyata, tetapi provider dapat diganti dengan mock.

---

# 5. End-to-End Tests

Menjalankan Runtime secara penuh.

Flow:

```
HTTP Request

↓

Runtime

↓

Provider Mock

↓

HTTP Response
```

Menguji API seperti client sesungguhnya.

---

# 6. Provider Contract Tests

Seluruh Provider Plugin wajib lulus Contract Test.

Pengujian minimum:

- Chat Completion
- Streaming
- Error Mapping
- Health Check
- Model Discovery

Jika gagal, plugin tidak boleh dirilis.

---

# 7. Routing Tests

Kasus yang harus diuji:

- Vision request → memilih model vision.
- Coding request → memilih model coding.
- Reasoning request → memilih model reasoning.
- Streaming → memilih provider dengan latency terbaik.
- Fallback → berpindah provider saat gagal.

Routing tidak boleh bergantung pada nama model.

---

# 8. Knowledge Tests

Kasus:

- Entity Extraction
- Relation Extraction
- Context Retrieval
- Context Compression
- Prompt Builder

Pastikan token hasil kompresi tidak melebihi budget.

---

# 9. API Compatibility Tests

Gunakan request yang sama seperti OpenAI API.

Verifikasi:

- Status code
- JSON schema
- Streaming SSE
- Error format

Target:

OpenAI SDK dapat digunakan tanpa modifikasi.

---

# 10. Performance Tests

Target:

- Runtime overhead < 30 ms
- Startup < 10 detik
- Idle RAM < 120 MB

Provider di-mock agar hasil konsisten.

---

# 11. Load Tests

Skenario awal:

- 50 concurrent requests
- 100 concurrent requests
- 500 concurrent requests

Verifikasi:

- Latency
- Error rate
- Memory growth

---

# 12. Stress Tests

Naikkan beban hingga sistem gagal.

Catat:

- Titik kegagalan
- Penyebab
- Waktu pemulihan

Tujuannya mengetahui batas Runtime.

---

# 13. Memory Leak Tests

Jalankan:

- 10.000 request
- 100.000 request

Pastikan:

- Heap stabil
- Cache tidak terus bertambah
- File descriptor tidak bocor

---

# 14. Snapshot Tests

Digunakan untuk:

- JSON Response
- Error Response
- Routing Decision
- KnowledgeContext

Perubahan snapshot harus direview.

---

# 15. Benchmark Tests

Bandingkan:

- Routing latency
- Context compression
- Startup time

Setiap perubahan besar harus dibandingkan dengan baseline.

---

# 16. Test Fixtures

Sediakan fixture untuk:

- ChatRequest
- ChatResponse
- ProviderResponse
- KnowledgeContext
- ProviderHealth

Fixture digunakan bersama oleh seluruh test.

---

# 17. Mock Strategy

Gunakan mock untuk:

- Provider HTTP
- SQLite
- LanceDB
- Time
- Configuration

Hindari mock berlebihan pada Business Logic.

---

# 18. CI Pipeline

Minimal tahapan:

1. Lint
2. Type Check
3. Unit Test
4. Integration Test
5. Build
6. Benchmark (opsional)
7. Coverage

Merge ke branch utama hanya jika seluruh tahap berhasil.

---

# 19. Coverage Target

| Module | Minimum Coverage |
|---------|-----------------:|
| Routing | 95% |
| Knowledge | 90% |
| Provider SDK | 95% |
| Storage | 90% |
| Runtime | 90% |

Coverage tinggi tidak menggantikan kualitas test.

---

# 20. Acceptance Criteria

- [ ] Semua module memiliki Unit Test.
- [ ] Semua provider lulus Contract Test.
- [ ] API kompatibel dengan OpenAI.
- [ ] Benchmark tersedia.
- [ ] Tidak ada memory leak yang diketahui.
- [ ] CI memblokir merge jika test gagal.

---

# Next Document

17-development-guide.md