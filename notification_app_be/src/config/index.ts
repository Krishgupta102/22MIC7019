/**
 * config/index.ts — Centralised environment configuration.
 *
 * All environment-variable access is funnelled through this module.
 * The rest of the codebase imports typed values — never raw process.env.
 */

import dotenv from 'dotenv';
import path from 'path';

// Load .env file from the project root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function requireEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;

  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}

export const config = {
  port: parseInt(process.env.PORT ?? '4000', 10),

  nodeEnv: process.env.NODE_ENV ?? 'development',

  isDev:
    (process.env.NODE_ENV ?? 'development') === 'development',

  jwt: {
    secret: requireEnv(
      'JWT_SECRET',
      'campus-notify-super-secret-jwt-key-2026'
    ),

    expiresIn: process.env.JWT_EXPIRES_IN ?? '24h',
  },

  cors: {
    origin:
      process.env.CORS_ORIGIN ??
      'http://localhost:3000',
  },

  logging: {
    appName:
      process.env.LOG_APP_NAME ?? 'campus-notify',

    appSecret:
      process.env.LOG_APP_SECRET ?? 'dev-secret',

    serverUrl:
      process.env.LOG_SERVER_URL ??
      'http://localhost:4000',
  },

  pagination: {
    defaultLimit: 20,
    maxLimit: 100,
    defaultPage: 1,
  },

  priority: {
    defaultTopN: 10,
    maxTopN: 50,
  },
} as const;