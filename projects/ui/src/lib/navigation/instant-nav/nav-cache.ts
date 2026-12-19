import { inject, Injectable, InjectionToken } from '@angular/core';

/** @internal How long an entry stays fresh by default, in ms. */
export const NAV_CACHE_DEFAULT_AGE = 30_000;

/** @internal How long an entry stays fresh, in ms: `withRubyInstantNav({ cacheMaxAge })`, else 30 s. */
export const NAV_CACHE_MAX_AGE = new InjectionToken<number>('RUBY_NAV_CACHE_MAX_AGE', {
  providedIn: 'root',
  factory: () => NAV_CACHE_DEFAULT_AGE,
});

interface Entry {
  value: Promise<unknown>;
  until: number;
}

/**
 * A small promise cache shared by a route's `rubyPrefetch` hook and the page it opens, so data asked
 * for on hover is already there (or on its way) when the page renders. Same key, same promise:
 * in-flight requests are shared, failed ones are dropped so the next call retries.
 *
 *   // route:  data: { rubyPrefetch: ({ params }) => inject(Users).load(params['id']) }
 *   // service:
 *   load(id: string) {
 *     return this.cache.get(`user:${id}`, () => firstValueFrom(this.http.get<User>(`/api/users/${encodeURIComponent(id)}`)));
 *   }
 */
@Injectable({ providedIn: 'root' })
export class RubyNavCache {
  private readonly entries = new Map<string, Entry>();
  private readonly maxAge = inject(NAV_CACHE_MAX_AGE);

  /**
   * The cached promise for `key` while it is younger than `maxAge` ms (the app's `cacheMaxAge`,
   * 30 s by default), otherwise a fresh `load()`.
   */
  get<T>(key: string, load: () => Promise<T>, maxAge = this.maxAge): Promise<T> {
    const now = Date.now();
    this.prune(now);
    const hit = this.entries.get(key);
    if (hit) {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- A cache key fixes the promise type across loaders. Returning the original promise preserves its identity.
      return hit.value as Promise<T>;
    }
    if (this.entries.size >= 200) {
      this.entries.delete(this.entries.keys().next().value!);
    }
    const value = load();
    this.entries.set(key, { value, until: now + maxAge });
    value.catch(() => {
      if (this.entries.get(key)?.value === value) {
        this.entries.delete(key);
      }
    });
    return value;
  }

  /** Forgets one key, or everything (after a mutation that makes cached reads stale). */
  invalidate(key?: string): void {
    if (key === undefined) {
      this.entries.clear();
    } else {
      this.entries.delete(key);
    }
  }

  private prune(now: number): void {
    for (const [key, entry] of this.entries) {
      if (now >= entry.until) {
        this.entries.delete(key);
      }
    }
  }
}
