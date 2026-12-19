import { DOCUMENT } from '@angular/common';
import {
  DestroyRef,
  type EnvironmentProviders,
  inject,
  Injectable,
  InjectionToken,
  makeEnvironmentProviders,
} from '@angular/core';
import {
  type ActivatedRouteSnapshot,
  destroyDetachedRouteHandle,
  type DetachedRouteHandle,
  type Route,
  RouteReuseStrategy,
} from '@angular/router';

import { makeRubyFeature, type RubyFeature } from '../foundations/config/tokens';

/**
 * Keep-alive: pages you leave stay built for a while, so going back re-attaches them instead of
 * building them again. Opt in with `provideRubyKeepAlive()`.
 */
export interface RubyKeepAliveOptions {
  /** Pages kept at most. The page left longest ago goes first. Default `5`. */
  max?: number;
}

/** The route `data` key. Set `data: { rubyKeepAlive: false }` to rebuild a route on every visit. */
export const RUBY_KEEP_ALIVE = 'rubyKeepAlive';

const KEEP_ALIVE_MAX = new InjectionToken<number>('RUBY_KEEP_ALIVE_MAX', {
  providedIn: 'root',
  factory: () => 0,
});

/** A visit's identity: the outlet and URL of every level, so `/projects/a` and `/projects/b` differ. */
const keyOf = (route: ActivatedRouteSnapshot) =>
  route.pathFromRoot.map((r) => `${r.outlet}:${r.url.join('/')}`).join('/');

/** @internal Whether a route or one of its descendants renders a component. */
export const hasComponent = (route: ActivatedRouteSnapshot): boolean =>
  !!route.component || route.children.some(hasComponent);

interface Kept {
  config: Route | null;
  handle: DetachedRouteHandle;
}

/**
 * The library's route reuse strategy. It keeps left pages alive for `provideRubyKeepAlive()` and
 * hands a leaving page to the route transition (`withRubyViewTransitions()`), which shows it while
 * it animates out and destroys it in idle time afterwards. Without either feature it behaves like
 * Angular's default strategy.
 */
@Injectable({ providedIn: 'root' })
export class RubyRouteReuse implements RouteReuseStrategy {
  private readonly max = inject(KEEP_ALIVE_MAX);
  private readonly win = inject(DOCUMENT).defaultView;
  /** Least recently left first. */
  private readonly kept = new Map<string, Kept>();
  private held?: { route: ActivatedRouteSnapshot; take: (handle: DetachedRouteHandle) => void };

  private leaving = new WeakSet<DetachedRouteHandle>();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clear());
  }

  /** Destroy detached views, including pages which finish their exit after sign-out. */
  clear(): void {
    this.leaving = new WeakSet();
    const pages = [...this.kept.values()];
    this.kept.clear();
    for (const { handle } of pages) {
      destroyDetachedRouteHandle(handle);
    }
  }

  /** @internal The next detach of `route` gives its view to `take` instead of destroying it. */
  hold(route: ActivatedRouteSnapshot, take: (handle: DetachedRouteHandle) => void): void {
    this.held = { route, take };
  }

  /** @internal Drops a hold the router did not use (the navigation stopped). */
  unhold(): void {
    this.held = undefined;
  }

  /** @internal A held view is done leaving: keep it for a later visit or destroy it in idle time. */
  release(route: ActivatedRouteSnapshot, handle: DetachedRouteHandle): void {
    if (this.leaving.delete(handle) && this.keeps(route)) {
      this.keep(keyOf(route), route.routeConfig, handle);
    } else {
      this.destroy(handle);
    }
  }

  shouldDetach(route: ActivatedRouteSnapshot): boolean {
    return route === this.held?.route || this.keeps(route);
  }

  store(route: ActivatedRouteSnapshot, handle: DetachedRouteHandle | null): void {
    if (!handle) {
      // The router re-attached this page: it is live again, not kept.
      this.kept.delete(keyOf(route));
    } else if (route === this.held?.route) {
      const { take } = this.held;
      this.held = undefined;
      this.leaving.add(handle);
      take(handle);
    } else {
      this.keep(keyOf(route), route.routeConfig, handle);
    }
  }

  shouldAttach(route: ActivatedRouteSnapshot): boolean {
    return !!this.retrieve(route);
  }

  retrieve(route: ActivatedRouteSnapshot): DetachedRouteHandle | null {
    const kept = this.kept.get(keyOf(route));
    return kept && kept.config === route.routeConfig ? kept.handle : null;
  }

  shouldReuseRoute(future: ActivatedRouteSnapshot, current: ActivatedRouteSnapshot): boolean {
    return future.routeConfig === current.routeConfig;
  }

  /**
   * Only pages rendered straight into the app's outlet and without child routes: a child kept
   * apart from its parent would re-attach under a parent that no longer exists.
   */
  private keeps(route: ActivatedRouteSnapshot): boolean {
    return (
      this.max > 0 &&
      !!route.component &&
      route.data[RUBY_KEEP_ALIVE] !== false &&
      !route.children.some(hasComponent) &&
      // Angular puts the bootstrapped app on the root snapshot after initial navigation.
      // It owns the outlet, but is not a routed parent that can be detached.
      !route.pathFromRoot.slice(1, -1).some((r) => r.component)
    );
  }

  private keep(key: string, config: Route | null, handle: DetachedRouteHandle): void {
    const old = this.kept.get(key);
    if (old && old.handle !== handle) {
      this.destroy(old.handle);
    }
    this.kept.delete(key);
    this.kept.set(key, { config, handle });
    for (const [k, { handle: evicted }] of this.kept) {
      if (this.kept.size <= this.max) {
        break;
      }
      this.kept.delete(k);
      this.destroy(evicted);
    }
  }

  /** Off the click's critical path: tearing a page down can take longer than building the next. */
  private destroy(handle: DetachedRouteHandle): void {
    const run = () => destroyDetachedRouteHandle(handle);
    if (this.win?.requestIdleCallback) {
      this.win.requestIdleCallback(run, { timeout: 1000 });
    } else {
      setTimeout(run, 50);
    }
  }
}

/**
 * Keeps the last pages you left alive, so returning to one re-attaches its built DOM instead of
 * rendering it again. Add it after `provideRouter`. It provides the router's `RouteReuseStrategy`,
 * so don't provide another one.
 *
 *   providers: [provideRouter(routes), provideRubyKeepAlive()]
 *   providers: [provideRouter(routes), provideRubyKeepAlive({ max: 3 })]
 *
 * A kept page is paused, not destroyed: its view is out of change detection, `ngOnDestroy` has not
 * run, and its timers and subscriptions keep running. See the instant-nav guide for what to check.
 */
export function provideRubyKeepAlive(options: RubyKeepAliveOptions = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: KEEP_ALIVE_MAX, useValue: Math.max(0, options.max ?? 5) },
    { provide: RouteReuseStrategy, useExisting: RubyRouteReuse },
  ]);
}

/**
 * Keep-alive for `provideRuby`: the same as `provideRubyKeepAlive(options)`.
 *
 *   provideRuby({}, withRubyKeepAlive({ max: 3 }))
 */
export function withRubyKeepAlive(options: RubyKeepAliveOptions = {}): RubyFeature<'keep-alive'> {
  return makeRubyFeature('keep-alive', [provideRubyKeepAlive(options)]);
}
