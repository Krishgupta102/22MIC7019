/**
 * middleware/errorHandler.ts — Centralised Express error handling middleware.
 */

import { Request, Response, NextFunction } from 'express';
import { Log, Stack, LogLevel, BackendPackage } from 'logging_middleware';
import { ResponseBuilder } from '../utils/responseBuilder';

interface AppError extends Error {
  statusCode?: number;
  code?: string;
  details?: Record<string, unknown>;
}

export function errorHandler(
  err: AppError,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  const statusCode = err.statusCode ?? 500;
  const code = err.code ?? 'INTERNAL_ERROR';
  const message = err.message ?? 'An unexpected error occurred';

  Log(
    Stack.Backend,
    statusCode >= 500 ? LogLevel.Error : LogLevel.Warn,
    BackendPackage.Middleware,
    `Error: ${message}`,
    { code, statusCode, method: req.method, url: req.url }
  );

  ResponseBuilder.error(res, statusCode, code, message, err.details);
}
