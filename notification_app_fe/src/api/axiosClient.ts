/**
 * api/axiosClient.ts — Configured Axios instance for the notification API.
 *
 * Centralises base URL, timeout, and interceptors.
 * All API modules import from here — never create a raw axios instance elsewhere.
 */

import axios, { AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { Log, Stack, LogLevel, FrontendPackage } from 'logging_middleware';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

export const axiosClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request interceptor: add X-Request-ID ──
axiosClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  config.headers['X-Request-ID'] = crypto.randomUUID();

  Log(Stack.Frontend, LogLevel.Debug, FrontendPackage.API, `→ ${config.method?.toUpperCase()} ${config.url}`, {
    params: config.params,
  });

  return config;
});

// ── Response interceptor: log results ──
axiosClient.interceptors.response.use(
  (response: AxiosResponse) => {
    Log(Stack.Frontend, LogLevel.Debug, FrontendPackage.API, `← ${response.status} ${response.config.url}`, {
      status: response.status,
    });
    return response;
  },
  (error: AxiosError) => {
    Log(Stack.Frontend, LogLevel.Error, FrontendPackage.API, 'API request failed', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.message,
    });
    return Promise.reject(error);
  }
);
