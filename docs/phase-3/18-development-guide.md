# Development Guide

> Version: 1.0
>
> Status: Stable
>
> Audience:
>
> - Core Developers
> - Contributor
> - AI Coding Agent

---

# 1. Purpose

Dokumen ini menjelaskan cara mengembangkan AI Router tanpa melanggar arsitektur proyek.

Setiap perubahan fitur harus mengikuti panduan ini.

---

# 2. Development Workflow

Seluruh perubahan mengikuti alur berikut:

```
Issue

↓

Architecture Review

↓

Implementation

↓

Testing

↓

Documentation

↓

Pull Request

↓

Code Review

↓

Merge
```

Tidak diperbolehkan langsung mengimplementasikan fitur tanpa memahami dampaknya terhadap arsitektur.

---

# 3. Menambahkan Provider Baru

Langkah-langkah:

1. Buat folder:

```
plugins/providers/<provider-name>
```

2. Tambahkan file:

```
provider.ts
client.ts
mapper.ts
config.ts
errors.ts
README.md
```

3. Implementasikan `ProviderPlugin`.

4. Daftarkan capability model.

5. Tambahkan Contract Test.

6. Perbarui dokumentasi jika ada capability baru.

Runtime tidak boleh dimodifikasi hanya untuk menambahkan provider.

---

# 4. Menambahkan Model Baru

Jika provider mendukung discovery otomatis, tidak perlu perubahan kode.

Jika tidak:

Tambahkan metadata model pada konfigurasi provider.

Routing tidak boleh menggunakan nama model secara langsung.

Gunakan capability.

---

# 5. Menambahkan Capability Baru

Contoh:

```
speech
```

Langkah:

- Tambahkan ke Domain Model.
- Perbarui Capability Registry.
- Tambahkan rule pada Routing Engine jika diperlukan.
- Tambahkan test.
- Perbarui dokumentasi.

---

# 6. Menambahkan Pipeline Stage

Pipeline baru harus:

- Stateless jika memungkinkan.
- Memiliki satu tanggung jawab.
- Tidak bergantung pada implementasi stage lain.

Contoh:

```
Authentication

↓

Rate Limit

↓

Knowledge

↓

Routing

↓

Provider

↓

Response
```

Tambahkan stage melalui registrasi, bukan mengubah Runtime Core.

---

# 7. Menambahkan Endpoint API

Endpoint baru dibuat melalui Adapter.

Runtime tidak boleh mengetahui detail HTTP.

Contoh:

```
POST /v1/audio/transcriptions
```

Adapter akan mengubah request menjadi Domain Object sebelum diteruskan ke Runtime.

---

# 8. Menambahkan Storage

Jika membutuhkan penyimpanan baru:

1. Buat repository.
2. Definisikan interface.
3. Gunakan melalui Storage Layer.

Module lain tidak boleh mengakses database secara langsung.

---

# 9. Menambahkan Konfigurasi

Semua konfigurasi baru harus:

- Memiliki default value.
- Didokumentasikan.
- Divalidasi saat startup.
- Tidak mengandung secret.

Secret tetap berasal dari Environment Variable.

---

# 10. Error Handling

Jika muncul jenis error baru:

- Tambahkan Custom Error.
- Tambahkan Error Mapper.
- Tambahkan API Error Mapping.
- Tambahkan test.

Jangan melempar error mentah dari provider ke client.

---

# 11. Logging

Logging dilakukan melalui Logger Service.

Setiap log minimal berisi:

- Request ID
- Timestamp
- Level
- Component

Jangan mencatat isi prompt secara default.

---

# 12. Menambahkan Event

Event baru harus:

- Memiliki nama yang konsisten.
- Bersifat immutable.
- Tidak membawa data sensitif.

Contoh:

```
provider.selected

request.completed

memory.updated
```

---

# 13. Menambahkan Test

Setiap perubahan wajib menyertakan:

- Unit Test
- Integration Test (jika relevan)
- Regression Test (untuk bug fix)

Provider baru wajib lulus Contract Test.

---

# 14. Menambahkan Dokumentasi

Perubahan dianggap belum selesai jika dokumentasi belum diperbarui.

Dokumen yang mungkin perlu diperbarui:

- API Reference
- Domain Model
- Provider SDK
- Configuration
- ADR

---

# 15. Pull Request Checklist

- [ ] Build berhasil.
- [ ] Type check berhasil.
- [ ] Test berhasil.
- [ ] Dokumentasi diperbarui.
- [ ] Tidak melanggar Coding Standards.
- [ ] Tidak melanggar Architecture Test.

---

# 16. AI Coding Agent Checklist

Sebelum menghasilkan kode, AI Agent harus memastikan:

- Apakah Domain Model sudah tersedia?
- Apakah perubahan membutuhkan Capability baru?
- Apakah perlu menambah Pipeline Stage?
- Apakah perlu memperbarui dokumentasi?
- Apakah perlu menambah test?

Jika tidak yakin, jangan membuat abstraksi baru.

---

# 17. Common Mistakes

Hindari:

- Mengakses SQLite dari Routing Engine.
- Memanggil Provider langsung dari Adapter.
- Menyimpan state di Provider Plugin.
- Menambahkan dependency silang.
- Menggunakan `any`.

---

# 18. Contribution Rules

Semua kontribusi harus:

- Mengikuti Coding Standards.
- Mengikuti Domain Model.
- Menyertakan test.
- Menjaga backward compatibility.

---

# 19. Future Extension

Arsitektur mendukung penambahan:

- Provider baru.
- Adapter baru.
- Storage baru.
- Pipeline Stage baru.
- Capability baru.

Tanpa mengubah Runtime Core.

---

# 20. Acceptance Criteria

- [ ] Provider baru dapat ditambahkan tanpa mengubah Runtime.
- [ ] Adapter baru dapat ditambahkan tanpa mengubah Provider.
- [ ] Pipeline dapat diperluas melalui registrasi.
- [ ] Dokumentasi selalu diperbarui.
- [ ] Semua perubahan memiliki test.