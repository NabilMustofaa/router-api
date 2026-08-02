# Coding Standards

> Version: 1.0
>
> Status: Stable
>
> Applies To:
>
> - Core Runtime
> - Adapters
> - Provider Plugins
> - Knowledge Engine
> - Storage
> - Testing

---

# 1. Purpose

Dokumen ini mendefinisikan standar penulisan kode untuk seluruh AI Router.

Tujuan utama:

- Konsistensi kode.
- Memudahkan review.
- Mengurangi technical debt.
- Mempermudah AI Coding Agent menghasilkan kode yang seragam.

Seluruh kontribusi wajib mengikuti dokumen ini.

---

# 2. General Principles

Prioritaskan:

- Readability
- Simplicity
- Predictability
- Performance
- Type Safety

Hindari abstraksi yang tidak memberikan manfaat nyata.

---

# 3. SOLID (Pragmatic)

Gunakan prinsip SOLID secara pragmatis.

Jangan membuat interface hanya karena mengikuti pola.

Interface dibuat hanya jika:

- terdapat lebih dari satu implementasi,
- atau diperkirakan akan ada implementasi lain dalam waktu dekat.

---

# 4. KISS

Keep It Simple.

Lebih baik:

```ts
if (!provider) {
    throw new ProviderNotFoundError();
}
```

daripada abstraksi yang sulit dipahami.

---

# 5. YAGNI

Don't implement features before they are needed.

Contoh yang tidak diperbolehkan:

- Plugin Loader yang mendukung remote download.
- Distributed Cache.
- Multi-node Cluster.
- Dynamic Dependency Injection Framework.

Semua dapat ditambahkan pada versi berikutnya jika benar-benar dibutuhkan.

---

# 6. File Size

Target maksimum:

| Type | Max Lines |
|--------|----------:|
| Class | 300 |
| Function | 50 |
| Interface | 100 |
| Test File | 500 |

Jika melebihi, pertimbangkan pemecahan modul.

---

# 7. Folder Rules

Setiap folder hanya memiliki satu tanggung jawab.

Contoh:

```
routing/
```

Tidak boleh berisi:

- SQLite
- HTTP
- Logger
- REST

---

# 8. Dependency Rules

Dependency hanya boleh mengarah ke bawah.

```
Adapters

↓

Core

↓

Storage

↓

Shared
```

Tidak boleh ada circular dependency.

---

# 9. Import Rules

Gunakan absolute import.

Contoh:

```ts
import { RoutingEngine } from "@/core/routing";
```

Hindari import relatif yang panjang:

```ts
../../../utils/logger
```

---

# 10. Error Handling

Gunakan Custom Error.

Contoh:

- ValidationError
- AuthenticationError
- ProviderTimeoutError
- RateLimitError

Jangan melempar string.

---

# 11. Logging

Gunakan Logger Service.

Jangan menggunakan:

```ts
console.log()
```

kecuali untuk debugging lokal yang tidak ikut di-commit.

---

# 12. Async Rules

Gunakan async/await.

Hindari Promise chain yang panjang.

Gunakan Promise.all() hanya jika benar-benar independen.

---

# 13. TypeScript Rules

Wajib:

- strict mode
- noImplicitAny
- exactOptionalPropertyTypes
- noUncheckedIndexedAccess

Dilarang:

```ts
any
```

Gunakan `unknown` jika tipe belum diketahui.

---

# 14. Function Design

Satu fungsi memiliki satu tujuan.

Contoh yang baik:

```ts
extractEntities()
retrieveContext()
buildPrompt()
```

Hindari fungsi seperti:

```ts
processEverything()
```

---

# 15. Naming Convention

| Element | Format |
|----------|--------|
| File | kebab-case |
| Class | PascalCase |
| Interface | PascalCase |
| Function | camelCase |
| Constant | UPPER_SNAKE_CASE |
| Variable | camelCase |

Nama harus menjelaskan tujuan.

---

# 16. Comments

Komentar menjelaskan **mengapa**, bukan **apa**.

Buruk:

```ts
// Increment counter
counter++;
```

Baik:

```ts
// Retry dihitung untuk membatasi failover provider
retryCount++;
```

---

# 17. Testing Rules

Setiap fitur baru wajib memiliki:

- Unit Test
- Integration Test (jika relevan)

Bug fix wajib disertai regression test.

---

# 18. Performance Rules

Hindari:

- Deep cloning tanpa alasan.
- JSON stringify berulang.
- Loop bersarang pada data besar.

Utamakan operasi O(n) jika memungkinkan.

---

# 19. Security Rules

Tidak boleh:

- Hardcoded API Key.
- Menyimpan prompt sensitif di log.
- Menampilkan stacktrace ke client.

Validasi seluruh input dari pengguna.

---

# 20. Definition of Done

Sebuah perubahan dianggap selesai jika:

- [ ] Build berhasil.
- [ ] Lint berhasil.
- [ ] Type check berhasil.
- [ ] Test berhasil.
- [ ] Dokumentasi diperbarui.
- [ ] Tidak melanggar Architecture Test.
- [ ] Tidak menurunkan benchmark secara signifikan.

---

# 21. AI Coding Agent Guidelines

AI Coding Agent harus:

- Mengikuti Domain Model.
- Tidak membuat abstraction baru tanpa alasan.
- Tidak mengubah kontrak API.
- Menggunakan Provider SDK.
- Menambahkan test untuk setiap fitur baru.
- Memperbarui dokumentasi jika ada perubahan perilaku.

Jika ragu, pilih implementasi yang lebih sederhana.

---

# 22. Acceptance Criteria

- [ ] Tidak ada circular dependency.
- [ ] Tidak menggunakan `any`.
- [ ] Tidak ada `console.log()` di production.
- [ ] Seluruh error menggunakan Custom Error.
- [ ] Seluruh fitur memiliki test.
- [ ] Seluruh kode mengikuti standar penamaan.