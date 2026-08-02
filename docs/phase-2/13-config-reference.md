# Configuration Reference

> Version: 1.0
>
> Status: Stable

---

# 1. Purpose

Seluruh konfigurasi Runtime dikelola melalui Configuration System.

Konfigurasi dibagi menjadi tiga kategori:

- Environment Variables
- Runtime Configuration
- Plugin Configuration

Configuration harus bersifat type-safe dan tervalidasi saat startup.

---

# 2. Configuration Sources

Prioritas konfigurasi:

```
CLI Arguments
        │
        ▼
Environment Variables
        │
        ▼
runtime.config.ts
        │
        ▼
Default Values
```

Nilai dengan prioritas lebih tinggi akan menimpa nilai di bawahnya.

---

# 3. runtime.config.ts

Contoh konfigurasi utama.

```ts
import { defineConfig } from "@openclaw/router";

export default defineConfig({

  server: {
    host: "0.0.0.0",
    port: 3000
  },

  routing: {
    defaultProvider: "openrouter",
    retryCount: 2,
    timeout: 30000
  },

  knowledge: {
    enabled: true,
    maxContextTokens: 2000
  }

});
```

---

# 4. Environment Variables

Secret hanya boleh berasal dari Environment Variable.

Contoh.

```
OPENROUTER_API_KEY=

GROQ_API_KEY=

OLLAMA_BASE_URL=

NODE_ENV=

PORT=
```

Secret tidak boleh disimpan pada runtime.config.ts.

---

# 5. Provider Configuration

Setiap provider memiliki konfigurasi.

```ts
providers: {

  openrouter: {

    enabled: true,

    priority: 100

  },

  groq: {

    enabled: true,

    priority: 90

  }

}
```

---

# 6. Routing Configuration

```ts
routing: {

  retryCount: 2,

  timeout: 30000,

  fallbackEnabled: true,

  cacheTTL: 300

}
```

---

# 7. Knowledge Configuration

```ts
knowledge: {

  enabled: true,

  topK: 5,

  summaryEnabled: true,

  compression: true,

  maxContextTokens: 2000

}
```

---

# 8. Cache Configuration

```ts
cache: {

  enabled: true,

  maxEntries: 1000,

  ttl: 300

}
```

---

# 9. Storage Configuration

```ts
storage: {

  sqlite: {

    path: "./data/router.db"

  },

  lancedb: {

    path: "./data/lancedb"

  }

}
```

---

# 10. Logging

```ts
logging: {

  level: "info",

  request: true,

  response: false,

  pretty: false

}
```

Response logging dimatikan secara default untuk menjaga privasi.

---

# 11. Metrics

```ts
metrics: {

  enabled: true,

  collectLatency: true,

  collectTokens: true

}
```

---

# 12. Feature Flags

```ts
features: {

  knowledge: true,

  embeddings: true,

  streaming: true,

  promptCache: false

}
```

---

# 13. Configuration Validation

Seluruh konfigurasi divalidasi saat startup.

Contoh validasi:

- Port valid
- API Key tersedia jika provider diaktifkan
- Path storage dapat diakses
- Timeout > 0

Jika validasi gagal, Runtime tidak akan masuk ke status READY.

---

# 14. Default Values

Konfigurasi yang tidak ditentukan akan menggunakan nilai bawaan.

Contoh:

| Key | Default |
|------|---------|
| retryCount | 2 |
| timeout | 30000 ms |
| topK | 5 |
| cacheTTL | 300 s |

---

# 15. Hot Reload (Future)

Pada versi mendatang, sebagian konfigurasi dapat dimuat ulang tanpa restart.

Contoh:

- Routing priority
- Provider enable/disable
- Feature flags

Konfigurasi storage dan server tetap memerlukan restart.

---

# 16. Acceptance Criteria

- [ ] Konfigurasi type-safe.
- [ ] Secret hanya dari Environment Variables.
- [ ] Validasi saat startup.
- [ ] Default value tersedia.
- [ ] Prioritas konfigurasi konsisten.
- [ ] Mudah diperluas.