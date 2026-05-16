/**
 * index.ts — Barrel export for the logging_middleware package.
 *
 * Consumers import only from this file:
 *   import { Log, Stack, LogLevel, BackendPackage } from 'logging_middleware'
 */

export { Log, drainLogs } from './logger';
export { getBearerToken, setToken, clearToken } from './auth';
export { loggerConfig, initLoggerConfig, getLoggerConfig } from './config';
export {
  Stack,
  LogLevel,
  BackendPackage,
  FrontendPackage,
  SharedPackage,
} from './types';
export type {
  LogEntry,
  LogPackage,
  LoggerConfig,
  AuthCredentials,
  AuthResponse,
  RegisterResponse,
} from './types';
