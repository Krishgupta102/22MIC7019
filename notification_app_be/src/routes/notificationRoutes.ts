/**
 * routes/notificationRoutes.ts — Route definitions for notification endpoints.
 *
 * Applies express-validator rules before each controller method.
 * Uses asyncHandler to forward promise rejections to the error middleware.
 */

import { Router } from 'express';
import { query, param } from 'express-validator';
import { notificationController } from '../controllers/notificationController';
import { validateRequest } from '../middleware/validateRequest';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// GET /notifications
router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be 1–100'),
    query('notification_type')
      .optional()
      .isIn(['Event', 'Result', 'Placement'])
      .withMessage('notification_type must be Event, Result, or Placement'),
    query('is_read').optional().isBoolean().withMessage('is_read must be boolean'),
    query('sort').optional().isIn(['asc', 'desc']).withMessage('sort must be asc or desc'),
  ],
  validateRequest,
  asyncHandler(notificationController.getNotifications.bind(notificationController))
);

// GET /notifications/unread-count  (must be before /:id routes)
router.get(
  '/unread-count',
  asyncHandler(notificationController.getUnreadCount.bind(notificationController))
);

// GET /notifications/priority
router.get(
  '/priority',
  [
    query('topN').optional().isInt({ min: 1, max: 50 }).withMessage('topN must be 1–50'),
  ],
  validateRequest,
  asyncHandler(notificationController.getPriorityNotifications.bind(notificationController))
);

// PATCH /notifications/:id/read
router.patch(
  '/:id/read',
  [
    param('id').isUUID().withMessage('id must be a valid UUID'),
  ],
  validateRequest,
  asyncHandler(notificationController.markAsRead.bind(notificationController))
);

export default router;
