/**
 * middleware/validateRequest.ts — Input validation middleware.
 */

import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { Log, Stack, LogLevel, BackendPackage } from 'logging_middleware';
import { ResponseBuilder } from '../utils/responseBuilder';

const SKIP_PATHS = new Set(['/logs', '/auth', '/register']);

export function validateRequest(req: Request, res: Response, next: NextFunction): void {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    if (!SKIP_PATHS.has(req.path)) {
      Log(Stack.Backend, LogLevel.Warn, BackendPackage.Middleware, 'Request validation failed', {
        url: req.url,
        errors: errors.array(),
      });
    }

    ResponseBuilder.error(res, 400, 'VALIDATION_ERROR', 'Invalid request parameters', {
      fields: errors.array(),
    });
    return;
  }

  next();
}
