/**
 * types/index.ts — All shared TypeScript type definitions for the backend.
 *
 * Single source of truth for domain models, API contracts, and utility types.
 */

// ──────────────────────────────────────────────
// Domain Enums
// ──────────────────────────────────────────────

export enum NotificationType {
  Event = 'Event',
  Result = 'Result',
  Placement = 'Placement',
}

export enum SortDirection {
  Asc = 'asc',
  Desc = 'desc',
}

// ──────────────────────────────────────────────
// Domain Models
// ──────────────────────────────────────────────

export interface Notification {
  id: string;
  studentId: number;
  type: NotificationType;
  title: string;
  body: string;
  isRead: boolean;
  metadata?: Record<string, unknown>;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface PrioritizedNotification extends Notification {
  priorityScore: number;
  rank: number;
}

export interface User {
  id: number;
  studentId: number;
  email: string;
  name: string;
  passwordHash: string;
  role: 'student' | 'admin';
  createdAt: string;
  updatedAt: string;
}

// ──────────────────────────────────────────────
// API Request Contracts
// ──────────────────────────────────────────────

export interface GetNotificationsQuery {
  page?: number;
  limit?: number;
  notification_type?: NotificationType;
  is_read?: boolean;
  sort?: SortDirection;
}

export interface GetPriorityNotificationsQuery {
  topN?: number;
}

export interface RegisterBody {
  appName: string;
  appSecret: string;
}

export interface AuthBody {
  appName: string;
  appSecret: string;
}

export interface LogBody {
  stack: string;
  level: string;
  package: string;
  message: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

// ──────────────────────────────────────────────
// API Response Contracts
// ──────────────────────────────────────────────

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  timestamp: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  meta: PaginationMeta | { timestamp: string } | null;
  error: ApiError | null;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface UnreadCountData {
  unreadCount: number;
}

export interface ReadNotificationData {
  id: string;
  isRead: boolean;
  updatedAt: string;
}

export interface PriorityNotificationsData {
  topN: number;
  algorithm: string;
  complexity: string;
  notifications: PrioritizedNotification[];
}

export interface AuthTokenData {
  token: string;
  expiresAt: string;
}

export interface RegisterData {
  id: string;
  appName: string;
  createdAt: string;
}

// ──────────────────────────────────────────────
// Express Request Extensions
// ──────────────────────────────────────────────

export interface AuthenticatedRequest extends Express.Request {
  studentId?: number;
  appName?: string;
}
