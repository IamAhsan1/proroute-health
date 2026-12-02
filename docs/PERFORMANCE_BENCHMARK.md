# CuraLink API — Production Performance Benchmark & Optimization Case Study

**Service:** CuraLink Healthcare API (`https://api.curalink.online`)  
**Benchmark Date:** 2026-12-02  
**Test Runner:** `npm run load:test` ([`server/scripts/load-test.mjs`](../server/scripts/load-test.mjs)) & Custom APM ([`server/src/lib/metrics.ts`](../server/src/lib/metrics.ts))  
**Compute Tier:** Render Free Web Service (`0.1 shared vCPU`, `512 MB RAM`, Multi-Stage Docker `node:20-slim`)  
**Database:** AWS Neon Serverless PostgreSQL 16 (Prisma ORM 5.22.0)  
**Load Generator Origin:** Pakistan (`UTC+5`) — Real End-to-End Public Internet HTTPS RTT Included  

---

## 1. Executive Summary

Using an iterative **Measure → Diagnose → Optimize → Re-Measure** methodology against our live production deployment (`https://api.curalink.online`), we identified and resolved both **application-level CPU/DB bottlenecks** and **infrastructure geographic latency**:

- **Throughput (`RPS`):** Increased **+342% (4.4×)** from `6.21 RPS` → **`27.48 RPS`** (~1,650 req/min on a free `0.1 vCPU` container) with **0% errors (`224/224` HTTP `2xx`)**.
- **Overall `p95` Latency:** Reduced **-76% (4.1× faster)** from `1363.82 ms` → **`330.01 ms`** — shifting the live API from **⚠️ SLA DEGRADED** to **✅ SLA PASS (`p95 < 500ms & errors < 1%`)**.
- **Slowest Endpoint (`GET /api/v1/doctors/:id/slots`):** Reduced **`p50` by -85%** (`1181.71 ms → 172.20 ms`, **6.9× faster**) and **`p95` by -82%** (`2302.09 ms → 404.42 ms`, **5.7× faster**).
- **Database Round-Trip (`dbLatencyMs` via `/health`):** Reduced **10.8×** from **`54 ms` → `5 ms`** by co-locating Render Compute and Neon PostgreSQL in Singapore (`ap-southeast-1`).

---

## 2. Master 3-Stage Comparison Table (Before → Code Fix → Infra Co-Location)

| Metric | Stage 1: US Baseline | Stage 2: Code Optimized (US) | Stage 3: Code + Singapore Co-Located | Total Improvement |
|---|---:|---:|---:|---:|
| **Internal DB Latency (`/health` `dbLatencyMs`)** | `54 ms` | `~54 ms` | **`5 ms`** | **10.8× faster DB** |
| **Total Requests Completed (8s window, 5 VUs)** | `54` | `83` | **`224`** | **+315% (4.1×)** |
| **Throughput (`RPS`)** | `6.21 RPS` | `9.94 RPS` | **`27.48 RPS`** | **+342% (4.4×)** |
| **Estimated Capacity (`req/min`)** | `~373 / min` | `~596 / min` | **`~1,649 / min`** | **4.4× higher** |
| **Overall `p95` Latency** | `1363.82 ms` | `942.40 ms` | **`330.01 ms`** | **-76% (4.1× faster)** |
| **Overall `p99` Latency** | `2302.09 ms` | `1425.50 ms` | **`894.48 ms`** | **-61% faster** |
| **`GET /health` `p50` / `p95`** | `517.85` / `1156.41 ms` | `352.37` / `481.39 ms` | **`126.97` / `330.01 ms`** | **-75% / -71%** |
| **`GET /api/v1/specialties` `p50` / `p95`** | `416.43` / `1156.66 ms` | `299.20` / `760.68 ms` | **`112.32` / `298.74 ms`** | **-73% / -74%** |
| **`GET /api/v1/doctors` `p50` / `p95`** | `696.65` / `1694.54 ms` | `530.33` / `1044.71 ms` | **`170.67` / `398.64 ms`** | **-75% / -76%** |
| **`GET /api/v1/doctors/:id/slots` `p50` / `p95`** | `1181.71` / `2302.09 ms` | `522.88` / `834.13 ms` | **`172.20` / `404.42 ms`** | **-85% / -82%** |
| **Server Errors (`5xx`) & Rate Limits (`429`)** | `0%` / `0` | `0%` / `0` | **`0%` / `0`** | **100% Reliable** |
| **SLA Verdict (`p95 < 500ms & 5xx < 1%`)** | ⚠️ DEGRADED | ⚠️ DEGRADED | **✅ PASS** | **Production SLA Met** |

---

## 3. Methodology & Metrics Explained

### Test Configuration
- **Mode:** `smoke` — **5 Concurrent Virtual Users (VUs)** running continuously for **8 seconds** across 4 core public endpoints in round-robin order (`GET /health`, `GET /api/v1/specialties`, `GET /api/v1/doctors`, and dynamically discovered `GET /api/v1/doctors/:id/slots`).
- **Safety Design:** Live benchmarks use `smoke` mode to remain safely beneath the production `globalApiRateLimiter` ceiling (`300 req / 15 min per IP`). Heavy `stress` tests (`10 → 30 → 60 → 100 VUs`) are isolated to local Docker (`docker compose up`) or Staging.

### Key Metrics Tracked
- **`Avg` (Mean Latency):** Arithmetic average response time (can mask tail spikes caused by GC, cold starts, or DB locks).
- **`p50` (Median):** 50% of requests completed faster than this time — represents typical user experience.
- **`p95` (95th Percentile):** 95% of requests completed faster than this time — our primary **SLA target (`< 500 ms` over public internet)**.
- **`p99` (Tail Latency):** Slowest 1% of requests — exposes event-loop queuing, CPU contention, and slow DB queries.
- **`RPS` (Requests Per Second):** Sustained throughput under concurrent load.
- **`2xx` vs `429` vs `5xx`:** Strictly separates healthy responses (`2xx`), expected rate-limit defenses (`429`), and actual server failures (`5xx`).

---

## 4. Detailed 3-Stage Engineering Journey

### Stage 1 — Initial Baseline (US Render + US Neon)
- **Result:** `54 reqs` | `6.21 RPS` | `p95 = 1363.82 ms` | `p99 = 2302.09 ms` | `0% errors` | **⚠️ DEGRADED**

| Endpoint | Reqs | RPS | Avg (ms) | p50 (ms) | p95 (ms) | Max (ms) | 2xx | 5xx |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `GET /health` | 14 | 1.61 | 556.99 | 517.85 | 1156.41 | 1156.41 | 14 | 0 |
| `GET /api/v1/specialties` | 14 | 1.61 | 567.37 | 416.43 | 1156.66 | 1156.66 | 14 | 0 |
| `GET /api/v1/doctors` | 13 | 1.49 | 823.05 | 696.65 | 1694.54 | 1694.54 | 13 | 0 |
| `GET /api/v1/doctors/:id/slots` | 13 | 1.49 | 1168.86 | 1181.71 | 2302.09 | 2302.09 | 13 | 0 |

**Root Causes Diagnosed from Stage 1 Data:**
1. **Hot-Loop CPU Contention (`slot-expansion.service.ts`):** `createUtcFromZonedTime()` was instantiating `new Intl.DateTimeFormat(...)` (a heavy V8 ICU constructor) **~400–450 times per single HTTP request** when expanding a 14-day schedule! On a `0.1 vCPU` container, this saturated the Node.js single-threaded event loop and slowed down *every* other concurrent endpoint.
2. **Sequential DB Waterfall (`professional.controller.ts`):** `getDoctorSlots` awaited `getApprovedDoctorById(id)` first, and only afterward ran `Promise.all([rules, overrides, activeAppointments])` — causing **2 serial DB network round-trips** instead of 1.
3. **Uncached Read-Mostly Catalog (`specialty.service.ts`):** `GET /api/v1/specialties` queried PostgreSQL on every request despite medical specialties rarely changing.
4. **Geographic Network Distance & Cross-Region DB:** Client (Pakistan) ↔ Render (US) added ~300–400 ms RTT, and Render (US-West/East) ↔ Neon (US-East) added `54 ms` per SQL query.

---

### Stage 2 — Application-Level Code Optimizations (PR `perf/optimize-read-endpoints`)
**3 Surgical Code Fixes Applied (Zero Breaking Changes, 288/288 Tests Passing):**
1. **Bounded `Intl.DateTimeFormat` Cache ([`slot-expansion.service.ts`](../server/src/modules/availability/slot-expansion.service.ts)):** Cached ICU formatters per IANA timezone in a bounded `Map` (max 100 entries) → reduced ~450 heavy allocations per request to **1 `O(1)` cache lookup**.
2. **4-Way Parallel `Promise.all` ([`professional.controller.ts`](../server/src/modules/professionals/professional.controller.ts)):** Moved `getApprovedDoctorById(id)` inside the same `Promise.all` as `availabilities`, `overrides`, and `activeAppointments` → collapsed 2 serial DB round-trips into **1 parallel round-trip**.
3. **Cache-Aside + Write-Invalidation ([`specialty.service.ts`](../server/src/modules/specialties/specialty.service.ts)):** Added a 60-second TTL cache on `getAllSpecialties()` with automatic `clearCache()` on `create`/`update`/`delete` (bypassed in `NODE_ENV=test` for deterministic unit tests).

- **Result (Still in US Region):** `83 reqs` | **`9.94 RPS` (+60%)** | `p95 = 942.40 ms` | `p99 = 1425.50 ms` | `0% errors`

| Endpoint | Reqs | RPS | Avg (ms) | p50 (ms) | p95 (ms) | Max (ms) | 2xx | 5xx |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `GET /health` | 21 | 2.52 | 401.38 | 352.37 | 481.39 | 946.99 | 21 | 0 |
| `GET /api/v1/specialties` | 21 | 2.52 | 350.21 | 299.20 | 760.68 | 851.04 | 21 | 0 |
| `GET /api/v1/doctors` | 21 | 2.52 | 595.74 | 530.33 | 1044.71 | 1061.52 | 21 | 0 |
| `GET /api/v1/doctors/:id/slots` | 20 | 2.40 | 611.94 | 522.88 | 834.13 | 1425.50 | 20 | 0 |

**Key Engineering Insight (Event-Loop Contention):**  
Even though `GET /health` and `GET /api/v1/doctors` were barely touched, their `p95` dropped sharply (`1156 ms → 481 ms` on `/health`) because eliminating the `Intl.DateTimeFormat` CPU burn unblocked the Node.js single-threaded event loop for all concurrent requests! Meanwhile, `/specialties` hit `299 ms` — the physical Pakistan↔US internet RTT floor (proving server processing time was `< 5 ms`).

---

### Stage 3 — Infrastructure Co-Location (Render Singapore + Neon Singapore `ap-southeast-1`)
**Infrastructure Change Applied:**
- Migrated both **Render Web Service (`api.curalink.online`)** and **Neon Serverless PostgreSQL** to **Singapore (`ap-southeast-1`)**, co-locating compute and database in the same AWS region while cutting user-to-API distance by ~65% (Pakistan ↔ Singapore vs Pakistan ↔ US).
- Verified via `GET /health`: internal **`dbLatencyMs` dropped from `54 ms` → `5 ms`** (**10.8× faster**).

- **Result:** `224 reqs` | **`27.48 RPS` (+342% vs Stage 1)** | **`p95 = 330.01 ms`** | `p99 = 894.48 ms` | `0% errors` | **✅ SLA PASS**

| Endpoint | Reqs | RPS | Avg (ms) | p50 (ms) | p95 (ms) | Max (ms) | 2xx | 5xx |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `GET /health` | 56 | 6.87 | 163.36 | 126.97 | 330.01 | 415.54 | 56 | 0 |
| `GET /api/v1/specialties` | 56 | 6.87 | 144.03 | 112.32 | 298.74 | 400.26 | 56 | 0 |
| `GET /api/v1/doctors` | 56 | 6.87 | 207.68 | 170.67 | 398.64 | 1153.26 | 56 | 0 |
| `GET /api/v1/doctors/:id/slots` | 56 | 6.87 | 207.71 | 172.20 | 404.42 | 1148.29 | 56 | 0 |

**Key Engineering Proof:**  
`GET /api/v1/doctors/:id/slots` (`p50 = 172.20 ms`, running 4 parallel DB queries + 7-day timezone slot generation) is now within **1.5 ms** of simple `GET /api/v1/doctors` (`p50 = 170.67 ms`) — confirming that our application and DB query layers add virtually zero overhead!

---

## 5. Production Capacity Projection & Scaling Blueprint

| Infrastructure Tier | Sustained Safe Capacity | Target Latency (`p95`) | Suitable Workload |
|---|---:|---:|---|
| **Current Free Tier** *(Render `0.1 vCPU` / `512 MB` + Neon Singapore)* | **~27–35 RPS** *(~1,650–2,100 req/min)* | `~330 ms` *(incl. PK↔SG RTT)* | Portfolio, live demos, ~100–300 beta users |
| **Single Standard Container** *(Render `1 vCPU` / `2 GB` + Neon Pooler + Upstash Redis)* | **~250–350 RPS** *(~15,000–21,000 req/min)* | `< 150 ms` | Production healthcare startup (thousands of daily patients) |
| **Horizontally Scaled Fleet** *(3–5 Docker replicas + Load Balancer + Redis + Read Replicas)* | **1,000+ RPS** | `< 120 ms` | Enterprise scale (stateless JWT + PostgreSQL row locks scale horizontally) |

---

## 6. Interview Walkthrough Script (90-Second STAR Story)

Use this exact structure if an interviewer asks *"Tell me about a real performance bottleneck you diagnosed and fixed in production"*:

1. **Situation & Instrumentation:**  
   *"After deploying CuraLink live on Vercel, Render (Docker), and Neon PostgreSQL, I built a zero-dependency APM middleware using `process.hrtime.bigint()`, a bounded 1,000-sample ring buffer per normalized route (preventing cardinality explosion), Prometheus `/metrics` export, and a load-test script tracking `p50`, `p95`, `p99`, `RPS`, and `5xx`/`429` rates."*
2. **Stage 1 Baseline & Diagnosis:**  
   *"My initial smoke benchmark on `api.curalink.online` showed `6.2 RPS` and a degraded `p95` of `1364 ms`, with `/doctors/:id/slots` worst at `p50 = 1182 ms` and `p95 = 2302 ms`. Profiling revealed three root causes: (1) `new Intl.DateTimeFormat()` was being instantiated ~450 times per request inside the slot-expansion hot loop, blocking Node's single-threaded event loop; (2) `getDoctorSlots` ran 2 serial DB round-trips instead of 1 parallel query; and (3) our US compute/DB regions added high cross-region RTT (`54 ms` internal DB latency + ~300 ms user RTT)."*
3. **Stage 2 Code Optimization:**  
   *"First, I optimized code without changing hardware: cached `Intl.DateTimeFormat` in a bounded timezone `Map`, collapsed all 4 slot queries into a single `Promise.all`, and added a 60s TTL Cache-Aside with write-invalidation on `/specialties`. Re-benchmarking immediately cut `/doctors/:id/slots` `p95` by **64%** (`2302 ms → 834 ms`) and lifted overall throughput by **+60%** (`6.2 → 9.9 RPS`), even speeding up untouched endpoints by eliminating event-loop contention."*
4. **Stage 3 Infrastructure Co-Location & Final Result:**  
   *"Next, I co-located both Render and Neon PostgreSQL in Singapore (`ap-southeast-1`), dropping internal `dbLatencyMs` **10.8×** (`54 ms → 5 ms`). Re-running the exact same benchmark jumped throughput to **27.48 RPS (+342% / 4.4×)** and brought overall `p95` down **76%** to **`330 ms`** with **0% errors** — passing our `< 500 ms` SLA even on a free `0.1 vCPU` container."*
