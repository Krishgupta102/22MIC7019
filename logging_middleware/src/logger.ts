/**
 * logger.ts — Core logging engine for the campus notification platform.
 *
 * Provides the primary Log() function used throughout backend and frontend.
 * Features:
 * - Async, non-blocking log submission
 * - Automatic bearer token attachment via auth module
 * - Exponential backoff retry logic
 * - Error-safe: log failures never crash the calling application
 * - Optional console echo for development environments
 *
 * Usage:
 *   Log("backend", "info", "service", "Fetching notifications")
 *   Log("frontend", "error", "component", "Failed to load priority inbox")
 */

import axios, { AxiosError } from 'axios';
import { LogEntry, LogLevel, LogPackage, Stack } from './types';
import { loggerConfig } from './config';
import { getBearerToken } from './auth';

// ──────────────────────────────────────────────
// Async log queue (fire-and-forget buffer)
// Prevents blocking the main thread on log failures
// ──────────────────────────────────────────────

const pendingLogs: Promise<void>[] = [];

/**
 * Primary logging function — the single entry point for all log calls.
 *
 * @param stack   - The execution context: 'backend' or 'frontend'
 * @param level   - Severity level: 'debug' | 'info' | 'warn' | 'error' | 'fatal'
 * @param pkg     - The module/package emitting the log
 * @param message - Human-readable log message
 * @param metadata - Optional structured context (e.g., error details, IDs)
 */
export function Log(
  stack: Stack | string,
  level: LogLevel | string,
  pkg: LogPackage,
  message: string,
  metadata?: Record<string, unknown>
): void {
  const entry: LogEntry = {
    stack,
    level,
    package: pkg,
    message,
    timestamp: new Date().toISOString(),
    ...(metadata && { metadata }),
  };

  // Echo to console in development for DX (the only permissible console usage)
  if (loggerConfig.enableConsoleEcho) {
    echoToConsole(entry);
  }

  // Dispatch asynchronously — never await in the caller
  const logPromise = dispatchWithRetry(entry).catch(() => {
    // Silently absorb: logging must never crash the application
  });

  // Track pending logs to allow graceful drain on shutdown if needed
  pendingLogs.push(logPromise);
  logPromise.finally(() => {
    const idx = pendingLogs.indexOf(logPromise);
    if (idx !== -1) pendingLogs.splice(idx, 1);
  });
}

// ──────────────────────────────────────────────
// Drain all pending logs (useful for shutdown hooks)
// ──────────────────────────────────────────────

/**
 * Wait for all in-flight log requests to complete.
 * Call this in a process shutdown hook to avoid losing buffered logs.
 */
export async function drainLogs(): Promise<void> {
  await Promise.allSettled([...pendingLogs]);
}

// ──────────────────────────────────────────────
// Private: dispatch with exponential backoff retry
// ──────────────────────────────────────────────

async function dispatchWithRetry(entry: LogEntry): Promise<void> {
  const { maxRetries, retryDelayMs } = loggerConfig;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      await sendLog(entry);
      return; // Success — exit immediately
    } catch (error) {
      const isLastAttempt = attempt === maxRetries;
      if (isLastAttempt) return; // Silently give up after max retries

      const isRetriable = isRetriableError(error);
      if (!isRetriable) return; // Non-retriable errors (e.g., 400, 401) — stop immediately

      // Exponential backoff with jitter
      const delay = retryDelayMs * Math.pow(2, attempt) + Math.random() * 100;
      await sleep(delay);
    }
  }
}

// ──────────────────────────────────────────────
// Private: send a single log entry to the server
// ──────────────────────────────────────────────

async function sendLog(entry: LogEntry): Promise<void> {
  const token = await getBearerToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  await axios.post(
    `${loggerConfig.logServerUrl}/logs`,
    entry,
    {
      headers,
      timeout: 5000,
    }
  );
}

// ──────────────────────────────────────────────
// Private: determine if an error warrants a retry
// ──────────────────────────────────────────────

function isRetriableError(error: unknown): boolean {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;
    const status = axiosError.response?.status;

    // Network errors, timeouts, and 5xx server errors are retriable
    if (!status) return true; // Network/timeout error
    if (status >= 500) return true;

    // 4xx client errors are not retriable (bad payload, auth failure, etc.)
    return false;
  }

  // Unknown errors — retry once
  return true;
}

// ──────────────────────────────────────────────
// Private: development console echo
// ──────────────────────────────────────────────

const LEVEL_COLORS: Record<string, string> = {
  debug: '\x1b[36m',   // Cyan
  info: '\x1b[32m',    // Green
  warn: '\x1b[33m',    // Yellow
  error: '\x1b[31m',   // Red
  fatal: '\x1b[35m',   // Magenta
};
const RESET = '\x1b[0m';

function echoToConsole(entry: LogEntry): void {
  const color = LEVEL_COLORS[entry.level] || '';
  const prefix = `${color}[${entry.level.toUpperCase()}]${RESET}`;
  const tag = `[${entry.stack}:${entry.package}]`;
  // eslint-disable-next-line no-console
  console.log(`${prefix} ${entry.timestamp} ${tag} ${entry.message}`, entry.metadata || '');
}

// ──────────────────────────────────────────────
// Utility
// ──────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
