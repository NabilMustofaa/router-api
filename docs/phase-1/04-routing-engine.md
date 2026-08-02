# Routing Engine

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

---

# 1. Purpose

Routing Engine merupakan inti dari AI Router.

Tugasnya bukan hanya memilih provider, tetapi menentukan:

1. Apa yang diminta user
2. Capability apa yang dibutuhkan
3. Model mana yang paling sesuai
4. Provider mana yang paling optimal
5. Bagaimana melakukan fallback jika terjadi kegagalan

Routing Engine **tidak pernah memanggil provider secara langsung**. Seluruh hasil routing hanya berupa sebuah **Routing Decision** yang kemudian dieksekusi oleh Provider Adapter.

---

# 2. Routing Pipeline

```
Incoming Request
        │
        ▼
Context Analyzer
        │
        ▼
Capability Resolver
        │
        ▼
Rule Engine
        │
        ▼
Candidate Generator
        │
        ▼
Model Ranking
        │
        ▼
Provider Ranking
        │
        ▼
Routing Decision
```

Setiap tahap memiliki tanggung jawab yang jelas dan dapat diuji secara independen.

---

# 3. Core Components

Routing Engine terdiri dari enam komponen utama:

| Component | Responsibility |
|------------|----------------|
| Context Analyzer | Menganalisis isi request |
| Capability Resolver | Menentukan capability yang dibutuhkan |
| Rule Engine | Mengevaluasi aturan routing |
| Candidate Generator | Menghasilkan daftar model yang memenuhi syarat |
| Model Ranker | Memberikan skor pada setiap model |
| Provider Ranker | Memilih provider terbaik |

---

# 4. Context Analyzer

Context Analyzer membaca request tanpa melakukan inferensi AI.

Yang dianalisis antara lain:

- endpoint
- model (jika dipilih manual)
- tools
- images
- response_format
- stream
- system prompt
- user prompt
- attachment
- metadata

Contoh:

Request

```
Generate JSON response from this invoice image.
```

Output

```
Image Detected ✔

JSON Requested ✔

Streaming ✖

Tool Calling ✖
```

Analyzer hanya menghasilkan fakta, bukan keputusan.

---

# 5. Capability Resolver

Capability Resolver mengubah hasil Context Analyzer menjadi daftar capability.

Contoh:

```
Analyze image
```

↓

```
vision
```

---

```
Return JSON
```

↓

```
json_mode
```

---

```
Write Python code
```

↓

```
coding
```

---

```
Solve mathematical proof
```

↓

```
reasoning
```

Output:

```json
{
    "required": [
        "vision",
        "json_mode"
    ]
}
```

Router tidak lagi mengenal kategori seperti "Vision Router".

Yang dikenal hanyalah capability.

---

# 6. Rule Engine

Rule Engine menentukan aturan routing berdasarkan konfigurasi.

Contoh:

```yaml
rules:

- id: prefer-fast-provider

  when:

      stream: true

  action:

      preferLatency: true

- id: reasoning-priority

  when:

      capability:
          - reasoning

  action:

      preferReasoningModel: true

- id: low-cost

  when:

      metadata:
          budget: low

  action:

      maxCost: 0.25
```

Rule tidak ditulis dalam TypeScript.

Rule berada di file konfigurasi.

---

# 7. Candidate Generator

Candidate Generator mengambil semua model yang memenuhi capability.

Misal:

Capability:

```
vision
```

Model Registry:

```
Gemini Pro

Claude Sonnet

GPT-4o

Llama Vision

Qwen VL
```

Output:

```
5 Candidate Models
```

Belum ada proses ranking.

---

# 8. Model Ranking

Setiap model diberi skor.

Formula awal:

```
Score

=

Capability Match

+

Priority

+

Context Window

+

Latency

+

Cost

+

Availability
```

Contoh:

| Model | Score |
|---------|------|
| Gemini | 94 |
| GPT-4o | 91 |
| Qwen VL | 87 |

Model dengan skor tertinggi dipilih.

---

# 9. Provider Ranking

Setelah model dipilih.

Cari provider yang menyediakan model tersebut.

Misal:

```
DeepSeek R1
```

tersedia di:

- Groq
- OpenRouter

Kemudian dilakukan ranking.

Parameter:

- latency
- timeout
- retry
- priority
- health
- quota

Output:

```
Groq
```

---

# 10. Routing Decision

Output akhir Routing Engine adalah objek immutable.

Contoh:

```json
{
    "model": "deepseek-r1",
    "provider": "groq",
    "stream": true,
    "reason": [
        "reasoning capability",
        "provider latency",
        "health score"
    ]
}
```

Routing Decision kemudian dikirim ke Provider Adapter.

---

# 11. Manual Model Override

Jika client memilih model secara eksplisit:

```
model: gpt-4.1
```

Router tidak melakukan pemilihan model.

Namun Router tetap:

- validasi model
- memilih provider
- melakukan retry
- melakukan failover

---

# 12. Cost Optimization

Jika metadata:

```json
{
    "budget":"low"
}
```

Router lebih mengutamakan model murah.

Contoh:

```
Gemma

↓

Llama

↓

Claude
```

Urutan ditentukan oleh konfigurasi.

---

# 13. Latency Optimization

Jika request:

```
stream=true
```

Router akan memberi bobot lebih tinggi pada provider dengan latency rendah.

Contoh:

```
Groq

↓

OpenRouter

↓

Ollama
```

---

# 14. Failover Strategy

Jika provider gagal.

```
Groq

↓

Retry

↓

Timeout

↓

OpenRouter

↓

Retry

↓

Success
```

Jika seluruh provider gagal.

```
503 Service Unavailable
```

---

# 15. Routing Cache

Beberapa keputusan routing dapat disimpan.

Misalnya:

```
Capability

↓

Preferred Model

↓

Preferred Provider
```

TTL:

```
5 menit
```

Mengurangi proses ranking berulang.

---

# 16. Telemetry

Setiap keputusan routing dicatat.

Disimpan:

- capability
- selected model
- selected provider
- latency
- retry count
- fallback
- duration

Data ini akan digunakan untuk optimasi berikutnya.

---

# 17. Future Improvements

Routing Engine dirancang agar dapat mendukung:

- Dynamic pricing
- A/B testing model
- User preference
- SLA-based routing
- Provider quota
- Region-aware routing
- Time-based routing
- Load balancing
- Circuit breaker

Tanpa mengubah API publik.

---

# 18. Acceptance Criteria

Routing Engine dianggap selesai apabila:

- [ ] Tidak bergantung pada provider tertentu.
- [ ] Tidak menggunakan hardcoded model.
- [ ] Capability menjadi dasar pemilihan model.
- [ ] Rule berada pada file konfigurasi.
- [ ] Model dipilih melalui ranking.
- [ ] Provider dipilih melalui ranking.
- [ ] Mendukung failover otomatis.
- [ ] Seluruh keputusan routing dapat dilog.

---

# Next Document

`05-graphify-engine.md`

Dokumen berikutnya akan menjelaskan Graphify Engine secara lengkap, termasuk:

- Entity Extraction
- Knowledge Graph
- Memory Store
- Context Compression
- Retrieval Algorithm
- Prompt Builder
- Memory Lifecycle
- Garbage Collection

Graphify Engine merupakan fitur utama yang membedakan AI Router dari AI Gateway lain karena mampu mengurangi penggunaan token secara signifikan tanpa mengorbankan kualitas konteks.
