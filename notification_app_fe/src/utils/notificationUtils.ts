/**
 * utils/notificationUtils.ts — Shared formatting helpers for notification UI.
 */

import { NotificationType } from '../types';

export function getTypeColor(type: NotificationType): 'primary' | 'success' | 'warning' {
  switch (type) {
    case 'Placement': return 'primary';
    case 'Result': return 'success';
    case 'Event': return 'warning';
  }
}

export function getTypeLabel(type: NotificationType): string {
  return type;
}

export function formatRelativeTime(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
}

export function formatFullDate(isoString: string): string {
  return new Date(isoString).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
