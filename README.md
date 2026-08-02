# AI Router for OpenClaw

> Lightweight AI Gateway with Smart Context Routing

## Overview

AI Router adalah REST API yang kompatibel dengan OpenAI API dan berfungsi sebagai gateway antara OpenClaw dengan berbagai AI Provider.

Target utama proyek ini adalah:

- Lightweight (< 1GB RAM)
- OpenAI Compatible
- Multi Provider
- Automatic Routing
- Smart Context (Graphify)
- Easy Deployment

Project ini dirancang agar dapat dijalankan di VPS kecil, Raspberry Pi, maupun server lokal tanpa membutuhkan Redis, PostgreSQL, ataupun Vector Database eksternal.

---

# Project Goals

Phase 1 berfokus pada MVP yang dapat digunakan oleh OpenClaw.

Core Features:

- OpenAI Compatible REST API
- OpenRouter Integration
- Groq Integration
- Ollama Integration
- Automatic Routing
- Graphify Summary Memory
- SQLite Storage
- Streaming (SSE)
- Docker Deployment

Semua fitur lain berada di luar scope Phase 1.

---

# Technology Stack

Backend

- Node.js 24
- TypeScript
- Fastify

Storage

- SQLite
- Drizzle ORM

Memory

- Graphify Summary
- LRU Cache

Providers

- OpenRouter
- Groq
- Ollama

---

# Documentation

Baca dokumen dengan urutan berikut.

1. IMPLEMENTATION_PLAN.md
2. PHASES.md
3. architecture/architecture.md
4. architecture/request-flow.md
5. architecture/providers.md
6. architecture/routing.md
7. architecture/graphify.md

Dokumen di folder `reference/` hanya digunakan saat implementasi.

---

# Development Philosophy

Project mengikuti prinsip berikut:

- Keep It Simple
- Modular
- Provider Independent
- Low Resource
- Easy to Extend

Prioritaskan implementasi sederhana dibanding abstraksi yang berlebihan.

---

# Phase 1 Success Criteria

Project dianggap selesai apabila:

- OpenClaw dapat menggunakan AI Router sebagai OpenAI API.
- Router dapat memilih provider secara otomatis.
- Graphify Summary berjalan.
- Streaming bekerja.
- Docker dapat dijalankan.
- SQLite menyimpan data secara persisten.

---

# Current Status

Current Phase:

Phase 1 — MVP Development

Status:

🚧 In Progress