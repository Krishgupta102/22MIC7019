/**
 * repositories/authRepository.ts — Data access layer for app registrations.
 *
 * Stores registered app credentials for the logging authentication flow.
 * In-memory implementation — replace with PostgreSQL for production.
 */

import { v4 as uuidv4 } from 'uuid';

export interface AppRegistration {
  id: string;
  appName: string;
  appSecret: string;
  createdAt: string;
}

export interface IAuthRepository {
  register(appName: string, appSecret: string): Promise<AppRegistration>;
  findByName(appName: string): Promise<AppRegistration | null>;
}

class InMemoryAuthRepository implements IAuthRepository {
  private readonly store = new Map<string, AppRegistration>();

  async register(appName: string, appSecret: string): Promise<AppRegistration> {
    const existing = await this.findByName(appName);
    if (existing) return existing; // Idempotent — return existing if already registered

    const registration: AppRegistration = {
      id: uuidv4(),
      appName,
      appSecret,
      createdAt: new Date().toISOString(),
    };
    this.store.set(appName, registration);
    return registration;
  }

  async findByName(appName: string): Promise<AppRegistration | null> {
    return this.store.get(appName) ?? null;
  }
}

export const authRepository: IAuthRepository = new InMemoryAuthRepository();
