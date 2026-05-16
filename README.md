# Campus Notification Platform

> **Production-grade Full Stack Notification Platform** — Campus Hiring Engineering Evaluation

A scalable, cleanly architected notification system demonstrating senior engineering practices: reusable logging middleware, O(N log K) priority algorithms, SOLID design, and a polished Material UI frontend.

---

## Project Structure

```
22MIC7019/
│
├── logging_middleware/          # Reusable logging package (shared by FE + BE)
│   └── src/
│       ├── types.ts             # Enums: Stack, LogLevel, BackendPackage, FrontendPackage
│       ├── config.ts            # Env-driven logger configuration
│       ├── auth.ts              # Token store singleton + register/auth flow
│       ├── logger.ts            # Core Log() with retry, async dispatch, color echo
│       └── index.ts             # Barrel export
│
├── notification_app_be/         # Express + TypeScript backend
│   └── src/
│       ├── algorithms/          # MinHeap + O(N log K) priority scoring
│       ├── config/              # Typed env config
│       ├── controllers/         # HTTP request handlers (thin layer)
│       ├── middleware/          # Error handler, request logger, validator
│       ├── repositories/        # Data access layer (interface + in-memory impl)
│       ├── routes/              # Route definitions with express-validator rules
│       ├── services/            # Business logic layer
│       ├── types/               # Domain models + API contracts
│       └── utils/               # ResponseBuilder, asyncHandler, seed data
│       └── server.ts            # App factory + bootstrap
│
├── notification_app_fe/         # React + Vite + MUI frontend
│   └── src/
│       ├── api/                 # Axios client + typed endpoint functions
│       ├── components/
│       │   ├── common/          # LoadingState, ErrorState, EmptyState
│       │   ├── layout/          # AppShell (responsive sidebar + topbar)
│       │   └── notifications/   # NotificationCard, FiltersBar, Pagination, PriorityCard
│       ├── context/             # NotificationContext (global state + useReducer)
│       ├── hooks/               # usePriorityNotifications
│       ├── pages/               # AllNotificationsPage, PriorityInboxPage
│       ├── routes/              # React Router v6 config
│       ├── styles/              # MUI dark theme
│       ├── types/               # Shared TypeScript interfaces
│       └── utils/               # notificationUtils (formatting, colours)
│
├── notification_system_design.md  # Stages 1–5: API, DB, Query, Perf, Scale
└── README.md
```

---

## Quick Start

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### 1. Install Logging Middleware
```bash
cd logging_middleware
npm install
```

### 2. Start the Backend
```bash
cd notification_app_be
cp .env.example .env
npm install
npm run dev
# Server starts at http://localhost:4000
```

### 3. Start the Frontend
```bash
cd notification_app_fe
npm install
npm run dev
# App opens at http://localhost:5173
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/notifications` | Paginated notification list |
| `GET` | `/notifications/priority` | Top-N priority inbox (O(N log K)) |
| `PATCH` | `/notifications/:id/read` | Mark a notification as read |
| `GET` | `/notifications/unread-count` | Unread badge count |
| `POST` | `/register` | Register app for logging |
| `POST` | `/auth` | Obtain bearer token |
| `POST` | `/logs` | Ingest structured log entry |
| `GET` | `/health` | Server health check |

### Query Parameters — `GET /notifications`

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | integer | 1 | Page number |
| `limit` | integer | 20 | Items per page (max 100) |
| `notification_type` | `Event\|Result\|Placement` | — | Filter by type |
| `is_read` | boolean | — | Filter read status |
| `sort` | `asc\|desc` | `desc` | Sort by `createdAt` |

### Query Parameters — `GET /notifications/priority`

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `topN` | integer | 10 | Top N results (max 50) |

---

## Logging Middleware

### Purpose
A self-contained package that provides **one function** — `Log()` — used by every module across the backend and frontend. It replaces all `console.log` usage and ships logs to `POST /logs` with automatic bearer token management.

### Usage

```typescript
import { Log, Stack, LogLevel, BackendPackage } from 'logging_middleware';

// Backend
Log("backend", "info",  "service",    "Fetching notifications", { studentId: 1042 });
Log("backend", "error", "middleware",  "Unhandled exception",    { stack: err.stack });

// Frontend
Log("frontend", "info",  "page",       "AllNotificationsPage mounted");
Log("frontend", "error", "component",  "Failed to load priority inbox");
```

### Function Signature

```typescript
Log(stack, level, package, message, metadata?)
```

| Param | Values |
|-------|--------|
| `stack` | `backend` \| `frontend` |
| `level` | `debug` \| `info` \| `warn` \| `error` \| `fatal` |
| `package` (backend) | `cache` \| `controller` \| `cron_job` \| `db` \| `domain` \| `handler` \| `repository` \| `route` \| `service` |
| `package` (frontend) | `api` \| `component` \| `hook` \| `page` \| `state` \| `style` |
| `package` (shared) | `auth` \| `config` \| `middleware` \| `utils` |

### Features
- **Auto auth:** Registers app and obtains JWT token on first call
- **Token caching:** Token reused until 30s before expiry, then refreshed
- **Retry logic:** Exponential backoff (2^n × base delay) up to 3 retries
- **Fire-and-forget:** `Log()` is synchronous to call; network dispatch is async
- **Error-safe:** Log failures never crash the calling application
- **Dev echo:** Coloured terminal output in `NODE_ENV=development`

---

## Architecture

### Backend — Layered Architecture

```
Route → Controller → Service → Repository → Data Store
         (thin)      (logic)    (access)
```

- **Controllers** only parse HTTP input and call one service method
- **Services** own all business logic and algorithm orchestration  
- **Repositories** expose a typed interface; implementations are swappable
- **Middleware** handles cross-cutting concerns (logging, validation, errors)

### Frontend — Context + Hook Pattern

```
Pages → Context (global state) → API functions → Axios Client
      → Hooks (isolated state)
```

- **Context** owns notifications list, filters, unread count, and mark-read action
- **Hooks** handle page-specific state (e.g., `usePriorityNotifications`)
- **API layer** contains pure async functions — no state management
- **Components** are purely presentational — receive props, fire callbacks

---

## Stage 6 — Priority Algorithm (O(N log K))

### Problem
Select the Top-K highest-priority notifications from N total notifications without sorting the entire array.

### Solution: Min-Heap

```
For each of N notifications:
  1. Compute priority score = TYPE_WEIGHT + RECENCY_WEIGHT × e^(-age_hours / 48)
  2. If heap.size < K  → push unconditionally
  3. Elif score > heap.min → pop min, push current  
  4. Else skip

Drain heap in reverse order → Top-K results ranked by score
```

### Priority Weights

| Type | Weight | Rationale |
|------|--------|-----------|
| `Placement` | 10 | Direct career impact |
| `Result` | 6 | Academic significance |
| `Event` | 3 | Informational |

**Recency factor** = `e^(-age_hours / 48)` — a fresh `Event` can outrank a 3-day-old `Placement`.

### Complexity

| Metric | Value |
|--------|-------|
| Time | O(N log K) |
| Space | O(K) |
| vs. Sort | O(N log N) time — heap is strictly better for K << N |

---

## Scalability Notes

- **Repository pattern** — swap `InMemoryNotificationRepository` for a `PostgresNotificationRepository` with zero changes to service layer
- **Pagination** — offset pagination (UI) + cursor pagination design (infinite scroll)
- **Caching** — Redis cache-aside abstraction described in `notification_system_design.md`
- **Bulk notifications** — queue-based worker architecture for 50,000 students in `notification_system_design.md`
- **SSE** — real-time delivery design without WebSocket complexity

---

## Environment Variables

### Backend (`notification_app_be/.env`)
```env
PORT=4000
NODE_ENV=development
JWT_SECRET=campus-notify-super-secret-jwt-key-2026
JWT_EXPIRES_IN=24h
LOG_APP_NAME=campus-notify
LOG_APP_SECRET=dev-secret
LOG_SERVER_URL=http://localhost:4000
CORS_ORIGIN=http://localhost:5173
```

### Frontend (`notification_app_fe/.env`)
```env
VITE_API_BASE_URL=http://localhost:4000
```

---

## Screenshots

> Start both servers and visit **http://localhost:5173**

| Page | URL |
|------|-----|
| All Notifications | `http://localhost:5173/` |
| Priority Inbox | `http://localhost:5173/priority` |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TypeScript, Material UI v5 |
| Backend | Node.js, Express 4, TypeScript |
| State | React Context API + useReducer |
| HTTP Client | Axios |
| Routing | React Router v6 |
| Algorithm | Binary Min-Heap (O(N log K)) |
| Logging | Custom `logging_middleware` package |
| Linting | ESLint + Prettier |
