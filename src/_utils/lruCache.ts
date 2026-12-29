export interface LruCache<K, V> {
  get(key: K): V | undefined;
  set(key: K, value: V): void;
  has(key: K): boolean;
  delete(key: K): boolean;
  clear(): void;
  readonly size: number;
}

/**
 * Lightweight bounded LRU cache backed by Map insertion order.
 * Promotes accessed entries on `get` and evicts the least-recently-used key when full.
 */
export function createLruCache<K, V>(maxSize: number): LruCache<K, V> {
  const limit = Math.max(0, Math.floor(maxSize));
  const map = new Map<K, V>();

  return {
    get(key: K): V | undefined {
      if (limit === 0 || !map.has(key)) return undefined;
      const value = map.get(key) as V;
      map.delete(key);
      map.set(key, value);
      return value;
    },
    set(key: K, value: V): void {
      if (limit === 0) return;
      if (map.has(key)) {
        map.delete(key);
      } else if (map.size >= limit) {
        const oldest = map.keys().next().value;
        if (oldest !== undefined) map.delete(oldest);
      }
      map.set(key, value);
    },
    has(key: K): boolean {
      return limit > 0 && map.has(key);
    },
    delete(key: K): boolean {
      return map.delete(key);
    },
    clear(): void {
      map.clear();
    },
    get size(): number {
      return map.size;
    },
  };
}
