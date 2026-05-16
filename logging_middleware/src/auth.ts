/**
 * auth.ts — Centralized token management for the logging middleware.
 *
 * Responsibilities:
 * - Register the application with the log server on first use
 * - Authenticate and obtain a bearer token
 * - Cache the token in memory and refresh when expired
 * - Expose the token for use by logger.ts
 *
 * This module uses the Singleton pattern to ensure a single token is shared
 * across all Log() calls within the same process/tab.
 */

import axios from 'axios';
import { AuthResponse, RegisterResponse } from './types';
import { loggerConfig } from './config';

// ──────────────────────────────────────────────
// Token Store (in-memory singleton)
// ──────────────────────────────────────────────

interface TokenStore {
  token: string | null;
  expiresAt: Date | null;
  isRegistered: boolean;
}

const tokenStore: TokenStore = {
  token: null,
  expiresAt: null,
  isRegistered: false,
};

// ──────────────────────────────────────────────
// Public: retrieve a valid bearer token
// ──────────────────────────────────────────────

/**
 * Returns a valid bearer token, refreshing or registering as needed.
 * All Log() calls route through this before sending to the log server.
 */
export async function getBearerToken(): Promise<string | null> {
  try {
    // If token is still valid, return immediately
    if (tokenStore.token && tokenStore.expiresAt && new Date() < tokenStore.expiresAt) {
      return tokenStore.token;
    }

    // Register if not done yet
    if (!tokenStore.isRegistered) {
      await registerApp();
    }

    // Authenticate and cache token
    await authenticate();

    return tokenStore.token;
  } catch {
    // Auth failures must not break the calling application — return null silently
    return null;
  }
}

// ──────────────────────────────────────────────
// Private: register the app with the log server
// ──────────────────────────────────────────────

async function registerApp(): Promise<void> {
  const response = await axios.post<RegisterResponse>(
    loggerConfig.registerUrl,
    {
      appName: loggerConfig.appName,
      appSecret: loggerConfig.appSecret,
    },
    { timeout: 5000 }
  );

  if (response.status === 200 || response.status === 201 || response.status === 409) {
    // 409 = already registered, which is fine
    tokenStore.isRegistered = true;
  }
}

// ──────────────────────────────────────────────
// Private: authenticate and store the token
// ──────────────────────────────────────────────

async function authenticate(): Promise<void> {
  const response = await axios.post<AuthResponse>(
    loggerConfig.authUrl,
    {
      appName: loggerConfig.appName,
      appSecret: loggerConfig.appSecret,
    },
    { timeout: 5000 }
  );

  const { token, expiresAt } = response.data;

  tokenStore.token = token;
  // Parse expiry — subtract 30s buffer to proactively refresh before actual expiry
  const expiryDate = new Date(expiresAt);
  expiryDate.setSeconds(expiryDate.getSeconds() - 30);
  tokenStore.expiresAt = expiryDate;
}

// ──────────────────────────────────────────────
// Public: manually set a token (for testing or SSR)
// ──────────────────────────────────────────────

export function setToken(token: string, ttlSeconds: number = 3600): void {
  tokenStore.token = token;
  tokenStore.isRegistered = true;
  const expiry = new Date();
  expiry.setSeconds(expiry.getSeconds() + ttlSeconds - 30);
  tokenStore.expiresAt = expiry;
}

// ──────────────────────────────────────────────
// Public: clear the token (e.g., on logout)
// ──────────────────────────────────────────────

export function clearToken(): void {
  tokenStore.token = null;
  tokenStore.expiresAt = null;
  tokenStore.isRegistered = false;
}
