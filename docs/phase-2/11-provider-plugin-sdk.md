# Provider Plugin SDK

> Version: 1.0
>
> Status: Stable
>
> Depends On:
>
> - 03-provider-system.md
> - 04-routing-engine.md
> - 10-domain-model.md

---

# 1. Purpose

Dokumen ini mendefinisikan kontrak yang harus dipenuhi oleh seluruh Provider Plugin.

Provider Plugin bertanggung jawab untuk:

- Mengubah Domain Object menjadi request provider
- Mengirim request ke provider
- Mengubah response provider menjadi Domain Object
- Melakukan normalisasi error
- Mendukung streaming apabila tersedia

Provider Plugin tidak boleh mengandung business logic.

---

# 2. Responsibilities

Provider Plugin WAJIB:

- Mendukung Chat Completion
- Mendukung Health Check
- Mendukung Model Discovery
- Mendukung Streaming (jika provider mendukung)
- Mengembalikan Domain Object

Provider Plugin TIDAK BOLEH:

- Mengakses SQLite
- Mengakses Knowledge Engine
- Mengakses Routing Engine
- Mengakses HTTP Request secara langsung
- Menyimpan state aplikasi

---

# 3. Plugin Structure

Setiap provider memiliki struktur yang sama.

```
plugins/

providers/

groq/

    index.ts

    provider.ts

    mapper.ts

    client.ts

    config.ts

    errors.ts

    README.md
```

---

# 4. Provider Interface

```ts
export interface ProviderPlugin {

    metadata: ProviderMetadata;

    initialize(): Promise<void>;

    shutdown(): Promise<void>;

    health(): Promise<ProviderHealth>;

    listModels(): Promise<ProviderModel[]>;

    chat(
        request: ProviderRequest
    ): Promise<ProviderResponse>;

    stream(
        request: ProviderRequest
    ): AsyncGenerator<ProviderStreamChunk>;

}
```

---

# 5. Provider Metadata

```ts
export interface ProviderMetadata {

    id: ProviderId;

    name: string;

    version: string;

    priority: number;

    supportsStreaming: boolean;

    supportsEmbeddings: boolean;

    supportsVision: boolean;

    supportsTools: boolean;

}
```

Metadata digunakan oleh Runtime.

---

# 6. Provider Client

Provider Client hanya melakukan komunikasi HTTP.

Contoh:

```
ProviderRequest

↓

Serialize

↓

HTTP Request

↓

HTTP Response

↓

Deserialize

↓

ProviderResponse
```

Tidak ada business logic.

---

# 7. Mapper

Mapper bertugas menerjemahkan object.

```
ChatRequest

↓

ProviderRequestBody

↓

Provider Response

↓

ProviderResponse
```

Mapper bersifat stateless.

---

# 8. Error Mapper

Semua provider memiliki format error yang berbeda.

Plugin wajib mengubahnya menjadi Internal Error.

Contoh.

```
401

↓

AuthenticationError
```

```
429

↓

RateLimitError
```

```
408

↓

TimeoutError
```

```
500

↓

ProviderInternalError
```

---

# 9. Streaming

Streaming wajib menghasilkan format yang sama.

```
Provider Chunk

↓

Stream Mapper

↓

ProviderStreamChunk

↓

Runtime

↓

OpenAI SSE
```

Plugin tidak boleh mengirim raw response.

---

# 10. Model Discovery

Plugin harus mampu mengambil daftar model.

Contoh.

```
Provider

↓

GET /models

↓

ProviderModel[]
```

Jika provider tidak memiliki endpoint model.

Plugin boleh menggunakan konfigurasi statis.

---

# 11. Authentication

Plugin hanya mengenal credential miliknya.

Contoh.

```
Bearer Token

API Key

OAuth

Azure Credential
```

Runtime tidak mengetahui mekanisme autentikasi provider.

---

# 12. Retry

Plugin tidak melakukan retry.

Retry dilakukan oleh Runtime.

Plugin hanya melempar exception.

---

# 13. Timeout

Plugin tidak menentukan timeout.

Timeout berasal dari Runtime Configuration.

---

# 14. Logging

Plugin tidak menyimpan log.

Plugin hanya mengembalikan informasi.

Logging dilakukan Runtime.

---

# 15. Configuration

Plugin memiliki konfigurasi sendiri.

```
config.ts
```

Contoh.

```
endpoint

apiKey

headers

timeout
```

---

# 16. Plugin Registration

Plugin didaftarkan menggunakan helper.

```ts
export default defineProvider({

    metadata,

    chat,

    stream,

    health,

    listModels

});
```

Runtime hanya mengenal hasil `defineProvider()`.

---

# 17. Capability Declaration

Plugin wajib mendeklarasikan capability model.

Contoh.

```ts
{
    id: "qwen3-coder",

    capabilities: [

        "chat",

        "coding",

        "tool_calling",

        "streaming"

    ]
}
```

Routing Engine tidak pernah membaca nama model.

Hanya capability.

---

# 18. Version Compatibility

Plugin memiliki versi.

```
sdkVersion

pluginVersion
```

Runtime menolak plugin dengan versi SDK yang tidak kompatibel.

---

# 19. Testing

Setiap plugin wajib memiliki.

```
provider.test.ts
```

Minimal menguji.

- Health
- Chat
- Stream
- Error
- Model Discovery

---

# 20. Acceptance Criteria

Plugin dianggap valid jika.

- [ ] Mengimplementasikan ProviderPlugin.
- [ ] Tidak mengandung business logic.
- [ ] Tidak mengakses database.
- [ ] Tidak mengakses routing.
- [ ] Menggunakan Domain Object.
- [ ] Mendukung health check.
- [ ] Mendukung model discovery.
- [ ] Mendukung error mapping.
- [ ] Mendukung streaming jika provider mendukung.

---

# Example Provider

```
plugins/

providers/

groq/

    provider.ts

plugins/

providers/

openrouter/

    provider.ts

plugins/

providers/

ollama/

    provider.ts
```

Seluruh provider memiliki struktur yang identik.

---

# Next Document

12-runtime-flow.md