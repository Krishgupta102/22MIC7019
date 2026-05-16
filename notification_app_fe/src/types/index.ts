/**
 * types/index.ts — Shared TypeScript type definitions for the frontend.
 */

// ──────────────────────────────────────────────
// Domain
// ──────────────────────────────────────────────

export type NotificationType = 'Event' | 'Result' | 'Placement';

export interface Notification {
  id: string;
  studentId: number;
  type: NotificationType;
  title: string;
  body: string;
  isRead: boolean;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface PrioritizedNotification extends Notification {
  priorityScore: number;
  rank: number;
}

// ──────────────────────────────────────────────
// API Contracts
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

export interface PriorityNotificationsData {
  topN: number;
  algorithm: string;
  complexity: string;
  notifications: PrioritizedNotification[];
}

// ──────────────────────────────────────────────
// Query Params
// ──────────────────────────────────────────────

export interface NotificationFilters {
  page: number;
  limit: number;
  notification_type: NotificationType | 'all';
  is_read: 'all' | 'true' | 'false';
  sort: 'asc' | 'desc';
}

export interface PriorityFilters {
  topN: number;
}
