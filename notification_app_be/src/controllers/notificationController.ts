/**
 * controllers/notificationController.ts — HTTP request handlers for notifications.
 *
 * Thin layer: parses and validates request input, delegates to service,
 * and formats the response. Contains zero business logic.
 */

import { Request, Response } from 'express';
import { Log, Stack, LogLevel, BackendPackage } from 'logging_middleware';
import { notificationService } from '../services/notificationService';
import { ResponseBuilder } from '../utils/responseBuilder';
import { GetNotificationsQuery, GetPriorityNotificationsQuery, NotificationType, SortDirection } from '../types';

// Default student ID for this single-user demo (in production, read from JWT)
const DEMO_STUDENT_ID = 1042;

export class NotificationController {
  // ──────────────────────────────────────────────
  // GET /notifications
  // ──────────────────────────────────────────────

  async getNotifications(req: Request, res: Response): Promise<void> {
    Log(Stack.Backend, LogLevel.Info, BackendPackage.Controller, 'GET /notifications', {
      query: req.query,
      ip: req.ip,
    });

    const query: GetNotificationsQuery = {
      page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
      notification_type: req.query.notification_type as NotificationType | undefined,
      is_read:
        req.query.is_read !== undefined
          ? req.query.is_read === 'true'
          : undefined,
      sort: req.query.sort as SortDirection | undefined,
    };

    const { data, total, page, limit } = await notificationService.getNotifications(
      DEMO_STUDENT_ID,
      query
    );

    ResponseBuilder.success(res, data, 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  }

  // ──────────────────────────────────────────────
  // GET /notifications/priority
  // ──────────────────────────────────────────────

  async getPriorityNotifications(req: Request, res: Response): Promise<void> {
    Log(Stack.Backend, LogLevel.Info, BackendPackage.Controller, 'GET /notifications/priority', {
      query: req.query,
    });

    const query: GetPriorityNotificationsQuery = {
      topN: req.query.topN ? parseInt(req.query.topN as string, 10) : undefined,
    };

    const result = await notificationService.getPriorityNotifications(
      DEMO_STUDENT_ID,
      query
    );

    ResponseBuilder.success(res, result);
  }

  // ──────────────────────────────────────────────
  // GET /notifications/unread-count
  // ──────────────────────────────────────────────

  async getUnreadCount(req: Request, res: Response): Promise<void> {
    Log(Stack.Backend, LogLevel.Info, BackendPackage.Controller, 'GET /notifications/unread-count', {
      ip: req.ip,
    });

    const result = await notificationService.getUnreadCount(DEMO_STUDENT_ID);
    ResponseBuilder.success(res, result);
  }

  // ──────────────────────────────────────────────
  // PATCH /notifications/:id/read
  // ──────────────────────────────────────────────

  async markAsRead(req: Request, res: Response): Promise<void> {
    const { id } = req.params;

    Log(Stack.Backend, LogLevel.Info, BackendPackage.Controller, 'PATCH /notifications/:id/read', {
      notificationId: id,
    });

    const result = await notificationService.markAsRead(id, DEMO_STUDENT_ID);
    ResponseBuilder.success(res, result);
  }
}

export const notificationController = new NotificationController();
