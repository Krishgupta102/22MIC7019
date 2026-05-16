# Campus Notification Platform

> **Production-grade Full Stack Notification Platform** — Campus Hiring Engineering Evaluation

A scalable, cleanly architected notification system demonstrating senior engineering practices: reusable logging middleware, O(N log K) priority algorithms, SOLID design principles, and a responsive Material UI frontend.

---

# Features

* Production-grade layered backend architecture
* Reusable centralized logging middleware
* O(N log K) priority inbox algorithm
* Pagination and filtering support
* Responsive Material UI frontend
* Structured logging with metadata
* Typed API contracts using TypeScript
* Error-safe logging with retry mechanism
* Priority-based notification ranking
* Mobile-friendly UI
* Scalable repository-service architecture
* Centralized environment configuration
* Clean separation of concerns

---

# Project Structure

```txt
22MIC7019/
│
├── logging_middleware/          # Reusable logging package (shared by FE + BE)
│   └── src/
│       ├── types.ts             # Enums and shared types
│       ├── config.ts            # Env-driven logger configuration
│       ├── auth.ts              # Token store + auth flow
│       ├── logger.ts            # Core Log() implementation
│       └── index.ts             # Barrel export
│
├── notification_app_be/         # Express + TypeScript backend
│   └── src/
│       ├── algorithms/          # MinHeap + priority scoring
│       ├── config/              # Typed env configuration
│       ├── controllers/         # HTTP request handlers
│       ├── middleware/          # Error handling and request logging
│       ├── repositories/        # Data access layer
│       ├── routes/              # API route definitions
│       ├── services/            # Business logic layer
│       ├── types/               # Domain models and API contracts
│       ├── utils/               # Shared utilities
│       └── server.ts            # App bootstrap
│
├── notification_app_fe/         # React + Vite + Material UI frontend
│   └── src/
│       ├── api/                 # Axios client and endpoint functions
│       ├── components/
│       │   ├── common/          # LoadingState, ErrorState, EmptyState
│       │   ├── layout/          # Responsive app shell
│       │   └── notifications/   # Notification UI components
│       ├── context/             # Global state management
│       ├── hooks/               # Custom React hooks
│       ├── pages/               # Application pages
│       ├── routes/              # React Router configuration
│       ├── styles/              # Material UI theme
│       ├── types/               # Shared frontend interfaces
│       └── utils/               # Utility functions
│
├── notification_system_design.md
├── screenshots/
└── README.md
```

---

# Tech Stack

| Layer            | Technology                              |
| ---------------- | --------------------------------------- |
| Frontend         | React 18, Vite, TypeScript, Material UI |
| Backend          | Node.js, Express.js, TypeScript         |
| State Management | React Context API + useReducer          |
| Routing          | React Router v6                         |
| HTTP Client      | Axios                                   |
| Algorithm        | Binary Min Heap                         |
| Logging          | Custom logging middleware               |
| Linting          | ESLint + Prettier                       |

---

# Quick Start

## Prerequisites

* Node.js >= 18
* npm >= 9

---

# Backend Setup

```bash
cd notification_app_be
npm install
npm run dev
```

Backend runs on:

```txt
http://localhost:4000
```

---

# Frontend Setup

```bash
cd notification_app_fe
npm install
npm run dev
```

Frontend runs on:

```txt
http://localhost:3000
```

---

# Logging Middleware Setup

```bash
cd logging_middleware
npm install
```

The logging middleware is shared between frontend and backend.

---

# API Reference

| Method | Endpoint                      | Description                      |
| ------ | ----------------------------- | -------------------------------- |
| GET    | `/notifications`              | Paginated notification list      |
| GET    | `/notifications/priority`     | Top-N priority inbox             |
| PATCH  | `/notifications/:id/read`     | Mark notification as read        |
| GET    | `/notifications/unread-count` | Fetch unread notifications count |
| POST   | `/register`                   | Register app for logging         |
| POST   | `/auth`                       | Obtain bearer token              |
| POST   | `/logs`                       | Structured logging endpoint      |
| GET    | `/health`                     | Health check endpoint            |

---

# Query Parameters — GET /notifications

| Param             | Type     | Default | Description                 |
| ----------------- | -------- | ------- | --------------------------- |
| page              | integer  | 1       | Page number                 |
| limit             | integer  | 20      | Notifications per page      |
| notification_type | string   | —       | Filter by notification type |
| is_read           | boolean  | —       | Filter by read status       |
| sort              | asc/desc | desc    | Sort by creation date       |

---

# Query Parameters — GET /notifications/priority

| Param | Type    | Default | Description                 |
| ----- | ------- | ------- | --------------------------- |
| topN  | integer | 10      | Number of top notifications |

---

# Logging Middleware

## Purpose

A reusable centralized logging package used across frontend and backend applications.

The middleware replaces all `console.log` usage with structured logs.

---

# Usage Example

```typescript
import { Log } from 'logging_middleware'

// Backend
Log("backend", "info", "service", "Fetching notifications")

// Frontend
Log("frontend", "error", "component", "Failed to load notifications")
```

---

# Function Signature

```typescript
Log(stack, level, package, message, metadata?)
```

---

# Supported Values

## Stack

* backend
* frontend

---

## Levels

* debug
* info
* warn
* error
* fatal

---

## Backend Packages

* cache
* controller
* cron_job
* db
* domain
* handler
* repository
* route
* service

---

## Frontend Packages

* api
* component
* hook
* page
* state
* style

---

# Logging Features

* Automatic token handling
* Retry mechanism
* Structured JSON logging
* Async log dispatch
* Error-safe implementation
* Development console echo
* Metadata support

---

# Architecture

## Backend Architecture

```txt
Route → Controller → Service → Repository → Data Store
```

### Responsibilities

* Controllers handle HTTP requests
* Services contain business logic
* Repositories manage data access
* Middleware handles cross-cutting concerns

---

## Frontend Architecture

```txt
Pages → Context → API Layer → Axios Client
```

### Responsibilities

* Context manages global state
* Hooks isolate reusable logic
* API layer handles requests
* Components remain presentational

---

# Stage 6 — Priority Inbox Algorithm

## Problem

Efficiently retrieve the Top-K highest priority notifications without sorting the entire dataset.

---

# Solution

Implemented using a Binary Min Heap.

### Steps

1. Calculate notification score
2. Maintain heap of size K
3. Replace minimum element when higher score appears
4. Return heap results in descending order

---

# Priority Weights

| Type      | Weight |
| --------- | ------ |
| Placement | 10     |
| Result    | 6      |
| Event     | 3      |

---

# Complexity Analysis

| Metric           | Complexity |
| ---------------- | ---------- |
| Time Complexity  | O(N log K) |
| Space Complexity | O(K)       |

This is more efficient than sorting the full dataset using O(N log N).

---

# Scalability Notes

* Repository abstraction allows DB replacement without changing services
* Redis caching strategy described in system design document
* Queue-worker architecture discussed for bulk notifications
* Pagination minimizes memory usage
* SSE/WebSocket support considered for realtime updates

---

# Responsive Design

The frontend is fully responsive and optimized for:

* Desktop devices
* Tablets
* Mobile devices

Tested using Chrome DevTools device emulation.

---

# Verification & Testing

The following components were manually verified:

* Notifications API
* Priority Inbox API
* Pagination
* Filtering
* Structured logging
* Responsive UI
* Loading states
* Error handling
* Frontend-backend integration

Testing tools used:

* Postman
* Chrome DevTools
* Browser Network Inspector

---

# Environment Variables

## Backend (.env)

```env
PORT=4000
NODE_ENV=development

CORS_ORIGIN=http://localhost:3000

JWT_SECRET=campus-notify-super-secret-jwt-key-2026
JWT_EXPIRES_IN=24h

LOG_APP_NAME=campus-notify
LOG_APP_SECRET=dev-secret

EVALUATION_LOG_API=http://4.224.186.213/evaluation-service/logs
```

---

## Frontend (.env)

```env
VITE_API_BASE_URL=http://localhost:4000
```

---

# Application Screenshots

## Notifications API

![Notifications API](./screenshots/postman-notifications.png)

---

## Priority Notifications API

![Priority API](./screenshots/postman-priority.png)

---

## Structured Logging

![Logs](./screenshots/logs.png)

---

# Engineering Notes

This project was designed with strong emphasis on:

* maintainability
* scalability
* observability
* separation of concerns
* reusable abstractions
* clean architecture
* production-grade engineering practices

The implementation intentionally focuses on engineering quality, system design, and extensibility rather than only CRUD functionality.
