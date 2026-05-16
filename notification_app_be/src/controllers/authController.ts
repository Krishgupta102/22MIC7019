/**
 * controllers/authController.ts — HTTP handlers for registration, auth, and log ingestion.
 *
 * NOTE: This controller intentionally does NOT call Log().
 * These are the logging infrastructure endpoints themselves — calling Log() here
 * would create an infinite recursive loop (Log → POST /logs → authController → Log...).
 * Internal output goes directly to process.stdout.
 */

import { Request, Response } from 'express';
import { authService } from '../services/authService';
import { ResponseBuilder } from '../utils/responseBuilder';
import { AuthBody, LogBody, RegisterBody } from '../types';

export class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    const { appName, appSecret } = req.body as RegisterBody;
    const result = await authService.registerApp(appName, appSecret);
    ResponseBuilder.success(res, result, 201);
  }

  async authenticate(req: Request, res: Response): Promise<void> {
    const { appName, appSecret } = req.body as AuthBody;
    const result = await authService.authenticate(appName, appSecret);
    ResponseBuilder.success(res, result);
  }

  async ingestLog(req: Request, res: Response): Promise<void> {
    const logBody = req.body as LogBody;
    authService.ingestLog(logBody as unknown as Record<string, unknown>);
    ResponseBuilder.success(res, { received: true });
  }
}

export const authController = new AuthController();
