/**
 * server.ts — Express application bootstrap.
 *
 * Responsibilities:
 * - Compose all middleware (security, CORS, parsing, logging, routes)
 * - Mount route groups
 * - Register the global error handler
 * - Start the HTTP server
 *
 * Follows the application factory pattern — createApp() is exported
 * separately to allow integration testing without starting the server.
 */

import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { Log, Stack, LogLevel, BackendPackage, SharedPackage } from 'logging_middleware';

import { config } from './config';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler } from './middleware/errorHandler';
import notificationRoutes from './routes/notificationRoutes';
import authRoutes from './routes/authRoutes';

// ──────────────────────────────────────────────
// Application Factory
// ──────────────────────────────────────────────

export function createApp(): Application {
  const app = express();

  // ── Security middleware ──
  app.use(helmet());

  // ── CORS ──
  app.use(
    cors({
      origin: config.cors.origin,
      methods: ['GET', 'PATCH', 'POST'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
    })
  );

  // ── Compression ──
  app.use(compression());

  // ── Body parsing ──
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  // ── Structured request/response logging ──
  app.use(requestLogger);

  // ── Health check (unauthenticated) ──
  app.get('/health', (_req: Request, res: Response) => {
    Log(Stack.Backend, LogLevel.Debug, BackendPackage.Route, 'Health check called');
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    });
  });

  // ── Route groups ──
  app.use('/notifications', notificationRoutes);
  app.use('/', authRoutes);       // /register, /auth, /logs

  // ── 404 handler ──
  app.use((req: Request, res: Response) => {
    Log(Stack.Backend, LogLevel.Warn, BackendPackage.Route, 'Route not found', {
      method: req.method,
      url: req.url,
    });
    res.status(404).json({
      success: false,
      data: null,
      meta: null,
      error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.url} not found` },
    });
  });

  // ── Global error handler (MUST be last) ──
  app.use(errorHandler);

  return app;
}

// ──────────────────────────────────────────────
// Server Bootstrap
// ──────────────────────────────────────────────

const app = createApp();

const server = app.listen(config.port, () => {
  Log(Stack.Backend, LogLevel.Info, SharedPackage.Config, `Server started`, {
    port: config.port,
    env: config.nodeEnv,
    corsOrigin: config.cors.origin,
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  Log(Stack.Backend, LogLevel.Info, SharedPackage.Config, 'SIGTERM received — shutting down gracefully');
  server.close(() => {
    Log(Stack.Backend, LogLevel.Info, SharedPackage.Config, 'HTTP server closed');
    process.exit(0);
  });
});

export default app;
