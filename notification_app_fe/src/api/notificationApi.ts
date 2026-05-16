/**
 * api/notificationApi.ts — All notification API call functions.
 *
 * Pure functions that take parameters and return typed promise results.
 * No state management here — hooks and context consume these.
 */

import { Log, Stack, LogLevel, FrontendPackage } from 'logging_middleware';
import { axiosClient } from './axiosClient';
import {
  ApiResponse,
  Notification,
  NotificationFilters,
  PriorityFilters,
  PriorityNotificationsData,
  UnreadCountData,
} from '../types';

// ──────────────────────────────────────────────
// GET /notifications
// ──────────────────────────────────────────────

export async function fetchNotifications(
  filters: Partial<NotificationFilters>
): Promise<ApiResponse<Notification[]>> {
  Log(Stack.Frontend, LogLevel.Info, FrontendPackage.API, 'Fetching notifications', { filters });

  const params: Record<string, unknown> = {};
  if (filters.page) params.page = filters.page;
  if (filters.limit) params.limit = filters.limit;
  if (filters.notification_type && filters.notification_type !== 'all')
    params.notification_type = filters.notification_type;
  if (filters.is_read && filters.is_read !== 'all') params.is_read = filters.is_read;
  if (filters.sort) params.sort = filters.sort;

  const response = await axiosClient.get<ApiResponse<Notification[]>>('/notifications', { params });
  return response.data;
}

// ──────────────────────────────────────────────
// GET /notifications/priority
// ──────────────────────────────────────────────

export async function fetchPriorityNotifications(
  filters: PriorityFilters
): Promise<ApiResponse<PriorityNotificationsData>> {
  Log(Stack.Frontend, LogLevel.Info, FrontendPackage.API, 'Fetching priority notifications', {
    topN: filters.topN,
  });

  const response = await axiosClient.get<ApiResponse<PriorityNotificationsData>>(
    '/notifications/priority',
    { params: { topN: filters.topN } }
  );
  return response.data;
}

// ──────────────────────────────────────────────
// PATCH /notifications/:id/read
// ──────────────────────────────────────────────

export async function markNotificationRead(
  id: string
): Promise<ApiResponse<{ id: string; isRead: boolean; updatedAt: string }>> {
  Log(Stack.Frontend, LogLevel.Info, FrontendPackage.API, 'Marking notification as read', { id });

  const response = await axiosClient.patch<
    ApiResponse<{ id: string; isRead: boolean; updatedAt: string }>
  >(`/notifications/${id}/read`);
  return response.data;
}

// ──────────────────────────────────────────────
// GET /notifications/unread-count
// ──────────────────────────────────────────────

export async function fetchUnreadCount(): Promise<ApiResponse<UnreadCountData>> {
  Log(Stack.Frontend, LogLevel.Info, FrontendPackage.API, 'Fetching unread count');

  const response = await axiosClient.get<ApiResponse<UnreadCountData>>(
    '/notifications/unread-count'
  );
  return response.data;
}
