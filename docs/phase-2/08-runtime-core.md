# Runtime Core

> Version: 1.0
>
> Status: Draft
>
> Depends On:
>
> - 00-overview.md
> - 01-system-architecture.md
> - 04-routing-engine.md
> - 05-knowledge-engine.md
> - 06-storage-architecture.md
> - 07-api-specification.md

---

# 1. Purpose

Runtime Core merupakan pusat orkestrasi seluruh sistem.

Runtime bertanggung jawab untuk:

- Startup
- Shutdown
- Dependency Injection
- Engine Lifecycle
- Event Dispatching
- Plugin Loading
- Health Monitoring
- Configuration Loading

Runtime adalah satu-satunya komponen yang mengetahui seluruh Engine.

---

# 2. Runtime Architecture

```
                Runtime Core
                       │
 ┌─────────────────────┼──────────────────────┐
 ▼                     ▼                      ▼
Service Container  Event Bus          Plugin Loader
       │                │                    │
       ▼                ▼                    ▼
Routing Engine   Knowledge Engine    Provider Engine
Storage Engine   Cache Engine        Metrics Engine
Config Engine    Logger Engine       Health Engine
```

Runtime menjadi root dari seluruh dependency.

---

# 3. Runtime Responsibilities

Runtime memiliki tanggung jawab berikut:

| Responsibility | Description |
|----------------|-------------|
| Startup | Menjalankan seluruh engine |
| Shutdown | Menutup seluruh engine |
| Container | Menyediakan dependency |
| Events | Mengelola event bus |
| Plugins | Load plugin |
| Health | Monitoring |
| Config | Load konfigurasi |
| Recovery | Graceful failure |

---

# 4. Engine Lifecycle

Setiap Engine wajib mengikuti lifecycle yang sama.

```ts
interface Engine {

    initialize(): Promise<void>;

    start(): Promise<void>;

    stop(): Promise<void>;

    health(): Promise<HealthStatus>;

}
```

Runtime hanya mengenal interface tersebut.

---

# 5. Startup Sequence

Startup dilakukan secara berurutan.

```
Load Config

↓

Initialize Logger

↓

Initialize Event Bus

↓

Initialize Storage

↓

Initialize Cache

↓

Initialize Knowledge Engine

↓

Initialize Provider Engine

↓

Initialize Routing Engine

↓

Initialize Metrics

↓

Initialize API Adapter

↓

Ready
```

Jika satu tahap gagal.

Runtime tidak boleh menerima request.

---

# 6. Shutdown Sequence

```
Stop API

↓

Stop Metrics

↓

Flush Logs

↓

Flush Cache

↓

Close Providers

↓

Close Database

↓

Shutdown Complete
```

Shutdown harus graceful.

---

# 7. Service Container

Runtime memiliki Service Container sederhana.

Container bertugas:

- register service
- resolve service
- singleton management

Contoh:

```ts
container.register(
    "eventBus",
    EventBus
);

container.register(
    "routing",
    RoutingEngine
);
```

Engine tidak boleh membuat dependency sendiri.

---

# 8. Dependency Rules

Allowed:

```
Runtime

↓

Container

↓

Engine
```

Not Allowed:

```
Engine

↓

new OtherEngine()
```

Dependency harus berasal dari Container.

---

# 9. Event Bus

Event Bus digunakan untuk komunikasi internal.

Contoh:

```
request.received

request.completed

provider.failed

provider.timeout

memory.saved

routing.selected

shutdown
```

Engine cukup mendengarkan event.

---

# 10. Event Flow

```
Request Completed

↓

Event Bus

↓

Knowledge Engine

↓

Metrics Engine

↓

Logger Engine

↓

Health Engine
```

Engine tidak saling memanggil.

---

# 11. Event Interface

```ts
interface Event {

    id: string;

    name: string;

    timestamp: number;

    payload: unknown;

}
```

---

# 12. Plugin Loader

Plugin Loader bertanggung jawab:

- load provider
- load adapter
- load extension
- validate plugin
- register plugin

Runtime tidak mengetahui implementasi plugin.

---

# 13. Plugin Lifecycle

```ts
interface Plugin {

    initialize(): Promise<void>;

    start(): Promise<void>;

    stop(): Promise<void>;

}
```

Provider juga dianggap plugin.

---

# 14. Health Monitoring

Runtime melakukan health check.

Contoh:

```
Storage

UP
```

```
Provider

UP
```

```
Knowledge Engine

UP
```

```
Cache

UP
```

---

# 15. Health Aggregation

```
Engine Health

↓

Runtime Health

↓

/health
```

---

# 16. Configuration Loading

Konfigurasi dimuat saat startup.

```
config/

providers.yaml

routing.yaml

models.yaml

runtime.yaml
```

Semua konfigurasi divalidasi.

---

# 17. Runtime States

```
CREATED

↓

INITIALIZING

↓

STARTING

↓

READY

↓

STOPPING

↓

STOPPED
```

Jika gagal:

```
FAILED
```

---

# 18. State Machine

```
CREATED

↓

INITIALIZING

↓

STARTING

↓

READY

↓

STOPPING

↓

STOPPED
```

Tidak boleh melompati state.

---

# 19. Runtime Recovery

Jika satu provider gagal.

Runtime tetap berjalan.

Jika storage gagal.

Runtime masuk mode:

```
DEGRADED
```

Jika runtime tidak dapat melayani request.

```
FAILED
```

---

# 20. Runtime Events

Contoh event.

```
runtime.ready

runtime.failed

runtime.shutdown

runtime.degraded

provider.timeout

provider.down

memory.saved

request.completed
```

---

# 21. Acceptance Criteria

Runtime dianggap selesai jika:

- [ ] Seluruh Engine mengikuti lifecycle.
- [ ] Runtime mengelola startup.
- [ ] Runtime mengelola shutdown.
- [ ] Event Bus berjalan.
- [ ] Service Container berjalan.
- [ ] Plugin Loader berjalan.
- [ ] Graceful shutdown tersedia.
- [ ] Health monitoring tersedia.

---

# Next Document

09-plugin-system.md
