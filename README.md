# CuraLink — Production-Grade Healthcare Appointment Platform

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-v20%2B-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.6%2B-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Express-5.x-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Vite-5.x-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/PostgreSQL-Neon_Serverless-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Tests-288%20Passed-brightgreen?style=for-the-badge&logo=vitest&logoColor=white" alt="Tests" />
  <img src="https://img.shields.io/badge/Security-IDOR%20Protected-8A2BE2?style=for-the-badge&logo=shield&logoColor=white" alt="Security" />
  <img src="https://img.shields.io/badge/CI-GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" alt="CI" />
  <img src="https://img.shields.io/badge/Docker-Multi--Stage-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
</p>

<p align="center">
  <strong>🌐 Live Production App:</strong> <a href="https://curalink.online">https://curalink.online</a> &nbsp;•&nbsp;
  <strong>🩺 Live API Health:</strong> <a href="https://api.curalink.online/health">https://api.curalink.online/health</a> &nbsp;•&nbsp;
  <strong>⚡ Performance Benchmark:</strong> <a href="./docs/PERFORMANCE_BENCHMARK.md">3-Stage Case Study (4.4× RPS)</a>
</p>

CuraLink is a production-oriented, full-stack healthcare appointment and consultation platform designed to connect patients with verified doctors across multiple clinical medical specialties. Built with a **React 18 + Vite + TypeScript** frontend and a domain-driven modular **Express 5 + TypeScript** backend, it features concurrency-safe booking, mathematical interval slot expansion, multi-timezone determinism, anti-tampering credential verification, and strict IDOR/BOLA security guarantees.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (React 18 + Vite + Tailwind CSS v4)"]
        UI["Patient & Doctor Portals"]
        RQ["TanStack Query (React Query v5)"]
        Axios["Axios Interceptor (RFC 6819 Token Rotation)"]
        UI --> RQ --> Axios
    end

    subgraph Gateway ["API Gateway & Security Perimeters (/api/v1)"]
        RL["Global Rate Limiter (300 req / 15m)"]
        CID["Request Correlation (x-request-id)"]
        CORS["CORS & Helmet Protection"]
        Pino["Pino Structured Request Logger"]
        AuthM["Auth Middleware (Argon2id + JWT)"]
        Axios --> RL --> CID --> CORS --> Pino --> AuthM
    end

    subgraph BackendModules ["Modular Monolith (Express 5 + TypeScript)"]
        AuthMod["Auth Module (/api/v1/auth)"]
        UserMod["Users & /me Scoping (/api/v1/users)"]
        ProfMod["Professionals & Verification (/api/v1/professionals)"]
        AvailMod["Dynamic Slot Expansion Engine (/api/v1/doctor/availability)"]
        ApptMod["Appointments & Concurrency Engine (/api/v1/appointments)"]
        DocMod["Private S3 Document Vault (/api/v1/documents)"]
        AdminMod["Super-Admin Governance (/api/v1/admin/*)"]
        ErrH["Centralized AppError & Prisma Sanitizer"]
        AuthM --> AuthMod
        AuthM --> UserMod
        AuthM --> ProfMod
        AuthM --> AvailMod
        AuthM --> ApptMod
        AuthM --> DocMod
        AuthM --> AdminMod
    end

    subgraph DataStorage ["Data & Persistence Layer"]
        Prisma["Prisma ORM 5.22.0"]
        NeonDB[("PostgreSQL (AWS Neon Serverless)")]
        RedisQueue[("Redis + BullMQ (Hold Expiration & Workers)")]
        S3Store[("Amazon S3 / Mock (AES256 Private Vault)")]
        BackendModules --> Prisma --> NeonDB
        BackendModules -.-> RedisQueue
        DocMod --> S3Store
    end
```

---

## 🌟 Key Architecture & Engineering Features

### 1. Robust Core Authentication & RBAC (Phase 1)
- **Multi-Role RBAC:** First-class role separation (`PATIENT`, `DOCTOR`, `ADMIN`, `SUPER_ADMIN`).
- **Session Security:** Argon2id password hashing, constant-time dummy verifications to defeat timing attacks, and automatic refresh token rotation (RFC 6819) with token-reuse detection.
- **IDOR / BOLA Defense:** Private user and doctor records are strictly accessed via `/me` scoped endpoints (`/api/v1/users/me`, `/api/v1/professionals/me`, `/api/v1/doctor/availability`). Direct parameter tampering is unrouted.

### 2. Specialties Taxonomy & Doctor Licensure Verification (Phase 2)
- **Standardized Medical Taxonomy:** Specialties (`General Medicine`, `Cardiology`, `Dermatology`, `Neurology`, `Orthopedics`, `ENT`, `Pediatrics`) with administrative CRUD.
- **Doctor Credentialing Lifecycle:** Licensure numbers, medical board registration, years of clinical experience, and credential document verification workflows.
- **Anti-Fraud Security:** Credential modifications automatically reset verification status to `PENDING`. Unverified doctors are hidden from patient search.
- **Unified UI Shell:** Shared `DashboardShell.tsx` eliminating layout duplication across Doctor, Patient, and Admin portals.

### 3. Doctor Availability & Mathematical Slot Engine (Phase 3)
- **Mathematical Interval Expansion:** Slots are generated dynamically per query rather than pre-generating static database records, saving millions of rows.
- **Split-Shift Weekly Schedules:** Doctors configure daily shifts (e.g., Morning 09:00-13:00 + Evening 17:00-21:00) with custom slot durations (15, 30, 45, 60m) and buffer times (0, 5, 10, 15m).
- **Date Overrides & Blackouts:** Support for full-day holiday blackouts and custom single-day shifts that preserve configured consultation durations.
- **Multi-Timezone Determinism:** Day of week evaluated at UTC midday with DST boundary offset convergence. Supports instant browser timezone auto-detection and Clinic vs Local patient toggle.
- **Healthcare Safety Window:** Enforces a 15-minute advance booking notice gate (maximizing clinic and schedule utilization) and a maximum 14-day discovery query horizon.

### 4. Concurrency-Safe Booking Lifecycle & Queues (Phase 4)
- **Two-Tier Concurrency Control (SEC-04):** Application-level `SELECT ... FOR UPDATE` serialization row locks combined with an immutable PostgreSQL partial unique index (`Appointment_active_slot_unique_idx`) prevents double-bookings under parallel contention.
- **Race Defense Verified:** 5 parallel concurrent HTTP requests tested: exactly 1 wins (`201 Created`) and 4 competing requests are rejected with `409 Conflict (SLOT_ALREADY_BOOKED)`.
- **Deterministic State Machine:** Explicit lifecycle transitions (`PENDING -> CONFIRMED -> IN_PROGRESS -> COMPLETED | CANCELLED | NO_SHOW`).
- **Anti-Hoarding & Overlap Protection:** Capped at max 2 pending holds per patient with zero overlap across active bookings (`PATIENT_TIME_CONFLICT`).
- **Hold Expiration Background Worker:** BullMQ + Redis delayed worker releases abandoned reservation holds after 15 minutes, immediately restoring slot availability.
- **Instant JWT Revocation:** Redis-backed `user:revoked_before` check collapsing token lifespan to 0.0s upon global logout or password reset.
- **Clinical Policy Protection:** 2-hour advance cancellation window for confirmed consultations; mandatory clinical reason for doctor cancellations.

### 5. Private Medical Document Management with Amazon S3 (Phase 6)
- **Zero-Trust Direct-to-Cloud Uploads:** Browsers stream encrypted files (`SSE-S3 / AES256`) directly to private storage via 900-second presigned `PUT` URLs, avoiding API server memory buffering.
- **Pluggable Storage (`IStorageService`):** Decouples `S3StorageService` (AWS SDK v3) and `MockStorageService` (offline local dev & tests) via `StorageServiceFactory`.
- **Strict IDOR / BOLA Gates:** Appointment clinical documents are strictly limited to the appointment's patient, assigned doctor, or admins; S3 key prefixes (`appointments/`, `credentials/`, `avatars/`, `documents/`) are validated at confirmation.
- **Clinical Vault, PMDC Dropzone & Avatars:** Includes `AppointmentDocumentVault` inside consultation details, PDF dropzone for doctor licensure verification, Admin presigned PDF viewer, and `AvatarUpload` with Google OAuth photo capture.

### 6. Super-Admin Governance, Dual Currency & UI Modernization
- **Super-Admin Operations:** Dedicated `/admin/login` gateway, `SUPER_ADMIN` staff invitations (`/api/v1/admin/invitations`), staff management (`/api/v1/admin/staff`), and doctor suspension/reactivation (`/admin/doctors`).
- **PKR & USD Dual Currency Switcher:** 1-click header pill switcher (`[ PKR | USD ]`) in `Navbar.tsx` powered by `CurrencyContext.tsx` with live forex rates from open exchange API and 1-hour caching.
- **Consistent Layout Shell & Lazy Routing:** Shared `DashboardShell.tsx` with persistent collapsed sidebar state, mobile drawer navigation, and route-level lazy loading (`Loadable`).

### 7. Production Hardening & Security Standards
- **Canonical API Versioning:** All endpoints strictly versioned under `/api/v1`.
- **Global Rate Limiting:** 300 requests / 15 min in production (2000 req / 15 min in dev/test) with RFC draft-7 `RateLimit-*` headers and bypass for health probes.
- **Deep Database Health Check (`GET /health`):** Probes PostgreSQL connectivity via raw SQL queries, returning 503 Service Unavailable on database disconnect.
- **Prisma Error Sanitizer:** Centralized middleware maps Prisma constraint violations (`P2002` -> 409 Conflict, `P2025` -> 404 Not Found, `P2003` -> 400 Bad Request) preventing raw internal database leaks.
- **Correlation Request IDs (`x-request-id`):** Every incoming HTTP request receives an ID tracked across headers, Pino logs, and error responses, surfaced in the client UI via `SupportReferenceCode`.
- **Graceful Shutdown:** Connection draining for in-flight requests, safe database pool disconnection, and 10-second fail-safe timers for `SIGINT` / `SIGTERM`.

---

## 📁 Repository Structure

```text
ProRoute1/
├── client/                               # Frontend Workspace (React 18 + Vite + TS)
│   ├── src/
│   │   ├── api/                          # Axios instance, interceptors, API client
│   │   ├── components/                   # Shared UI primitives, ErrorBoundary, SupportBadge
│   │   ├── lib/                          # Timezone engine, API error parsing utilities
│   │   ├── modules/
│   │   │   ├── admin/                    # Admin portal (Verifications, Specialties CRUD)
│   │   │   ├── auth/                     # Login, Registration, Password Recovery
│   │   │   ├── doctor/                   # Doctor Dashboard, Profile, Schedule Builder
│   │   │   ├── patient/                  # Patient Portal & Booking history
│   │   │   └── public/                   # Doctor Directory, Search filters, Slot Picker
│   │   ├── services/                     # Domain services (Availability, Doctor, Specialty)
│   │   └── __tests__/                    # Client Vitest suites (Timezone, Errors, Services)
│   └── package.json
├── server/                               # Backend Workspace (Express 5 + Prisma + TS)
│   ├── prisma/
│   │   ├── schema.prisma                 # Authoritative PostgreSQL schema & relations
│   │   └── migrations/                   # Sequential SQL migrations
│   ├── src/
│   │   ├── config/                       # Type-safe environment validation (Zod)
│   │   ├── lib/                          # Structured Pino logger, Argon2, JWT service
│   │   ├── middleware/                   # Auth, RequestId, RateLimit, Error Sanitizer
│   │   ├── modules/
│   │   │   ├── admin/                    # Super-Admin governance (Invitations, Staff)
│   │   │   ├── appointments/             # Concurrency-safe booking & state machine
│   │   │   ├── auth/                     # Authentication, sessions, verification tokens
│   │   │   ├── availability/             # Slot expansion service, schedule controllers
│   │   │   ├── documents/                # Private S3 storage, presigned URLs, IDOR vault
│   │   │   ├── professionals/            # Doctor profiles, verification state machine
│   │   │   ├── specialties/              # Medical specialties taxonomy
│   │   │   └── users/                    # User accounts, /me scoping
│   │   ├── queues/                       # BullMQ appointment expiration & email queues
│   │   ├── workers/                      # Background hold-expiration & email workers
│   │   ├── services/                     # Transactional email service
│   │   ├── app.ts                        # Express application factory & middleware chain
│   │   └── server.ts                     # HTTP listener & graceful shutdown handlers
│   └── package.json
├── docs/                                 # In-depth architectural & phase documentation
│   ├── PROROUTE_MASTER_DOC.md            # Comprehensive project master specification
│   ├── PERFORMANCE_BENCHMARK.md          # 3-stage live performance & capacity case study
│   └── phases/                           # Detailed phase-by-phase design contracts
└── package.json                          # Root npm workspaces configuration
```

---

## 📡 Canonical API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | System & PostgreSQL deep health probe |
| `POST` | `/api/v1/auth/register` | Public | Patient registration with verification email |
| `POST` | `/api/v1/auth/login` | Public | Credentials authentication with HttpOnly cookies |
| `POST` | `/api/v1/auth/refresh` | Refresh Cookie | RFC 6819 silent access token rotation |
| `POST` | `/api/v1/auth/logout` | Authenticated | Invalidate refresh session and clear cookies |
| `GET` | `/api/v1/users/me` | Authenticated | Scoped profile of the currently logged-in user |
| `GET` | `/api/v1/specialties` | Public | List all active medical specialties |
| `GET` | `/api/v1/professionals` | Public | Filter verified doctors by specialty, city, fee |
| `GET` | `/api/v1/doctor/availability` | Doctor (`/me`) | Retrieve doctor's weekly schedules and overrides |
| `PUT` | `/api/v1/doctor/availability` | Doctor (`/me`) | Bulk update recurring schedule windows & durations |
| `GET` | `/api/v1/doctor/availability/overrides` | Doctor (`/me`) | Retrieve custom date overrides and blackouts |
| `POST` | `/api/v1/doctor/availability/overrides` | Doctor (`/me`) | Create date-specific custom override / blackout |
| `GET` | `/api/v1/doctors/:id/slots` | Public | Dynamic slot expansion for booking within date range |
| `POST` | `/api/v1/appointments` | Patient | Concurrency-safe slot reservation (auto-confirms if free) |
| `GET` | `/api/v1/appointments/me` | Authenticated | List appointments scoped to caller's role (patient/doctor) |
| `GET` | `/api/v1/appointments/:id` | Participant | Get detailed appointment record with status history |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Participant | Cancel consultation (enforcing 2-hour policy & doctor reasons) |
| `PATCH` | `/api/v1/appointments/:id/confirm` | Participant | Pre-Phase 5 confirmation bridge for holds with fee |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Transition consultation status (`IN_PROGRESS`, `COMPLETED`, `NO_SHOW`) |
| `POST` | `/api/v1/documents/presign-upload` | Authenticated | Issue 900s presigned `PUT` URL after MIME/size & ownership check |
| `POST` | `/api/v1/documents/confirm` | Authenticated | Validate S3 key prefix and persist `MedicalDocument` metadata |
| `GET` | `/api/v1/documents/:id/download-url` | Participant / Admin | Issue 900s presigned `GET` download URL (strict IDOR check) |
| `GET` | `/api/v1/documents/appointment/:appointmentId` | Participant / Admin | List active medical documents attached to an appointment |
| `GET` | `/api/v1/documents/credential/:professionalId` | Owner Doctor / Admin | Presigned `GET` URL for doctor's PMDC credential PDF |
| `DELETE` | `/api/v1/documents/:id` | Owner / Admin | Soft-archive document and delete underlying S3 object |
| `POST` | `/api/v1/auth/admin/login` | Admin / Super Admin | Dedicated administrative login gateway |
| `POST/GET/DELETE` | `/api/v1/admin/invitations` | Super Admin | Create, list, and revoke administrative team invitations |
| `GET/PATCH/DELETE` | `/api/v1/admin/staff` | Super Admin | Manage administrative staff status and accounts |
| `GET/PATCH` | `/api/v1/admin/doctors` | Admin / Super Admin | Review, approve, reject, suspend, and reactivate doctors |

---

## 🛠️ Tech Stack & Dependencies

| Area | Technologies |
| :--- | :--- |
| **Monorepo** | npm workspaces (`server/`, `client/`) |
| **Backend Framework** | Node.js v20+, Express 5, TypeScript 5.6+ |
| **Database & ORM** | PostgreSQL (AWS Neon Serverless), Prisma ORM 5.22.0 |
| **Frontend Framework** | React 18, Vite 5, TypeScript, React Router 6 |
| **State & Data Fetching** | TanStack Query (React Query) v5, Axios |
| **Styling & UI Components**| Tailwind CSS v4, Lucide React, Radix UI Primitives |
| **Security & Hashing** | Argon2id, JsonWebToken, Helmet, Cookie-Parser, Zod |
| **Rate Limiting & Telemetry**| `express-rate-limit`, Pino, Pino-HTTP, `x-request-id` |
| **Automated Testing** | Vitest 2.1.9, Supertest 7, React Testing Library |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: `v20.x` or higher (`npm v9+`)
- **PostgreSQL 16**: Local instance, Docker (`docker compose up`), or [Neon Serverless](https://neon.tech)
- **Optional:** Redis (Upstash / local) for BullMQ workers & instant JWT revocation (graceful in-memory fallback included for local dev)

---

### Option A: Local Development Setup (Recommended)

#### 1. Clone & Install Dependencies
```bash
git clone https://github.com/IamAhsan1/proroute-health.git
cd proroute-health
npm install
```

#### 2. Configure Environment Files
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Update `server/.env` with your PostgreSQL `DATABASE_URL` and strong `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` (minimum 16 characters; leave `client/.env` `VITE_API_URL=""` locally so Vite proxies `/api/*` to `http://localhost:5000`).

#### 3. Generate Prisma Client, Run Migrations & Seed Demo Data
```bash
# Generate Prisma Client
npm run db:generate

# Apply all existing PostgreSQL migrations (non-interactive — safe for fresh clones, CI, and prod)
npm run db:migrate:deploy

# (When editing schema.prisma locally to create a new migration, use: npm run db:migrate)

# Seed specialties, SUPER_ADMIN, ADMIN, 6 approved doctors (+ Mon-Sat schedules), 1 pending doctor, and 2 patients
npm run db:seed
```

#### 4. Start Backend & Frontend Dev Servers
```bash
# Terminal 1: Backend API (http://localhost:5000)
npm run dev:server

# Terminal 2: Frontend Client (http://localhost:5173)
npm run dev:client
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser (or **[http://localhost:5173/admin/login](http://localhost:5173/admin/login)** for the Admin Governance Gateway).

---

### Option B: One-Command Full-Stack Docker Compose (Frontend + API + PostgreSQL 16 + Redis 7)
```bash
# Start all 4 containers (Nginx Client on :5173, Express API on :5000, Postgres on :5434, Redis on :6380)
docker compose up --build -d

# Optional: Seed the fresh Docker PostgreSQL database with synthetic demo accounts
DATABASE_URL="postgresql://curalink:curalink_dev_password@127.0.0.1:5434/curalink_db?schema=public" npm run db:seed
```
This spins up `postgres:16-alpine` (host port configurable via `POSTGRES_PORT`, default `5434`), `redis:7-alpine` (`--maxmemory-policy noeviction`, configurable via `REDIS_PORT`, default `6380`), the multi-stage non-root `server/Dockerfile` API container (auto-running `prisma migrate deploy`), and the Nginx `client/Dockerfile` SPA + `/api/` reverse proxy on **[http://localhost:5173](http://localhost:5173)**.

---

## 🔑 Local Seeded Demo Accounts (`db:seed`)

Running `npm run db:seed` idempotently creates synthetic accounts across all 4 RBAC roles so you can immediately explore every portal locally:

| Role | Portal URL | Email | Default Password | Pre-Seeded State |
| :--- | :--- | :--- | :--- | :--- |
| **`SUPER_ADMIN`** | `/admin/login` | `superadmin@curalink.health` | `SuperAdmin123!` | Full governance, staff invitations & `/api/v1/admin/metrics` |
| **`ADMIN`** | `/admin/login` | `admin@curalink.health` | `Admin123!` | Doctor verifications queue & specialties CRUD |
| **`DOCTOR` (Approved × 6)** | `/login` | `dr.ayesha@curalink.health` *(also `dr.bilal`, `dr.sana`, `dr.kamran`, `dr.zainab`, `dr.usman`)* | `Doctor123!` | Verified PMDC profile + active Mon–Sat split-shift schedules |
| **`DOCTOR` (Pending × 1)** | `/login` | `dr.pending@curalink.health` | `Doctor123!` | Pending verification in `/admin/verifications` for review testing |
| **`PATIENT` (Verified × 2)** | `/login` | `patient@curalink.health` *(and `patient2@curalink.health`)* | `Patient123!` | Verified profiles ready for slot booking, cancellation & IDOR checks |

> **Security Note:** In `NODE_ENV=production`, `seed.ts` automatically skips synthetic demo accounts unless `SEED_DEMO_DATA=true` is explicitly set. Production administrative credentials for `https://curalink.online` are never published in this repository.

---

## ⚡ Performance Benchmarking, Load Testing & Live APM

CuraLink ships with a zero-dependency nanosecond APM middleware (`server/src/lib/metrics.ts`), Prometheus OpenMetrics export, and an automated Load/Stress benchmark CLI (`server/scripts/load-test.mjs`).

```bash
# 1. Safe live smoke baseline (5 VUs × 8s — stays within production rate limits)
npm run load:test -- --url=https://api.curalink.online --mode=smoke

# 2. Local sustained load test (25 VUs × 15s) with Markdown report export
npm run load:test -- --url=http://localhost:5000 --mode=load --out=local-load-report.md

# 3. Local staged stress test (10 -> 30 -> 60 -> 100 VUs) for breaking-point discovery
npm run load:test -- --url=http://localhost:5000 --mode=stress

# 4. Industry-standard Grafana k6 script (optional, requires k6 installed)
k6 run -e BASE_URL=http://localhost:5000 tests/load/curalink-k6.js
```

- **Live Per-Endpoint JSON Metrics (`SUPER_ADMIN`):** `GET /api/v1/admin/metrics` *(returns `avg`, `p50`, `p95`, `p99`, live 60s `RPS`, status breakdown & memory usage)*
- **Prometheus / Grafana Cloud Scraper:** `GET /api/v1/admin/metrics/prometheus` *(protected via `SUPER_ADMIN` JWT or `METRICS_SCRAPE_TOKEN` Bearer header)*
- **Full 3-Stage Benchmark Report:** See [docs/PERFORMANCE_BENCHMARK.md](./docs/PERFORMANCE_BENCHMARK.md) *(documents our `+342% RPS` and `-76% p95` production optimization journey)*.

---

## ☁️ CI/CD & Production Deployment Architecture

- **Continuous Integration (`.github/workflows/ci.yml`):** 5-job parallel GitHub Actions pipeline (`Lint & Schema Validation`, `Server Tests + Ephemeral Postgres 16`, `Client Tests & Vite Build`, `PostgreSQL Migration Dry-Run`, and required `CI Gate` branch protection on `main`).
- **Continuous Deployment:**
  - **Frontend (`client/`):** Auto-deployed to **Vercel Edge CDN** (`https://curalink.online`) with SPA routing ([client/vercel.json](./client/vercel.json)) and automatic Preview URLs per PR.
  - **Backend (`server/`):** Multi-stage non-root Docker container ([server/Dockerfile](./server/Dockerfile)) auto-deployed on **Render Singapore** (`https://api.curalink.online`) with automated startup `prisma migrate deploy` and deep `/health` probing.
  - **Database & Observability:** **Neon Serverless PostgreSQL (Singapore)** with isolated `main` (Production) and `development` branches, plus **UptimeRobot** 5-minute deep `/health` monitoring.

---

## 🧪 Automated Testing Suite

CuraLink enforces rigorous automated testing covering authentication flows, security boundaries, adversarial penetration vectors, slot calculations, concurrency races, S3 document IDOR isolation, and live APM metrics.

```bash
# Run server Vitest test suite (34 test suites | 239 tests)
npm run test:server

# Run client Vitest test suite (12 test suites | 49 tests)
npm run test:client

# Run ESLint across the entire monorepo
npm run lint

# Production builds
npm run build:server
npm run build:client
```

**Total Test Coverage:** 46 test files / 288 tests passing (100% green), enforced automatically on every PR by `.github/workflows/ci.yml`.

---

## 🗺️ Project Roadmap

- [x] **Phase 1: Architecture Foundation & Core Authentication** (Completed)
- [x] **Phase 2: Specialties & Professional Doctor Verification** (Completed)
- [x] **Phase 3: Doctor Availability & Slot Management** (Completed)
- [x] **Phase 4: Concurrency-Safe Booking Lifecycle** (Completed)
- [ ] **Phase 5: Payment Strategy, Webhooks & Idempotency** (Next — Plans Ready)
- [x] **Phase 6: Private Medical Document Management with Amazon S3** (Completed)
- [ ] **Phase 7: Real-Time Authenticated In-Appointment Communication**
- [ ] **Phase 8: Constrained AI Triage & Specialist Routing**
- [ ] **Phase 9: Role-Based Dashboards & Patient/Doctor Portal Polish**
- [ ] **Phase 10: Security Hardening, Automated E2E Testing Suite & Observability**

---

## 🔒 Security & Healthcare Compliance

- **HIPAA-Conscious Data Partitioning:** All health data and doctor-patient interactions are strictly verified at the database transaction layer.
- **Zero Raw Error Leakage:** Database internal details, stack traces, and SQL queries are scrubbed in production.
- **Audit Traceability:** Every log line is stamped with ISO timestamps and correlation IDs (`x-request-id`).
