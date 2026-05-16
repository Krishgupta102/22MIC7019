/**
 * utils/asyncHandler.ts — Wraps async Express route handlers.
 *
 * Eliminates try/catch boilerplate in every controller by forwarding
 * any rejected promise to Express's next(error) error middleware.
 */

import { Request, Response, NextFunction, RequestHandler } from 'express';

type AsyncRequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<void | Response>;

/**
 * Wraps an async controller function and forwards errors to Express.
 * Usage: router.get('/path', asyncHandler(myController))
 */
export function asyncHandler(fn: AsyncRequestHandler): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
