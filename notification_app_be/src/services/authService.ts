/**
 * services/authService.ts — Authentication and registration business logic.
 *
 * NOTE: This service intentionally does NOT call Log().
 * It supports the logging infrastructure itself — any Log() call here would
 * trigger another auth cycle and create an infinite loop.
 */

import jwt from 'jsonwebtoken';
import { config } from '../config';
import { authRepository } from '../repositories/authRepository';
import { AuthTokenData, RegisterData } from '../types';

export class AuthService {
  async registerApp(appName: string, appSecret: string): Promise<RegisterData> {
    const registration = await authRepository.register(appName, appSecret);
    return {
      id: registration.id,
      appName: registration.appName,
      createdAt: registration.createdAt,
    };
  }

  async authenticate(appName: string, appSecret: string): Promise<AuthTokenData> {
    const registration = await authRepository.findByName(appName);

    if (!registration) {
      throw Object.assign(new Error('Invalid credentials'), {
        statusCode: 401,
        code: 'UNAUTHORIZED',
      });
    }

    if (registration.appSecret !== appSecret) {
      throw Object.assign(new Error('Invalid credentials'), {
        statusCode: 401,
        code: 'UNAUTHORIZED',
      });
    }

    const expiresInSeconds = 24 * 60 * 60;
    const token = jwt.sign({ appName, sub: registration.id }, config.jwt.secret, {
      expiresIn: expiresInSeconds,
    });

    const expiresAt = new Date(Date.now() + expiresInSeconds * 1000).toISOString();
    return { token, expiresAt };
  }

  /**
   * Persists an incoming log entry.
   * In production: forward to Datadog / Loki / CloudWatch.
   * Here: structured write to stdout (this IS the log sink — no Log() calls allowed).
   */
  ingestLog(logEntry: Record<string, unknown>): void {
    process.stdout.write(
      JSON.stringify({ ...logEntry, serverReceivedAt: new Date().toISOString() }) + '\n'
    );
  }
}

export const authService = new AuthService();
