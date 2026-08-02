# Deployment Guide

> Version: 1.0

---

# 1. Deployment Philosophy

AI Router dirancang agar dapat dijalankan dengan resource seminimal mungkin.

Target minimum:

- RAM: 1 GB
- CPU: 1 Core
- Storage: 5 GB
- Docker: Optional
- Zero external database

Deployment harus selesai dalam waktu kurang dari 5 menit.

---

# 2. Deployment Targets

Didukung:

- Docker
- Docker Compose
- VPS
- Raspberry Pi
- Railway
- Fly.io
- Render
- Bare Metal Linux

Tidak membutuhkan Kubernetes.

---

# 3. Runtime Requirements

Minimum:

Node.js 24

RAM 1 GB

CPU 1 Core

Disk 5 GB

---

Recommended:

RAM 2 GB

CPU 2 Core

SSD

---

# 4. Directory Layout

```

app/
├── config/
├── data/
├── logs/
├── backups/
└── plugins/

```

---

# 5. Persistent Data

Seluruh data berada di folder:

```

/data

```

Berisi:

```

router.db

lancedb/

cache/

```

Volume cukup mengarah ke folder ini.

---

# 6. Dockerfile

Menggunakan Multi Stage Build.

Stage:

```

Builder

↓

Production

```

Target image sekecil mungkin.

Node Modules tidak ikut pada Builder.

---

# 7. Docker Compose

```

services:

router:

image: openclaw/router

ports:

3000:3000

volumes:

./data:/app/data

environment:

NODE_ENV=production

```

Tidak ada service tambahan.

---

# 8. Environment Variables

Minimal.

```

PORT

NODE_ENV

OPENROUTER_API_KEY

GROQ_API_KEY

OLLAMA_URL

```

---

# 9. Startup

Saat startup.

Runtime:

- Validasi Config
- Validasi Database
- Load Plugin
- Health Check
- Warmup Cache

Jika gagal.

Runtime tidak menerima request.

---

# 10. Health Check

```

GET /health

```

Docker menggunakan endpoint tersebut.

---

# 11. Backup

Backup dilakukan terhadap:

SQLite

LanceDB

Configuration

Backup dapat dijadwalkan menggunakan cron.

---

# 12. Restore

Restore cukup dengan:

- menghentikan Runtime
- mengganti folder /data
- menjalankan kembali Runtime

Tidak ada migration manual.

---

# 13. Upgrade

Urutan upgrade.

```

Stop

↓

Backup

↓

Replace Binary

↓

Migration

↓

Start

```

Migration berjalan otomatis.

---

# 14. Resource Usage Target

Idle.

RAM:

```

<120 MB

```

CPU:

```

<2%

```

Request.

Overhead Runtime:

```

<30 ms

```

---

# 15. Logging

Log dipisahkan.

```

logs/

access.log

error.log

runtime.log

```

Rotation otomatis.

---

# 16. Security

- Jalankan sebagai non-root
- Read-only filesystem (opsional)
- Secret dari Environment Variable
- HTTPS melalui reverse proxy

---

# 17. Reverse Proxy

Direkomendasikan:

- Caddy
- Nginx
- Traefik

Opsional.

Runtime tetap dapat berjalan tanpa reverse proxy.

---

# 18. Acceptance Criteria

- [ ] Satu container.
- [ ] Satu volume.
- [ ] Tidak membutuhkan PostgreSQL.
- [ ] Tidak membutuhkan Redis.
- [ ] Startup <10 detik.
- [ ] RAM idle <120 MB.
- [ ] Backup mudah.