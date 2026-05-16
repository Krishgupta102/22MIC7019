/**
 * algorithms/priorityScoring.ts — Priority scoring system for notifications.
 *
 * Combines type-based priority weights with recency scoring to produce
 * a single floating-point score per notification.
 *
 * Priority order (per spec): Placement > Result > Event
 *
 * Score formula:
 *   score = TYPE_WEIGHT + RECENCY_WEIGHT * recencyFactor
 *
 * Recency factor decays exponentially:
 *   recencyFactor = e^(-age_in_hours / DECAY_HOURS)
 *   → A notification from 1 hour ago scores close to 1.0
 *   → A notification from 24 hours ago scores close to e^-1 ≈ 0.37
 *   → A notification from 72 hours ago scores near 0
 *
 * This ensures a very recent "Event" can outrank a stale "Placement".
 */

import { Notification, NotificationType, PrioritizedNotification } from '../types';
import { MinHeap } from './minHeap';

// ──────────────────────────────────────────────
// Scoring constants
// ──────────────────────────────────────────────

const TYPE_WEIGHTS: Record<NotificationType, number> = {
  [NotificationType.Placement]: 10,
  [NotificationType.Result]: 6,
  [NotificationType.Event]: 3,
};

/** Controls how quickly recency decays. Lower = faster decay. */
const DECAY_HOURS = 48;

/** Weight given to recency relative to type weight */
const RECENCY_WEIGHT = 4;

// ──────────────────────────────────────────────
// Scoring function
// ──────────────────────────────────────────────

/**
 * Compute a composite priority score for a notification.
 *
 * @param notification - The notification to score
 * @returns A numeric score; higher = higher priority
 */
export function computePriorityScore(notification: Notification): number {
  const typeWeight = TYPE_WEIGHTS[notification.type] ?? 0;

  const ageMs = Date.now() - new Date(notification.createdAt).getTime();
  const ageHours = ageMs / (1000 * 60 * 60);
  const recencyFactor = Math.exp(-ageHours / DECAY_HOURS);

  return typeWeight + RECENCY_WEIGHT * recencyFactor;
}

// ──────────────────────────────────────────────
// Top-N algorithm — O(N log K)
// ──────────────────────────────────────────────

/**
 * Select the Top-K highest-priority notifications from an array of N items.
 *
 * Algorithm:
 *   1. Maintain a min-heap of size K (keyed by priorityScore).
 *   2. For each notification:
 *      a. Compute its priority score.
 *      b. If heap.size < K → push unconditionally.
 *      c. Else if score > heap.peek().score → pop min, push current.
 *      d. Else skip (current is lower priority than all in heap).
 *   3. Drain the heap in descending score order (highest priority first).
 *
 * Time:  O(N log K)
 * Space: O(K)
 *
 * @param notifications - Full list of N notifications
 * @param topN          - K: number of top items to return
 * @returns Top-K notifications ranked by priority score (rank 1 = highest)
 */
export function getTopNPriorityNotifications(
  notifications: Notification[],
  topN: number
): PrioritizedNotification[] {
  if (topN <= 0 || notifications.length === 0) return [];

  const k = Math.min(topN, notifications.length);

  // Min-heap: smallest score at the root
  // This lets us efficiently evict the lowest-priority item when heap is full
  const heap = new MinHeap<{ score: number; notification: Notification }>(
    (a, b) => a.score - b.score
  );

  for (const notification of notifications) {
    const score = computePriorityScore(notification);

    if (heap.size < k) {
      heap.push({ score, notification });
    } else {
      const min = heap.peek();
      if (min && score > min.score) {
        heap.pop();
        heap.push({ score, notification });
      }
    }
  }

  // Drain sorted ascending (min-heap order), then reverse for descending rank
  const sorted = heap.drainSorted().reverse();

  return sorted.map(({ score, notification }, index) => ({
    ...notification,
    priorityScore: parseFloat(score.toFixed(4)),
    rank: index + 1,
  }));
}
