/**
 * A bounded memo: the value for `key`, computed once and kept while it stays among the `size` most
 * recently used. Pages repeat the same few surfaces (buttons of one size, cards of one width), so
 * their paths are worked out once.
 */
export function lru<T>(size: number): (key: string, compute: () => T) => T {
  const cache = new Map<string, T>();
  return (key, compute) => {
    const hit = cache.get(key);
    if (hit !== undefined) {
      // Map keeps insertion order, so re-adding marks the key as the most recent.
      cache.delete(key);
      cache.set(key, hit);
      return hit;
    }
    const value = compute();
    cache.set(key, value);
    if (cache.size > size) cache.delete(cache.keys().next().value!);
    return value;
  };
}
