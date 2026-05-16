/**
 * repositories/notificationRepository.ts — Data access layer for notifications.
 *
 * Abstracts all data storage operations behind an interface.
 * The in-memory implementation keeps the project runnable without PostgreSQL.
 * Swapping to a real DB only requires a new class implementing INotificationRepository.
 *
 * SOLID: Depends on the interface, not the concrete implementation (DIP).
 */

import { v4 as uuidv4 } from 'uuid';
import { GetNotificationsQuery, Notification, NotificationType, SortDirection } from '../types';
import { seedNotifications } from '../utils/seedData';

// ──────────────────────────────────────────────
// Repository Interface — the contract
// ──────────────────────────────────────────────

export interface INotificationRepository {
  findAll(studentId: number, query: GetNotificationsQuery): Promise<{ data: Notification[]; total: number }>;
  findAllUnpaginated(studentId: number): Promise<Notification[]>;
  findById(id: string): Promise<Notification | null>;
  markAsRead(id: string): Promise<Notification | null>;
  countUnread(studentId: number): Promise<number>;
  create(notification: Omit<Notification, 'id' | 'createdAt' | 'updatedAt'>): Promise<Notification>;
}

// ──────────────────────────────────────────────
// In-Memory Implementation
// ──────────────────────────────────────────────

export class InMemoryNotificationRepository implements INotificationRepository {
  private store: Map<string, Notification>;

  constructor() {
    this.store = new Map();
    // Pre-populate with seed data
    for (const notification of seedNotifications) {
      this.store.set(notification.id, notification);
    }
  }

  async findAll(
    studentId: number,
    query: GetNotificationsQuery
  ): Promise<{ data: Notification[]; total: number }> {
    const {
      page = 1,
      limit = 20,
      notification_type,
      is_read,
      sort = SortDirection.Desc,
    } = query;

    let results = Array.from(this.store.values()).filter(
      (n) => n.studentId === studentId
    );

    // Type filter
    if (notification_type) {
      results = results.filter((n) => n.type === notification_type);
    }

    // Read status filter
    if (is_read !== undefined) {
      results = results.filter((n) => n.isRead === is_read);
    }

    // Sort by createdAt
    results.sort((a, b) => {
      const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sort === SortDirection.Asc ? diff : -diff;
    });

    const total = results.length;
    const offset = (page - 1) * limit;
    const data = results.slice(offset, offset + limit);

    return { data, total };
  }

  async findAllUnpaginated(studentId: number): Promise<Notification[]> {
    return Array.from(this.store.values()).filter((n) => n.studentId === studentId);
  }

  async findById(id: string): Promise<Notification | null> {
    return this.store.get(id) ?? null;
  }

  async markAsRead(id: string): Promise<Notification | null> {
    const notification = this.store.get(id);
    if (!notification) return null;

    const updated: Notification = {
      ...notification,
      isRead: true,
      updatedAt: new Date().toISOString(),
    };

    this.store.set(id, updated);
    return updated;
  }

  async countUnread(studentId: number): Promise<number> {
    let count = 0;
    for (const n of this.store.values()) {
      if (n.studentId === studentId && !n.isRead) count++;
    }
    return count;
  }

  async create(
    notification: Omit<Notification, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Notification> {
    const now = new Date().toISOString();
    const newNotification: Notification = {
      ...notification,
      id: uuidv4(),
      createdAt: now,
      updatedAt: now,
    };
    this.store.set(newNotification.id, newNotification);
    return newNotification;
  }
}

// ──────────────────────────────────────────────
// Singleton instance — shared across all requests
// ──────────────────────────────────────────────

export const notificationRepository: INotificationRepository =
  new InMemoryNotificationRepository();
