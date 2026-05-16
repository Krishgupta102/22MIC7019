/**
 * services/notificationService.ts — Business logic layer for notifications.
 *
 * Orchestrates repository calls, applies business rules, and invokes
 * the priority-scoring algorithm. Controllers delegate all logic here.
 *
 * Integrates the logging middleware for every significant operation.
 */

import { Log, Stack, LogLevel, BackendPackage } from 'logging_middleware';
import {
  GetNotificationsQuery,
  GetPriorityNotificationsQuery,
  Notification,
  PrioritizedNotification,
  PriorityNotificationsData,
  UnreadCountData,
  ReadNotificationData,
} from '../types';
import { INotificationRepository, notificationRepository } from '../repositories/notificationRepository';
import { getTopNPriorityNotifications } from '../algorithms/priorityScoring';
import { config } from '../config';

export class NotificationService {
  private readonly repository: INotificationRepository;

  constructor(repository: INotificationRepository) {
    this.repository = repository;
  }

  // ──────────────────────────────────────────────
  // Get paginated notifications
  // ──────────────────────────────────────────────

  async getNotifications(
    studentId: number,
    query: GetNotificationsQuery
  ): Promise<{ data: Notification[]; total: number; page: number; limit: number }> {
    Log(Stack.Backend, LogLevel.Info, BackendPackage.Service, 'Fetching notifications', {
      studentId,
      query,
    });

    const page = Math.max(1, query.page ?? config.pagination.defaultPage);
    const limit = Math.min(
      query.limit ?? config.pagination.defaultLimit,
      config.pagination.maxLimit
    );

    const normalizedQuery: GetNotificationsQuery = { ...query, page, limit };

    const { data, total } = await this.repository.findAll(studentId, normalizedQuery);

    Log(Stack.Backend, LogLevel.Info, BackendPackage.Service, 'Notifications fetched successfully', {
      studentId,
      count: data.length,
      total,
    });

    return { data, total, page, limit };
  }

  // ──────────────────────────────────────────────
  // Get Top-N priority notifications — O(N log K)
  // ──────────────────────────────────────────────

  async getPriorityNotifications(
    studentId: number,
    query: GetPriorityNotificationsQuery
  ): Promise<PriorityNotificationsData> {
    const topN = Math.min(
      Math.max(1, query.topN ?? config.priority.defaultTopN),
      config.priority.maxTopN
    );

    Log(Stack.Backend, LogLevel.Info, BackendPackage.Service, 'Computing priority notifications', {
      studentId,
      topN,
      algorithm: 'min-heap-priority-score',
    });

    const allNotifications = await this.repository.findAllUnpaginated(studentId);

    Log(Stack.Backend, LogLevel.Debug, BackendPackage.Service, 'Running O(N log K) min-heap algorithm', {
      n: allNotifications.length,
      k: topN,
    });

    const prioritized: PrioritizedNotification[] = getTopNPriorityNotifications(
      allNotifications,
      topN
    );

    Log(Stack.Backend, LogLevel.Info, BackendPackage.Service, 'Priority notifications computed', {
      studentId,
      returned: prioritized.length,
    });

    return {
      topN,
      algorithm: 'min-heap-priority-score',
      complexity: 'O(N log K)',
      notifications: prioritized,
    };
  }

  // ──────────────────────────────────────────────
  // Mark notification as read
  // ──────────────────────────────────────────────

  async markAsRead(
    notificationId: string,
    studentId: number
  ): Promise<ReadNotificationData> {
    Log(Stack.Backend, LogLevel.Info, BackendPackage.Service, 'Marking notification as read', {
      notificationId,
      studentId,
    });

    const existing = await this.repository.findById(notificationId);

    if (!existing) {
      Log(Stack.Backend, LogLevel.Warn, BackendPackage.Service, 'Notification not found', {
        notificationId,
      });
      throw Object.assign(new Error('Notification not found'), { statusCode: 404, code: 'NOT_FOUND' });
    }

    if (existing.studentId !== studentId) {
      Log(Stack.Backend, LogLevel.Warn, BackendPackage.Service, 'Forbidden: student mismatch', {
        notificationId,
        requestingStudentId: studentId,
        ownerStudentId: existing.studentId,
      });
      throw Object.assign(new Error('Access denied'), { statusCode: 403, code: 'FORBIDDEN' });
    }

    if (existing.isRead) {
      Log(Stack.Backend, LogLevel.Debug, BackendPackage.Service, 'Notification already marked read', {
        notificationId,
      });
      return { id: existing.id, isRead: true, updatedAt: existing.updatedAt };
    }

    const updated = await this.repository.markAsRead(notificationId);
    if (!updated) {
      throw Object.assign(new Error('Update failed'), { statusCode: 500, code: 'INTERNAL_ERROR' });
    }

    Log(Stack.Backend, LogLevel.Info, BackendPackage.Service, 'Notification marked as read successfully', {
      notificationId,
    });

    return { id: updated.id, isRead: updated.isRead, updatedAt: updated.updatedAt };
  }

  // ──────────────────────────────────────────────
  // Unread count
  // ──────────────────────────────────────────────

  async getUnreadCount(studentId: number): Promise<UnreadCountData> {
    Log(Stack.Backend, LogLevel.Info, BackendPackage.Service, 'Fetching unread count', {
      studentId,
    });

    const unreadCount = await this.repository.countUnread(studentId);

    Log(Stack.Backend, LogLevel.Debug, BackendPackage.Service, 'Unread count resolved', {
      studentId,
      unreadCount,
    });

    return { unreadCount };
  }
}

// Singleton instance
export const notificationService = new NotificationService(notificationRepository);
