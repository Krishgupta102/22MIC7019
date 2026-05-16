/**
 * config.ts — Environment-driven configuration for the logging middleware.
 *
 * Works in both Node.js (backend, ts-node) and browser (Vite frontend).
 *
 * For Node: reads from process.env
 * For Browser: call initLoggerConfig({ ... }) once at app startup with
 *              values from import.meta.env (Vite-injected at build time).
 */

import { LoggerConfig } from './types';

// ──────────────────────────────────────────────
// Internal mutable config store
// ──────────────────────────────────────────────

let _config: LoggerConfig | null = null;

// ──────────────────────────────────────────────
// Helpers — safe for Node AND browser
// ──────────────────────────────────────────────

function getProcessEnv(key: string): string | undefined {
  // Only access process.env in Node (not browser)
  if (typeof process !== 'undefined' && typeof process.env === 'object') {
    return process.env[key];
  }
  return undefined;
}

function isDevNode(): boolean {
  return getProcessEnv('NODE_ENV') === 'development';
}

// ──────────────────────────────────────────────
// Node.js default config (loaded once on import)
// ──────────────────────────────────────────────

function buildNodeConfig(): LoggerConfig {
  const logServerUrl = getProcessEnv('LOG_SERVER_URL') ?? 'http://localhost:4000';
  return {
    logServerUrl,
    registerUrl: `${logServerUrl}/register`,
    authUrl: `${logServerUrl}/auth`,
    appName: getProcessEnv('LOG_APP_NAME') ?? 'campus-notify',
    appSecret: getProcessEnv('LOG_APP_SECRET') ?? 'dev-secret',
    maxRetries: parseInt(getProcessEnv('LOG_MAX_RETRIES') ?? '3', 10),
    retryDelayMs: parseInt(getProcessEnv('LOG_RETRY_DELAY_MS') ?? '500', 10),
    enableConsoleEcho: isDevNode(),
  };
}

// ──────────────────────────────────────────────
// Public API
// ──────────────────────────────────────────────

/**
 * Called once at frontend app startup (in main.tsx / App.tsx) to inject
 * Vite environment variables into the logger config.
 *
 * Example in main.tsx:
 *   import { initLoggerConfig } from 'logging_middleware';
 *   initLoggerConfig({
 *     logServerUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000',
 *     enableConsoleEcho: import.meta.env.DEV,
 *   });
 */
export function initLoggerConfig(overrides: Partial<LoggerConfig>): void {
  const base = _config ?? buildNodeConfig();
  const logServerUrl = overrides.logServerUrl ?? base.logServerUrl;
  _config = {
    ...base,
    ...overrides,
    logServerUrl,
    registerUrl: overrides.registerUrl ?? `${logServerUrl}/register`,
    authUrl: overrides.authUrl ?? `${logServerUrl}/auth`,
  };
}

/**
 * Lazily returns the active config.
 * On the backend it auto-builds from process.env.
 * On the frontend it uses whatever was set via initLoggerConfig().
 */
export function getLoggerConfig(): LoggerConfig {
  if (!_config) {
    _config = buildNodeConfig();
  }
  return _config;
}

/**
 * Backward-compatible named export used by logger.ts and auth.ts.
 * Returns a Proxy so mutations via initLoggerConfig() are reflected immediately.
 */
export const loggerConfig: LoggerConfig = new Proxy({} as LoggerConfig, {
  get(_target, prop: string) {
    return getLoggerConfig()[prop as keyof LoggerConfig];
  },
});
