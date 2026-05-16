/**
 * types.ts — Core type definitions and enums for the logging middleware.
 *
 * Defines the full contract for the Log() function, including:
 * - Stack (backend | frontend)
 * - Log levels (debug, info, warn, error, fatal)
 * - Package namespaces (separated by context)
 * - The structured LogEntry payload sent to the logging server
 */

// ──────────────────────────────────────────────
// Stack
// ──────────────────────────────────────────────

export enum Stack {
  Backend = 'backend',
  Frontend = 'frontend',
}

// ──────────────────────────────────────────────
// Log Levels
// ──────────────────────────────────────────────

export enum LogLevel {
  Debug = 'debug',
  Info = 'info',
  Warn = 'warn',
  Error = 'error',
  Fatal = 'fatal',
}

// ──────────────────────────────────────────────
// Backend Package Namespaces
// ──────────────────────────────────────────────

export enum BackendPackage {
  Cache = 'cache',
  Controller = 'controller',
  CronJob = 'cron_job',
  DB = 'db',
  Domain = 'domain',
  Handler = 'handler',
  Middleware = 'middleware',
  Repository = 'repository',
  Route = 'route',
  Service = 'service',
}

// ──────────────────────────────────────────────
// Frontend Package Namespaces
// ──────────────────────────────────────────────

export enum FrontendPackage {
  API = 'api',
  Component = 'component',
  Hook = 'hook',
  Page = 'page',
  State = 'state',
  Style = 'style',
}

// ──────────────────────────────────────────────
// Shared Package Namespaces
// ──────────────────────────────────────────────

export enum SharedPackage {
  Auth = 'auth',
  Config = 'config',
  Middleware = 'middleware',
  Utils = 'utils',
}

// ──────────────────────────────────────────────
// Union type for all valid packages
// ──────────────────────────────────────────────

export type LogPackage = BackendPackage | FrontendPackage | SharedPackage | string;

// ──────────────────────────────────────────────
// Structured Log Entry — payload sent to POST /logs
// ──────────────────────────────────────────────

export interface LogEntry {
  stack: Stack | string;
  level: LogLevel | string;
  package: LogPackage;
  message: string;
  timestamp: string; // ISO 8601
  metadata?: Record<string, unknown>;
}

// ──────────────────────────────────────────────
// Configuration shape
// ──────────────────────────────────────────────

export interface LoggerConfig {
  logServerUrl: string;
  registerUrl: string;
  authUrl: string;
  appName: string;
  appSecret: string;
  maxRetries: number;
  retryDelayMs: number;
  enableConsoleEcho: boolean; // For development environments only
}

// ──────────────────────────────────────────────
// Auth credentials
// ──────────────────────────────────────────────

export interface AuthCredentials {
  appName: string;
  appSecret: string;
}

export interface AuthResponse {
  token: string;
  expiresAt: string;
}

export interface RegisterResponse {
  id: string;
  appName: string;
  createdAt: string;
}
