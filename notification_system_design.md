# Notification System Design

**Version:** 1.0.0  
**Author:** Engineering Team  
**Date:** 2026-05-16

---

## Table of Contents

1. [Stage 1 — REST API Design](#stage-1--rest-api-design)
2. [Stage 2 — Database Architecture](#stage-2--database-architecture)
3. [Stage 3 — Query Optimization](#stage-3--query-optimization)
4. [Stage 4 — Performance Optimization Strategy](#stage-4--performance-optimization-strategy)
5. [Stage 5 — Large-Scale Notification Architecture](#stage-5--large-scale-notification-architecture)

---

## Stage 1 — REST API Design

### Overview

The Notification API is a RESTful HTTP API that provides endpoints for managing and retrieving notifications. It supports pagination, filtering, read/unread state management, and real-time delivery via Server-Sent Events (SSE).

---

### Base URL

```
https://api.campus-notify.io/v1
```

---

### Authentication

All endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

---

### Standard Response Envelope

All API responses conform to this envelope:

```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "timestamp": "2026-05-16T10:00:00Z"
  },
  "error": null
}
```

**Error Response:**

```json
{
  "success": false,
  "data": null,
  "meta": null,
  "error": {
    "code": "NOT_FOUND",
    "message": "Notification not found",
    "details": {}
  }
}
```

---

### API Endpoints

#### 1. GET `/notifications`

Retrieve a paginated list of notifications for the authenticated user.

**Query Parameters:**

| Parameter           | Type    | Required | Default    | Description                                      |
|---------------------|---------|----------|------------|--------------------------------------------------|
| `page`              | integer | No       | `1`        | Page number (1-indexed)                          |
| `limit`             | integer | No       | `20`       | Items per page (max: 100)                        |
| `notification_type` | string  | No       | `all`      | Filter by type: `Event`, `Result`, `Placement`   |
| `is_read`           | boolean | No       | —          | Filter by read status                            |
| `sort`              | string  | No       | `desc`     | Sort direction: `asc`, `desc`                    |

**Request Example:**

```
GET /notifications?page=1&limit=20&notification_type=Placement&is_read=false
Authorization: Bearer eyJhbGc...
```

**Response Schema:**

```json
{
  "success": true,
  "data": [
    {
      "id": "notif_01HZ8X9P2K...",
      "studentId": 1042,
      "type": "Placement",
      "title": "Interview Scheduled: Google SWE",
      "body": "Your interview is scheduled for May 20th at 10:00 AM IST.",
      "isRead": false,
      "createdAt": "2026-05-16T08:30:00Z",
      "updatedAt": "2026-05-16T08:30:00Z",
      "metadata": {
        "companyName": "Google",
        "role": "Software Engineer",
        "interviewDate": "2026-05-20T10:00:00Z"
      }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 78,
    "totalPages": 4,
    "timestamp": "2026-05-16T10:00:00Z"
  },
  "error": null
}
```

---

#### 2. GET `/notifications/priority`

Retrieve the Top-N priority notifications using the O(N log K) min-heap algorithm.
Priority is determined by type weight (Placement > Result > Event) combined with recency scoring.

**Query Parameters:**

| Parameter | Type    | Required | Default | Description                     |
|-----------|---------|----------|---------|----------------------------------|
| `topN`    | integer | No       | `10`    | Number of top priority items (max: 50) |

**Request Example:**

```
GET /notifications/priority?topN=5
Authorization: Bearer eyJhbGc...
```

**Response Schema:**

```json
{
  "success": true,
  "data": {
    "topN": 5,
    "algorithm": "min-heap-priority-score",
    "complexity": "O(N log K)",
    "notifications": [
      {
        "id": "notif_01HZ8X9P2K...",
        "type": "Placement",
        "title": "Interview Scheduled: Google SWE",
        "isRead": false,
        "createdAt": "2026-05-16T08:30:00Z",
        "priorityScore": 9.87,
        "rank": 1
      }
    ]
  },
  "meta": { "timestamp": "2026-05-16T10:00:00Z" },
  "error": null
}
```

---

#### 3. PATCH `/notifications/:id/read`

Mark a specific notification as read.

**Path Parameters:**

| Parameter | Type   | Required | Description        |
|-----------|--------|----------|--------------------|
| `id`      | string | Yes      | Notification ID    |

**Request Example:**

```
PATCH /notifications/notif_01HZ8X9P2K.../read
Authorization: Bearer eyJhbGc...
```

**Request Body:** None required.

**Response Schema:**

```json
{
  "success": true,
  "data": {
    "id": "notif_01HZ8X9P2K...",
    "isRead": true,
    "updatedAt": "2026-05-16T10:05:00Z"
  },
  "meta": { "timestamp": "2026-05-16T10:05:00Z" },
  "error": null
}
```

---

#### 4. GET `/notifications/unread-count`

Retrieve the total count of unread notifications for the authenticated user.

**Request Example:**

```
GET /notifications/unread-count
Authorization: Bearer eyJhbGc...
```

**Response Schema:**

```json
{
  "success": true,
  "data": {
    "unreadCount": 23
  },
  "meta": { "timestamp": "2026-05-16T10:00:00Z" },
  "error": null
}
```

---

### Pagination Strategy

We use **cursor-based pagination** as the primary strategy for large datasets and **offset-based pagination** as a secondary option for UI-driven scenarios.

**Offset Pagination (Default):**
- Simple, supports jump-to-page UI
- Used for notification list views
- Params: `page`, `limit`

**Cursor Pagination (Advanced):**
- Consistent results under concurrent writes
- Efficient for infinite scroll and SSE feeds
- Params: `cursor` (encoded last seen `createdAt` + `id`), `limit`

```json
// Cursor response meta
{
  "meta": {
    "cursor": "eyJjcmVhdGVkQXQiOiIyMDI2LTA1LTE2VDA4OjMwOjAwWiIsImlkIjoibm90aWZfMDFIWjhYOVAySy4uLiJ9",
    "hasNextPage": true,
    "limit": 20
  }
}
```

---

### HTTP Headers

**Request Headers:**

| Header          | Value                        | Required |
|-----------------|------------------------------|----------|
| `Authorization` | `Bearer <token>`             | Yes      |
| `Content-Type`  | `application/json`           | Yes (POST/PATCH) |
| `X-Request-ID`  | UUID v4                      | Recommended |
| `X-Client-Version` | `1.0.0`                   | Recommended |

**Response Headers:**

| Header              | Description                              |
|---------------------|------------------------------------------|
| `X-Request-ID`      | Echoed from request for traceability     |
| `X-RateLimit-Limit` | Max requests per window                  |
| `X-RateLimit-Remaining` | Remaining requests in current window |
| `X-RateLimit-Reset` | Unix timestamp when window resets        |
| `Cache-Control`     | `no-store` for auth-sensitive endpoints  |

---

### Error Handling

| HTTP Status | Code                  | Scenario                                      |
|-------------|----------------------|-----------------------------------------------|
| `400`       | `VALIDATION_ERROR`   | Invalid query params or request body          |
| `401`       | `UNAUTHORIZED`       | Missing or invalid bearer token               |
| `403`       | `FORBIDDEN`          | Accessing another user's notifications        |
| `404`       | `NOT_FOUND`          | Notification ID does not exist                |
| `409`       | `ALREADY_READ`       | Notification already marked as read           |
| `429`       | `RATE_LIMITED`       | Exceeding request rate limit                  |
| `500`       | `INTERNAL_ERROR`     | Unhandled server error                        |
| `503`       | `SERVICE_UNAVAILABLE`| Downstream dependency failure                 |

---

### Real-Time Architecture — Server-Sent Events (SSE)

**Why SSE over WebSockets:**
- Notifications are server-to-client only (unidirectional) — no need for bidirectional WebSocket overhead.
- SSE works natively over HTTP/1.1, is firewall-friendly, and automatically reconnects.
- Simpler server infrastructure with no WebSocket upgrade handshake.

**SSE Endpoint:**

```
GET /notifications/stream
Authorization: Bearer <token>
Accept: text/event-stream
```

**Event Format:**

```
id: notif_01HZ8X9P2K...
event: new_notification
data: {"id":"notif_01HZ8X9P2K...","type":"Placement","title":"Interview Scheduled","isRead":false,"createdAt":"2026-05-16T10:10:00Z"}

id: ping
event: ping
data: {"timestamp":"2026-05-16T10:10:30Z"}
```

**Event Types:**

| Event               | Payload                  | Description                        |
|---------------------|--------------------------|------------------------------------|
| `new_notification`  | Notification object      | New notification delivered         |
| `notification_read` | `{ id, updatedAt }`      | Notification marked as read        |
| `unread_count`      | `{ count }`              | Updated unread count               |
| `ping`              | `{ timestamp }`          | Keepalive every 30s                |

**Reconnection Strategy:**
- Client sets `retry: 3000` (3 seconds)
- Last `id` is stored by the browser; sent via `Last-Event-ID` header on reconnect
- Server resumes from last delivered event ID

---

## Stage 2 — Database Architecture

### PostgreSQL Schema Design

#### Table: `users`

```sql
CREATE TABLE users (
    id          SERIAL PRIMARY KEY,
    student_id  INTEGER UNIQUE NOT NULL,
    email       VARCHAR(255) UNIQUE NOT NULL,
    name        VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role        VARCHAR(50) NOT NULL DEFAULT 'student',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_users_student_id ON users(student_id);
CREATE INDEX idx_users_email ON users(email);
```

#### Table: `notifications`

```sql
CREATE TABLE notifications (
    id              VARCHAR(36) PRIMARY KEY,         -- UUID
    student_id      INTEGER NOT NULL REFERENCES users(student_id),
    type            VARCHAR(20) NOT NULL CHECK (type IN ('Event', 'Result', 'Placement')),
    title           VARCHAR(500) NOT NULL,
    body            TEXT NOT NULL,
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    metadata        JSONB,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Core composite index (see Stage 3)
CREATE INDEX idx_notifications_student_unread_created
    ON notifications(student_id, is_read, created_at DESC);

-- Type filtering index
CREATE INDEX idx_notifications_student_type
    ON notifications(student_id, type);

-- Partial index for unread notifications only (high-performance)
CREATE INDEX idx_notifications_unread_partial
    ON notifications(student_id, created_at DESC)
    WHERE is_read = FALSE;
```

---

### Normalization

- **3NF Compliant:** No transitive dependencies. `metadata` is stored as JSONB to accommodate flexible per-type data (company name, interview date, result score, event location) without creating sparse nullable columns.
- **Type Constraint:** The `type` column uses a `CHECK` constraint enforcing the enum at the DB level.

---

### Indexing Strategy

| Index | Columns | Purpose |
|-------|---------|---------|
| `idx_notifications_student_unread_created` | `(student_id, is_read, created_at DESC)` | Core query: fetch unread notifications for a student |
| `idx_notifications_student_type` | `(student_id, type)` | Filter by notification type |
| `idx_notifications_unread_partial` | `(student_id, created_at DESC) WHERE is_read = FALSE` | Unread count queries — partial index skips read rows entirely |
| `idx_users_student_id` | `(student_id)` | Foreign key lookups |

---

### Scalability Considerations

1. **Read Replicas:** Route all `SELECT` queries to read replicas; writes go to primary.
2. **Connection Pooling:** Use PgBouncer in transaction mode to handle thousands of concurrent connections efficiently.
3. **JSONB Indexing:** Add GIN index on `metadata` if filtering by metadata fields becomes a frequent pattern.

---

### Partitioning Strategy

For a university with 50,000 students generating millions of notifications:

```sql
-- Range partitioning by creation month
CREATE TABLE notifications (
    ...
) PARTITION BY RANGE (created_at);

CREATE TABLE notifications_2026_05 PARTITION OF notifications
    FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');

CREATE TABLE notifications_2026_06 PARTITION OF notifications
    FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');
```

**Benefits:**
- Queries automatically scan only relevant partitions (partition pruning).
- Old partitions can be archived or detached without locking the main table.
- Vacuum and maintenance runs on smaller tables — faster.

---

## Stage 3 — Query Optimization

### The Problematic Query

```sql
SELECT * FROM notifications
WHERE studentId = 1042
AND isRead = false
ORDER BY createdAt ASC;
```

### Why This Query Is Slow

#### 1. Full Table Scan

Without an index on `studentId`, PostgreSQL must read **every row** in the `notifications` table to find records matching `studentId = 1042`. On a table with millions of rows, this means reading 100% of the data from disk — an `O(N)` operation where N is total rows.

The query planner will show: `Seq Scan on notifications (cost=0.00..50000.00 rows=45000 width=...)`.

#### 2. Filtering Overhead

Even with an index on `studentId` alone, PostgreSQL must then re-evaluate `isRead = false` for every matched row individually. With no index on the combined `(studentId, isRead)` predicate, the database fetches all rows for student 1042 and discards the `isRead = true` ones in memory.

#### 3. Sorting Overhead

After filtering, the result set must be sorted by `createdAt ASC`. Without a pre-sorted index on `createdAt`, PostgreSQL must:
- Load all matching rows into a memory buffer
- Perform a full in-memory sort (QuickSort: `O(M log M)` where M is matching rows)
- This can trigger expensive disk-based sort operations if the result exceeds `work_mem`

The query planner shows: `Sort (cost=... rows=... width=...) -> Seq Scan`.

---

### Optimized Index

```sql
CREATE INDEX idx_notifications
ON notifications(studentId, isRead, createdAt);
```

### Why This Composite Index Works

The index is a **B-Tree** on three columns in precisely the order needed by the query:

1. **`studentId`** — narrows the scan to one student's data. Without this, we'd scan the entire table.
2. **`isRead`** — within the student's data, immediately filters to only `false` entries. The index stores these separately from `isRead = true`.
3. **`createdAt`** — entries are pre-sorted in the index leaf nodes. PostgreSQL can return an **index scan** in sorted order without performing a separate `Sort` step.

This enables an **Index-Only Scan** — the engine may not even need to touch the heap (table data) if `SELECT *` is replaced with specific columns covered by the index.

---

### Computational Cost and Tradeoffs

| Aspect | Without Index | With Index |
|--------|--------------|------------|
| Scan type | Sequential Scan | Index Scan / Bitmap Index Scan |
| Rows examined | All rows in table | Only matching rows |
| Sort needed | Yes (in-memory or disk) | No (pre-sorted in index) |
| Time complexity | O(N + M log M) | O(log N + K) |
| Memory pressure | High (sort buffer) | Low |
| Write overhead | None | Small (B-Tree update on INSERT/UPDATE) |

**Write Penalty:** Every `INSERT` or `UPDATE` on `notifications` must also update this B-Tree index. For a high-write system (50,000 students receiving notifications in bulk), this is an acceptable tradeoff since reads vastly outnumber writes for the notification feed.

---

### Why Indexing Every Column Is Bad

```
❌ CREATE INDEX ON notifications(id);
❌ CREATE INDEX ON notifications(student_id);
❌ CREATE INDEX ON notifications(is_read);
❌ CREATE INDEX ON notifications(created_at);
❌ CREATE INDEX ON notifications(type);
... (one per column)
```

**Problems:**

1. **Storage Bloat:** Each index is a full B-Tree that can reach 10–30% of the table size. Ten indexes = potential 3x storage cost.
2. **Write Amplification:** Every `INSERT` must update every index. 10 indexes = 10 B-Tree updates per row insertion.
3. **Planner Confusion:** The PostgreSQL query planner may pick a suboptimal index if too many exist, leading to worse performance than a carefully chosen composite index.
4. **Vacuum Overhead:** PostgreSQL's background vacuum must maintain all indexes, increasing I/O load.
5. **Low-cardinality columns:** An index on `is_read` (only `true`/`false`) is nearly useless because 50% of rows match — a sequential scan is faster than a B-Tree lookup returning half the table.

**Rule of Thumb:** Index the minimum set of columns that satisfies your critical query patterns, in the correct order (equality predicates first, then range/sort columns last).

---

## Stage 4 — Performance Optimization Strategy

### 1. Redis Caching Layer

**Strategy: Cache-Aside Pattern**

```
Client → API Server → Cache Hit? → Return cached data
                    → Cache Miss → Query DB → Store in cache → Return
```

**Cache Keys:**

| Key Pattern | TTL | Data |
|-------------|-----|------|
| `notif:list:{studentId}:{page}:{type}` | 30s | Paginated notification list |
| `notif:unread:{studentId}` | 10s | Unread count |
| `notif:priority:{studentId}:{topN}` | 60s | Priority-ranked notifications |

**Cache Invalidation:**
- On `PATCH /notifications/:id/read` → invalidate `notif:list:*` and `notif:unread:{studentId}` keys
- On new notification insertion → invalidate all related keys for the student

---

### 2. Infinite Scrolling + Lazy Loading

- Frontend uses `IntersectionObserver` to detect when the user reaches the bottom of the list.
- Triggers a load of the next page in the background before the user actually hits the end (pre-fetching).
- Only render visible notifications — use virtualization for lists > 100 items.

---

### 3. Pagination

- Offset pagination for page-based UI navigation.
- Cursor pagination for infinite scroll to avoid the "page drift" problem with concurrent writes.
- `limit` capped at 100 to prevent database overload.

---

### 4. Server-Sent Events (SSE)

- Long-lived HTTP connections pushed from server when new notifications arrive.
- Server maintains an in-memory event emitter per connected student.
- On new notification insert, emit to the student's SSE channel.
- Reduces polling overhead from 100% (every client polling) to near-zero.

---

### 5. Request Deduplication

- On the frontend, if the user rapidly triggers the same API call (e.g., clicking "Mark Read" multiple times), use a request deduplication map keyed by `(endpoint + params)`.
- Ongoing requests are stored in a `Map<string, Promise>`. Duplicate calls return the same promise.
- Cache is cleared once the promise resolves or rejects.

---

### 6. API Optimization

- **Field selection:** Accept a `fields` query param to return only needed fields, reducing payload size.
- **Compression:** Enable `gzip` / `brotli` on the Express server via the `compression` middleware.
- **HTTP/2:** Multiplex concurrent API calls over a single TCP connection.
- **ETag / Conditional requests:** Return `ETag` headers; clients send `If-None-Match` to receive `304 Not Modified` for unchanged lists.

---

### 7. Frontend Caching

- Use an HTTP cache layer (SWR-style) in custom hooks: `useCachedQuery`.
- Store API responses in memory (React state) or `sessionStorage` for the session lifetime.
- Invalidate on user logout or on `notification_read` SSE event.

---

## Stage 5 — Large-Scale Notification Architecture

### Problem Statement

Sending notifications to **50,000 students** simultaneously via:
- **In-app notifications** (via SSE + database insert)
- **Email notifications** (via SMTP / email service)

Sequential processing would take `50,000 * avg_latency` — completely unacceptable.

---

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      TRIGGER SERVICE                        │
│   (Admin Dashboard / Cron Job / Event Webhook)              │
└───────────────────────┬─────────────────────────────────────┘
                        │ Publish batch job
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                   MESSAGE BROKER                            │
│                 (BullMQ / RabbitMQ)                         │
│                                                             │
│  ┌─────────────────┐      ┌──────────────────────────────┐  │
│  │  in-app queue   │      │      email queue             │  │
│  └────────┬────────┘      └──────────────┬───────────────┘  │
└───────────┼────────────────────────────────┼────────────────┘
            │                                │
            ▼                                ▼
┌───────────────────┐              ┌──────────────────────┐
│  IN-APP WORKERS   │              │    EMAIL WORKERS     │
│  (N concurrency)  │              │   (M concurrency)    │
│                   │              │                      │
│  1. Insert to DB  │              │  1. Render template  │
│  2. Emit via SSE  │              │  2. Send via SES/    │
│  3. Invalidate    │              │     SendGrid         │
│     Redis cache   │              │  3. Record delivery  │
└─────────┬─────────┘              └──────────┬───────────┘
          │ Failed jobs                        │ Failed jobs
          ▼                                    ▼
┌─────────────────┐              ┌─────────────────────────┐
│  DLQ (Dead      │              │  DLQ (Dead Letter       │
│  Letter Queue)  │              │  Queue) — Email         │
│  in-app         │              │                         │
└─────────────────┘              └─────────────────────────┘
```

---

### Batch Job Splitting

When an admin triggers "Send to 50,000 students":

1. **Trigger Service** fetches all student IDs in batches of 100.
2. For each batch, creates a job in the message broker queue.
3. Total jobs: `50,000 / 100 = 500 jobs`.
4. Each job contains a `batchId`, array of `studentIds`, and notification payload.

---

### Worker Architecture

```typescript
// Inspired by BullMQ Worker pattern
const inAppWorker = new Worker('in-app-notifications', async (job) => {
  const { batchId, studentIds, notification } = job.data;
  
  await Promise.allSettled(
    studentIds.map(id => notificationService.createForStudent(id, notification))
  );
  
  await cacheService.invalidateBatch(studentIds);
  await sseService.emitBatch(studentIds, notification);
}, { concurrency: 10 });
```

**Concurrency:** Run 10–50 parallel workers per queue. Each worker handles one batch (100 students). Total throughput: `10 workers * 100 students = 1,000 students/second`.

---

### Retry Strategy

```
Job Attempt 1 → Failure
  └─ Wait: exponential backoff → 2^1 * 1000ms = 2s
Job Attempt 2 → Failure
  └─ Wait: 2^2 * 1000ms = 4s
Job Attempt 3 → Failure
  └─ Wait: 2^3 * 1000ms = 8s
Job Attempt 4 → Move to Dead Letter Queue (DLQ)
```

**Max retries:** 3  
**Backoff:** Exponential with jitter to prevent thundering herd

---

### Idempotency Handling

Each notification job has a deterministic **idempotency key**:

```
idempotency_key = SHA256(batchId + studentId + notificationType + title)
```

Before inserting a notification into the DB:
1. Check if `idempotency_key` already exists in a `notification_idempotency` table.
2. If yes → skip insertion, return success (already delivered).
3. If no → insert and record the key.

This prevents duplicate notifications if a worker crashes mid-batch and retries.

---

### Dead Letter Queue (DLQ) Recovery

- Failed jobs land in the DLQ after max retries.
- An alert is triggered (Slack / PagerDuty).
- An admin can inspect and replay DLQ jobs after fixing the underlying issue.
- DLQ records are retained for 7 days.

---

### Scalability Numbers

| Metric | Value |
|--------|-------|
| Total students | 50,000 |
| Batch size | 100 |
| Total jobs | 500 |
| Workers (in-app) | 20 |
| Workers (email) | 10 |
| Throughput | ~2,000 students/sec (in-app) |
| Total delivery time | ~25 seconds for 50,000 students |
| Email throughput | Depends on email provider rate limits |

---

*End of Notification System Design Document*
