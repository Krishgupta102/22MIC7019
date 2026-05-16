/**
 * routes/authRoutes.ts — Routes for the logging middleware authentication system.
 *
 * POST /register → register an application
 * POST /auth     → obtain a bearer token
 * POST /logs     → ingest a structured log entry
 */

import { Router } from 'express';
import { body } from 'express-validator';
import { authController } from '../controllers/authController';
import { validateRequest } from '../middleware/validateRequest';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// POST /register
router.post(
  '/register',
  [
    body('appName').isString().notEmpty().withMessage('appName is required'),
    body('appSecret').isString().notEmpty().withMessage('appSecret is required'),
  ],
  validateRequest,
  asyncHandler(authController.register.bind(authController))
);

// POST /auth
router.post(
  '/auth',
  [
    body('appName').isString().notEmpty().withMessage('appName is required'),
    body('appSecret').isString().notEmpty().withMessage('appSecret is required'),
  ],
  validateRequest,
  asyncHandler(authController.authenticate.bind(authController))
);

// POST /logs
router.post(
  '/logs',
  [
    body('stack').isString().notEmpty().withMessage('stack is required'),
    body('level').isString().notEmpty().withMessage('level is required'),
    body('package').isString().notEmpty().withMessage('package is required'),
    body('message').isString().notEmpty().withMessage('message is required'),
    body('timestamp').isISO8601().withMessage('timestamp must be ISO 8601'),
  ],
  validateRequest,
  asyncHandler(authController.ingestLog.bind(authController))
);

export default router;
