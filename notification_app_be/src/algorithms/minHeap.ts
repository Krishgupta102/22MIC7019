/**
 * algorithms/minHeap.ts — Generic Min-Heap (Priority Queue) implementation.
 *
 * A binary min-heap where the root always holds the item with the LOWEST score.
 * Used by the Top-N priority notification algorithm:
 *   - To find Top-N highest-priority items, we maintain a min-heap of size K.
 *   - We push each notification; if heap size > K, we pop the minimum.
 *   - Result: heap contains the K items with the HIGHEST scores.
 *
 * Time complexity:  O(N log K)  — one push+pop per item, each O(log K)
 * Space complexity: O(K)        — heap never grows beyond K items
 */

export type Comparator<T> = (a: T, b: T) => number;

export class MinHeap<T> {
  private readonly heap: T[];
  private readonly comparator: Comparator<T>;

  constructor(comparator: Comparator<T>) {
    this.heap = [];
    this.comparator = comparator;
  }

  /** Current number of items in the heap. */
  get size(): number {
    return this.heap.length;
  }

  /** Peek at the minimum element without removing it. */
  peek(): T | undefined {
    return this.heap[0];
  }

  /**
   * Insert an item into the heap.
   * Time: O(log N)
   */
  push(item: T): void {
    this.heap.push(item);
    this.bubbleUp(this.heap.length - 1);
  }

  /**
   * Remove and return the minimum element.
   * Time: O(log N)
   */
  pop(): T | undefined {
    if (this.heap.length === 0) return undefined;
    if (this.heap.length === 1) return this.heap.pop();

    const min = this.heap[0];
    // Move last element to root and sift it down
    this.heap[0] = this.heap.pop() as T;
    this.siftDown(0);
    return min;
  }

  /**
   * Return all items in an unspecified order (non-destructive).
   */
  toArray(): T[] {
    return [...this.heap];
  }

  /**
   * Drain all items in ascending order (min-to-max).
   * Destructive — empties the heap.
   */
  drainSorted(): T[] {
    const sorted: T[] = [];
    while (this.heap.length > 0) {
      sorted.push(this.pop() as T);
    }
    return sorted;
  }

  // ──────────────────────────────────────────────
  // Private: heap maintenance
  // ──────────────────────────────────────────────

  private bubbleUp(index: number): void {
    while (index > 0) {
      const parentIdx = Math.floor((index - 1) / 2);
      if (this.comparator(this.heap[index], this.heap[parentIdx]) < 0) {
        this.swap(index, parentIdx);
        index = parentIdx;
      } else {
        break;
      }
    }
  }

  private siftDown(index: number): void {
    const length = this.heap.length;

    while (true) {
      const left = 2 * index + 1;
      const right = 2 * index + 2;
      let smallest = index;

      if (left < length && this.comparator(this.heap[left], this.heap[smallest]) < 0) {
        smallest = left;
      }
      if (right < length && this.comparator(this.heap[right], this.heap[smallest]) < 0) {
        smallest = right;
      }

      if (smallest !== index) {
        this.swap(index, smallest);
        index = smallest;
      } else {
        break;
      }
    }
  }

  private swap(i: number, j: number): void {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }
}
