/**
 * utils/responseBuilder.ts — Typed API response factory.
 *
 * Centralises the construction of all API response envelopes.
 * Ensures every endpoint returns a consistent JSON shape.
 */

import { Response } from 'express';
import { ApiError, ApiResponse, PaginationMeta } from '../types';

export class ResponseBuilder {
  /**
   * Send a successful response with optional pagination metadata.
   */
  static success<T>(
    res: Response,
    data: T,
    statusCode = 200,
    paginationMeta?: Omit<PaginationMeta, 'timestamp'>
  ): void {
    const meta = paginationMeta
      ? { ...paginationMeta, timestamp: new Date().toISOString() }
      : { timestamp: new Date().toISOString() };

    const body: ApiResponse<T> = {
      success: true,
      data,
      meta,
      error: null,
    };

    res.status(statusCode).json(body);
  }

  /**
   * Send a structured error response.
   */
  static error(res: Response, statusCode: number, code: string, message: string, details?: Record<string, unknown>): void {
    const apiError: ApiError = { code, message, ...(details && { details }) };

    const body: ApiResponse<null> = {
      success: false,
      data: null,
      meta: null,
      error: apiError,
    };

    res.status(statusCode).json(body);
  }
}
