import {
  DOCUMENT,
  HashLocationStrategy,
  isPlatformBrowser,
  LocationStrategy,
} from '@angular/common';
import {
  DestroyRef,
  effect,
  EnvironmentInjector,
  type EnvironmentProviders,
  inject,
  Injectable,
  InjectionToken,
  isDevMode,
  makeEnvironmentProviders,
  PLATFORM_ID,
  provideAppInitializer,
  runInInjectionContext,
  signal,
} from '@angular/core';
import {
  NavigationEnd,
  type Params,
  PreloadingStrategy,
  PRIMARY_OUTLET,
  type Route,
  Router,
  RouterPreloader,
  type UrlTree,
} from '@angular/router';
import { defaultIfEmpty, filter, firstValueFrom, type Observable, of, take } from 'rxjs';

import { NAV_CACHE_DEFAULT_AGE, NAV_CACHE_MAX_AGE } from './nav-cache';
import { guarded, matchChain, safeSegments } from './route-chain';
import { makeRubyFeature, type RubyFeature } from '../../foundations/config/tokens';
import { relatedNode } from '../../foundations/targets';
import { nonEmpty } from '../../foundations/text';

/**
 * Instant navigation: route code (and optionally route data) is fetched before the click, so a
 * navigation renders at once. The Angular take on Next.js prefetching:
 *
 * - A link scrolls into view → its route's lazy code loads in idle time (`viewport`).
 * - Hover, focus or press on a link → its code loads now and the route's `rubyPrefetch` runs (`intent`).
 * - The page renders immediately and shows `[rubySkeleton]` for anything still loading.
 *
 * It watches every same-origin `<a href>` in the document, so `routerLink`, `rubyButton` anchors and
 * sidebar items all take part without extra markup.
 */
export interface RubyInstantNavOptions {
  /** Start switched on. `RubyInstantNav.enabled` can flip it at runtime. Default `true`. */
  enabled?: boolean;
  /** Load a route's code when a link to it is visible, in idle time. Skipped under Save-Data and 2G. Default `true`. */
  viewport?: boolean;
  /** Load code and run `rubyPrefetch` on hover, focus and press. Default `true`. */
  intent?: boolean;
  /** Milliseconds the mouse rests on a link before it counts as intent. Default `50`. */
  hoverDelay?: number;
  /** Viewport loads in flight at once. Default `2`. */
  concurrency?: number;
  /** Milliseconds `RubyNavCache` keeps an entry unless a call passes its own. Default `30_000`. */
  cacheMaxAge?: number;
}

/** What a route's `rubyPrefetch` hook receives. Params are merged from every matched route. */
export interface RubyPrefetchContext {
  url: string;
  params: Params;
  queryParams: Params;
}

/**
 * Route data hook, run on intent in an injection context (root injector), so it can `inject()`
 * services. Warm a cache the page reads too, for example `RubyNavCache`. Errors are swallowed.
 * Set `data: { rubyPrefetch: false }` to keep a route out of prefetching entirely.
 */
export type RubyPrefetchFn = (ctx: RubyPrefetchContext) => unknown;

/** The route `data` key for the hook. */
export const RUBY_PREFETCH = 'rubyPrefetch';

/** The options the link watcher reads; `cacheMaxAge` goes to `RubyNavCache`. */
type NavOptions = Required<Omit<RubyInstantNavOptions, 'cacheMaxAge'>>;

const DEFAULTS: NavOptions = {
  enabled: true,
  viewport: true,
  intent: true,
  hoverDelay: 50,
  concurrency: 2,
};
const RUBY_INSTANT_NAV_OPTIONS = new InjectionToken<NavOptions>('RUBY_INSTANT_NAV_OPTIONS', {
  providedIn: 'root',
  factory: () => DEFAULTS,
});
/** Hover, focus and press repeat; run a route's data hook at most once per URL in this window. */
const DATA_REPEAT_MS = 2000;
const MAX_URLS = 200;

/**
 * Preloading strategy that loads nothing by itself. Angular's preloader hands it a loader for every
 * lazy route after each navigation; it keeps them so `RubyInstantNav` can fire the right one later.
 * Loading through the router's own loader means the router marks the route as loaded and shares
 * in-flight requests with a real navigation.
 */
@Injectable({ providedIn: 'root' })
export class RubyInstantNavPreloading implements PreloadingStrategy {
  private readonly loaders = new WeakMap<Route, () => Observable<unknown>>();

  preload(route: Route, load: () => Observable<unknown>): Observable<unknown> {
    if (route.data?.[RUBY_PREFETCH] !== false) {
      this.loaders.set(route, load);
    }
    return of(null);
  }

  /** @internal Hands out a route's loader once. */
  take(route: Route): (() => Observable<unknown>) | undefined {
    const load = this.loaders.get(route);
    this.loaders.delete(route);
    return load;
  }
}

function isPrefetch(value: unknown): value is RubyPrefetchFn {
  return typeof value === 'function';
}

/** Prefetches the code and data of routes by URL. Used by the link watcher; call it yourself too. */
@Injectable({ providedIn: 'root' })
export class RubyInstantNav {
  private readonly router = inject(Router);
  private readonly strategy = inject(RubyInstantNavPreloading);
  private readonly injector = inject(EnvironmentInjector);
  private readonly dataRuns = new WeakMap<Route, Map<string, number>>();

  /** Master switch, live. Starts from the `enabled` option. */
  readonly enabled = signal(inject(RUBY_INSTANT_NAV_OPTIONS).enabled);

  /**
   * Loads the lazy code of every route `url` lands on (lazy children included). With `data`, also
   * runs each matched route's `rubyPrefetch` hook. Resolves when the code is loaded; never rejects.
   */
  async prefetch(url: string | UrlTree, options: { data?: boolean } = {}): Promise<void> {
    try {
      await this.load(url, options.data === true);
      // oxlint-disable-next-line preserve-caught-error -- A failed speculative load must resolve. Navigation retries through the router.
    } catch {
      // Ignore this hint.
    }
  }

  private async load(url: string | UrlTree, data: boolean): Promise<void> {
    const tree = typeof url === 'string' ? this.router.parseUrl(url) : url;
    const key = this.router.serializeUrl(tree);
    const group = tree.root.children[PRIMARY_OUTLET] ?? tree.root;
    const ran = new Set<Route>();
    // Each pass loads one more lazy level; real configs are a few levels deep.
    for (let depth = 0; depth < 8; depth++) {
      const chain = matchChain(this.router.config, group.segments, group);
      if (!chain) {
        return;
      }
      if (data && chain.every(safeSegments) && !chain.some(guarded)) {
        const params = Object.fromEntries(chain.flatMap((hit) => Object.entries(hit.params)));
        for (const hit of chain) {
          if (ran.has(hit.route)) {
            continue;
          }
          ran.add(hit.route);
          this.runData(hit.route, { url: key, params, queryParams: tree.queryParams });
        }
      }
      const loads = chain.map((h) => this.strategy.take(h.route)).filter((l) => !!l);
      if (loads.length === 0) {
        return;
      }
      await Promise.all(
        loads.map((load) => firstValueFrom(load().pipe(defaultIfEmpty(null))).catch(() => null)),
      );
    }
  }

  private runData(route: Route, ctx: RubyPrefetchContext): void {
    const hook: unknown = route.data?.[RUBY_PREFETCH];
    if (!isPrefetch(hook)) {
      return;
    }
    let runs = this.dataRuns.get(route);
    if (!runs) {
      this.dataRuns.set(route, (runs = new Map<string, number>()));
    }
    const now = Date.now();
    if (now - (runs.get(ctx.url) ?? -Infinity) < DATA_REPEAT_MS) {
      return;
    }
    runs.delete(ctx.url);
    if (runs.size >= MAX_URLS) {
      runs.delete(runs.keys().next().value!);
    }
    runs.set(ctx.url, now);
    try {
      const out = runInInjectionContext(this.injector, () => hook(ctx));
      if (out instanceof Promise) {
        out.catch(() => undefined);
      }
      // oxlint-disable-next-line preserve-caught-error -- Prefetch hooks can throw synchronously. The page still loads its own data.
    } catch {
      // Ignore this hint.
    }
  }
}

type IdleFn = (cb: () => void) => void;

/** @internal Watches links in the document and feeds `RubyInstantNav`. Browser only. */
@Injectable({ providedIn: 'root' })
export class RubyInstantNavLinks {
  private readonly doc = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly nav = inject(RubyInstantNav);
  private readonly locationStrategy = inject(LocationStrategy);
  private readonly options = inject(RUBY_INSTANT_NAV_OPTIONS);
  private readonly destroyRef = inject(DestroyRef);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  private hoverTimer: ReturnType<typeof setTimeout> | undefined;
  private hovered: HTMLAnchorElement | null = null;
  private readonly watched = new WeakMap<Element, string>();
  private readonly queue: string[] = [];
  private readonly queued = new Set<string>();
  private active = 0;
  private scanPending = false;
  private io?: IntersectionObserver;
  private mo?: MutationObserver;
  private claimed = false;

  constructor() {
    effect(() => {
      if (this.nav.enabled()) {
        this.pump();
      }
    });
  }

  private readonly idle: IdleFn = (cb) => {
    const w = this.doc.defaultView as
      | (Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
      | null;
    if (w?.requestIdleCallback) {
      w.requestIdleCallback(cb, { timeout: 1500 });
    } else {
      setTimeout(cb, 200);
    }
  };

  /** @internal True only the first time, so instant navigation starts once per app. */
  claim(): boolean {
    if (this.claimed) {
      return false;
    }
    this.claimed = true;
    return true;
  }

  start(): void {
    if (!this.browser) {
      return;
    }
    const { intent, viewport } = this.options;
    if (intent) {
      this.listenIntent();
    }
    if (viewport && !this.saveData()) {
      // After the first page settles: that navigation also hands the strategy its loaders.
      this.router.events
        .pipe(
          filter((e) => e instanceof NavigationEnd),
          take(1),
        )
        .subscribe(() => this.idle(() => this.watchViewport()));
    }
    this.destroyRef.onDestroy(() => {
      this.io?.disconnect();
      this.mo?.disconnect();
      clearTimeout(this.hoverTimer);
    });
  }

  private listenIntent(): void {
    const opts = { capture: true, passive: true } as const;
    const on = <K extends keyof DocumentEventMap>(
      type: K,
      fn: (e: DocumentEventMap[K]) => void,
    ) => {
      this.doc.addEventListener(type, fn, opts);
      this.destroyRef.onDestroy(() => this.doc.removeEventListener(type, fn, opts));
    };
    on('pointerover', (e) => {
      if (e.pointerType !== 'mouse') {
        return;
      } // touch: pointerdown covers it
      const a = this.anchorOf(e.target);
      if (a === this.hovered) {
        return;
      }
      clearTimeout(this.hoverTimer);
      this.hovered = a;
      if (a) {
        this.hoverTimer = setTimeout(() => this.intent(a), this.options.hoverDelay);
      }
    });
    on('pointerout', (e) => {
      if (this.hovered && !this.hovered.contains(relatedNode(e.relatedTarget))) {
        clearTimeout(this.hoverTimer);
        this.hovered = null;
      }
    });
    on('pointerdown', (e) => this.intent(this.anchorOf(e.target)));
    on('focusin', (e) => this.intent(this.anchorOf(e.target)));
  }

  private intent(a: HTMLAnchorElement | null): void {
    if (!a || !this.nav.enabled() || this.modeOf(a) === 'off') {
      return;
    }
    const url = this.urlOf(a);
    if (url !== null && url !== '' && url !== this.router.url) {
      this.nav.prefetch(url, { data: true }).catch((error: unknown) => reportError(error));
    }
  }

  private watchViewport(): void {
    const W = this.doc.defaultView;
    if (!W || !('IntersectionObserver' in W)) {
      return;
    }
    this.io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          continue;
        }
        this.io!.unobserve(entry.target);
        if (!(entry.target instanceof HTMLAnchorElement)) {
          continue;
        }
        const url = this.urlOf(entry.target);
        if (url !== null && url !== '') {
          this.enqueue(url);
        }
      }
    });
    this.mo = new MutationObserver(() => this.scheduleScan());
    this.mo.observe(this.doc.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['href'],
    });
    this.scan();
  }

  private scheduleScan(): void {
    if (this.scanPending) {
      return;
    }
    this.scanPending = true;
    this.idle(() => {
      this.scanPending = false;
      this.scan();
    });
  }

  private scan(): void {
    for (const a of Array.from(this.doc.querySelectorAll<HTMLAnchorElement>('a[href]'))) {
      const href = a.getAttribute('href') ?? '';
      if (this.watched.get(a) === href) {
        continue;
      }
      this.watched.set(a, href);
      if (this.modeOf(a) !== 'all' || (this.urlOf(a) ?? '') === '') {
        continue;
      }
      this.io!.unobserve(a);
      this.io!.observe(a);
    }
  }

  private enqueue(url: string): void {
    if (this.queued.has(url) || this.queued.size >= MAX_URLS) {
      return;
    }
    this.queued.add(url);
    this.queue.push(url);
    this.pump();
  }

  private pump(): void {
    while (this.nav.enabled() && this.active < this.options.concurrency && this.queue.length > 0) {
      const url = this.queue.shift()!;
      this.active++;
      this.idle(() => {
        if (!this.nav.enabled()) {
          this.active--;
          this.queue.unshift(url);
          return;
        }
        const run = this.nav.prefetch(url);
        run
          .finally(() => {
            this.queued.delete(url);
            this.active--;
            this.pump();
          })
          .catch((error: unknown) => reportError(error));
      });
    }
  }

  private anchorOf(target: EventTarget | null): HTMLAnchorElement | null {
    const el = target instanceof Element ? target.closest('a[href]') : null;
    return el instanceof HTMLAnchorElement ? el : null;
  }

  /** `off` skips the link, `intent` skips only viewport loading. Read from the nearest `data-ruby-prefetch`. */
  private modeOf(a: Element): 'all' | 'intent' | 'off' {
    const v = a.closest('[data-ruby-prefetch]')?.getAttribute('data-ruby-prefetch');
    return v === 'off' || v === 'intent' ? v : 'all';
  }

  /** The in-app URL a link points to, or null for other origins, new tabs and downloads. */
  private urlOf(a: HTMLAnchorElement): string | null {
    if (a.hasAttribute('download')) {
      return null;
    }
    const target = a.getAttribute('target');
    if (![null, '', '_self'].includes(target)) {
      return null;
    }
    let u: URL;
    try {
      u = new URL(a.href, this.doc.baseURI);
    } catch (error) {
      if (!(error instanceof TypeError)) {
        throw error;
      }
      return null;
    }
    if (u.origin !== this.doc.location.origin) {
      return null;
    }
    if (this.locationStrategy instanceof HashLocationStrategy) {
      return u.hash.startsWith('#/') ? u.hash.slice(1) : null;
    }
    const base = nonEmpty(this.locationStrategy.getBaseHref()) ?? '/';
    const prefix = base.endsWith('/') ? base : base + '/';
    let path = u.pathname;
    if (prefix !== '/') {
      if (!(path + '/').startsWith(prefix)) {
        return null;
      }
      path = '/' + path.slice(prefix.length);
    }
    return path + u.search;
  }

  private saveData(): boolean {
    const nav = this.doc.defaultView?.navigator;
    if (!nav || !('connection' in nav)) {
      return false;
    }
    const c = nav.connection;
    if (typeof c !== 'object' || c === null) {
      return false;
    }
    if ('saveData' in c && c.saveData === true) {
      return true;
    }
    return (
      'effectiveType' in c &&
      typeof c.effectiveType === 'string' &&
      /(^|-)2g$/.test(c.effectiveType)
    );
  }
}

/**
 * Turns on instant navigation for the app. Add it after `provideRouter`; it replaces
 * `withPreloading` (it is a preloading strategy itself), so don't use both.
 *
 *   providers: [provideRouter(routes), provideRubyInstantNav()]
 *   providers: [provideRouter(routes), provideRubyInstantNav({ viewport: false })]  // intent only
 */
export function provideRubyInstantNav(options: RubyInstantNavOptions = {}): EnvironmentProviders {
  const { cacheMaxAge, ...nav } = options;
  return makeEnvironmentProviders([
    { provide: RUBY_INSTANT_NAV_OPTIONS, useValue: { ...DEFAULTS, ...nav } },
    // Always provided, so the last registration wins, as for the other options.
    { provide: NAV_CACHE_MAX_AGE, useValue: cacheMaxAge ?? NAV_CACHE_DEFAULT_AGE },
    { provide: PreloadingStrategy, useExisting: RubyInstantNavPreloading },
    provideAppInitializer(() => {
      if (!(inject(PreloadingStrategy) instanceof RubyInstantNavPreloading)) {
        if (isDevMode())
        // oxlint-disable-next-line no-console -- Development builds warn when another router provider disables the feature.
        {
          console.warn(
            '[ruby-ui] provideRubyInstantNav: another PreloadingStrategy wins (withPreloading?). Instant navigation is off.',
          );
        }
        return;
      }
      const links = inject(RubyInstantNavLinks);
      // A feature and a provideRubyInstantNav call, or two calls, each add this initializer.
      if (!links.claim()) {
        return;
      }
      inject(RouterPreloader).setUpPreloading();
      links.start();
    }),
  ]);
}

/**
 * Instant navigation for `provideRuby`: the same as `provideRubyInstantNav(options)`. Add
 * `provideRouter` as well; this replaces `withPreloading`.
 *
 *   provideRuby({}, withRubyInstantNav({ hoverDelay: 80, cacheMaxAge: 60_000 }))
 */
export function withRubyInstantNav(
  options: RubyInstantNavOptions = {},
): RubyFeature<'instant-nav'> {
  return makeRubyFeature('instant-nav', [provideRubyInstantNav(options)]);
}
