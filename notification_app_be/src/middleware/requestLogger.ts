/**
 * middleware/requestLogger.ts — HTTP request/response logging middleware.
 *
 * Skips /logs, /auth, and /register to prevent recursive log loops.
 */

import { Request, Response, NextFunction } from 'express';
import { Log, Stack, LogLevel, BackendPackage } from 'logging_middleware';

/** Routes used by the logging infrastructure — must never trigger Log() */
const SKIP_PATHS = new Set(['/logs', '/auth', '/register']);

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  if (SKIP_PATHS.has(req.path)) {
    next();
    return;
  }

  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const level =
      res.statusCode >= 500
        ? LogLevel.Error
        : res.statusCode >= 400
        ? LogLevel.Warn
        : LogLevel.Info;

    Log(Stack.Backend, level, BackendPackage.Middleware, `${req.method} ${req.url} → ${res.statusCode}`, {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      durationMs: duration,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  });

  next();
}
