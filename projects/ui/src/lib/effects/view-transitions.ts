import { isPlatformBrowser } from '@angular/common';
import {
  CSP_NONCE,
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  Injectable,
  InjectionToken,
  Injector,
  OnInit,
  PLATFORM_ID,
  ValueProvider,
  contentChild,
  inject,
  input,
} from '@angular/core';
import {
  ActivatedRoute,
  ActivatedRouteSnapshot,
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  PRIMARY_OUTLET,
  Route,
  RouteReuseStrategy,
  Router,
  RouterOutlet,
  ViewTransitionInfo,
  ViewTransitionsFeature,
  withViewTransitions,
} from '@angular/router';
import { RUBY_CONFIG, RubyTransitionsConfig } from '../foundations/config/config';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { motionBlurFilter } from '../foundations/motion/effects';
import { RubyRouteReuse, hasComponent } from './keep-alive';
import { RouteSwap } from './route-swap';
import { loadEffectStyles } from './styles';

/** Which way swapped route content travels (motion rule 2). `none` cross-fades in place. */
export type RubyRouteDirection = 'forward' | 'back' | 'none';

/** How a region's content swaps: slides along `x` or `y`, or `morph`s every shared element to its new box. */
export type RubyRouteTransitionMode = 'x' | 'y' | 'morph';

/** The `view-transition-name` of the region whose route content swaps. */
const ROUTE_NAME = 'ruby-route';
/** A click counts as the origin of a navigation that starts within this many ms. */
const ARM_MS = 1000;
/** How far sliding route content travels, in px, unless the transitions options set another. */
const SHIFT = 24;

/** The options passed to `withRubyViewTransitions`, on top of `provideRuby({ transitions })`. */
const RUBY_VIEW_TRANSITIONS = new InjectionToken<RubyTransitionsConfig>('RUBY_VIEW_TRANSITIONS', {
  providedIn: 'root',
  factory: () => ({}),
});

interface Region {
  el: HTMLElement;
  /** Router level its outlet renders: 1 for an outlet in the root component. */
  level: number;
  mode: () => RubyRouteTransitionMode;
  /** Name of the outlet inside the region. */
  outlet: () => string;
}

interface Holder {
  el: HTMLElement;
  key: () => string;
}

/** One running transition: the shared keys it morphs and where their old boxes were. */
interface Run {
  keys: Set<string>;
  named: Set<HTMLElement>;
  from: Map<string, DOMRect>;
  /** Per-element blur rules, removed when the run ends. */
  styles: HTMLStyleElement[];
}

/** The primary-outlet chain of a router state, root first. */
function chain(root: ActivatedRouteSnapshot): ActivatedRouteSnapshot[] {
  const out: ActivatedRouteSnapshot[] = [];
  for (let r: ActivatedRouteSnapshot | undefined = root; r; r = r.children.find((c) => c.outlet === PRIMARY_OUTLET)) out.push(r);
  return out;
}

const segments = (routes: ActivatedRouteSnapshot[]) => routes.flatMap((r) => r.url.map((s) => s.path));
const pathOf = (routes: ActivatedRouteSnapshot[]) => segments(routes).join('/');
const sameLevel = (a?: ActivatedRouteSnapshot, b?: ActivatedRouteSnapshot) =>
  !!a && !!b && a.routeConfig === b.routeConfig && a.url.join('/') === b.url.join('/');

/** Router-config children, including lazy children the router already loaded. */
function childrenOf(route: Route | null | undefined, root: Route[]): Route[] | undefined {
  if (!route) return root;
  // `_loadedRoutes` is router-internal; without it lazy siblings simply have no order.
  const children = route.children ?? (route as { _loadedRoutes?: Route[] })._loadedRoutes;
  return Array.isArray(children) ? children : undefined;
}

/** Index of the first route level that differs between two chains; their length when none does. */
function firstChange(before: ActivatedRouteSnapshot[], after: ActivatedRouteSnapshot[]): number {
  let level = 1;
  while (level < Math.max(before.length, after.length) && sameLevel(before[level], after[level])) level++;
  return level;
}

/** The route a region's outlet renders, in a router state. */
const outletOf = (root: ActivatedRouteSnapshot, r: Region) => chain(root)[r.level - 1]?.children.find((c) => c.outlet === r.outlet());

/** The routes down to what a region shows: the primary chain, or through the region's named outlet. */
function pathTo(root: ActivatedRouteSnapshot, region?: Region): ActivatedRouteSnapshot[] {
  if (!region || region.outlet() === PRIMARY_OUTLET) return chain(root);
  const inside = outletOf(root, region);
  return [...chain(root).slice(0, region.level), ...(inside ? chain(inside) : [])];
}

/** A route subtree as text, to tell whether a named outlet's content changed. */
const subtree = (r?: ActivatedRouteSnapshot): string =>
  r ? `${r.routeConfig?.path}/${r.url.join('/')}(${r.children.map(subtree).join(',')})` : '';

const nameOf = (key: string) => `ruby-vt-${key.replace(/[^a-zA-Z0-9-]/gu, (ch) => '_' + ch.codePointAt(0)!.toString(16) + '_')}`;

/** Angular's hook that runs right before the router activates new routes (internal to the router). */
type CreateViewTransition = (
  injector: Injector,
  from: ActivatedRouteSnapshot,
  to: ActivatedRouteSnapshot,
  uaTransition?: boolean,
) => Promise<void> | undefined;

/**
 * Runs the library's view transitions for router navigations (`withRubyViewTransitions()`): picks
 * the direction, names the swapping region and the shared elements, and starts the motion blur.
 * Components talk to it through `rubyRouteTransition` and `rubyTransitionName`.
 */
@Injectable({ providedIn: 'root' })
export class RubyViewTransitions {
  private readonly doc = inject(DOCUMENT);
  /** On the server nothing animates: no clicks, no history entries, no view transitions. */
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly nonce = inject(CSP_NONCE, { optional: true });
  private readonly router = inject(Router);
  private readonly motion = inject(RubyMotion);
  private readonly direct = inject(RUBY_VIEW_TRANSITIONS);
  private readonly options: RubyTransitionsConfig = { ...inject(RUBY_CONFIG).transitions, ...this.direct };
  private readonly enabled = this.options.enabled ?? true;
  private readonly shift = this.options.shift ?? SHIFT;
  /** @internal The mode of a `rubyRouteTransition` region that sets none. */
  readonly defaultAxis: RubyRouteTransitionMode = this.options.defaultAxis ?? 'x';
  private readonly reuse = ((s) => (s instanceof RubyRouteReuse ? s : undefined))(inject(RouteReuseStrategy));
  private readonly regions = new Set<Region>();
  private readonly holders = new Set<Holder>();
  /** The shared element the user clicked, until the navigation it starts picks it up. */
  private armed?: { holder: Holder; at: number };
  private origin?: Holder;
  /** The shared element the next view transition morphs from. */
  private morph?: Holder;
  private swap?: RouteSwap;
  /** The last morph, so going back from where it landed morphs the same pair in reverse. */
  private last?: { key: string; from: string; to: string };
  private run?: Run;
  /** The app's own inline `--ruby-vt-shift` on <html>, put back when the last run ends. */
  private ownShift?: { value: string; priority: string };
  /** History entry index of the current page (Navigation API), to tell back from forward. */
  private entry = this.historyIndex();

  constructor() {
    loadEffectStyles();
    if (!this.browser) return;
    this.router.events.subscribe((e) => {
      if (e instanceof NavigationStart) {
        const fresh = this.armed && performance.now() - this.armed.at < ARM_MS;
        this.origin = fresh ? this.armed!.holder : undefined;
        this.armed = undefined;
      } else if (e instanceof NavigationEnd) {
        this.entry = this.historyIndex();
        this.reuse?.unhold();
        this.swap?.play();
      } else if (e instanceof NavigationCancel || e instanceof NavigationError) {
        this.reuse?.unhold();
        this.swap?.finish();
      }
    });
  }

  /** @internal */
  addRegion(region: Region): () => void {
    this.regions.add(region);
    return () => this.regions.delete(region);
  }

  /** @internal Registers a shared element; a new one joins a running morph at once. */
  addHolder(holder: Holder): () => void {
    this.holders.add(holder);
    const run = this.run;
    if (run?.keys.has(holder.key())) {
      // The new page's twin: it takes the name from the old element if that one is still here.
      run.named.forEach((el) => {
        if (el.style.viewTransitionName === nameOf(holder.key())) el.style.viewTransitionName = '';
      });
      this.name(holder.el, nameOf(holder.key()), run);
    }
    return () => {
      this.holders.delete(holder);
      if (this.armed?.holder === holder) this.armed = undefined;
    };
  }

  /** @internal The user acted inside a shared element: it is the origin of the next navigation. */
  arm(holder: Holder): void {
    this.armed = { holder, at: performance.now() };
  }

  /**
   * @internal Runs right before the router activates the new routes. Ordinary route changes swap
   * at once and animate with Web Animations: no capture of the old page, no wait for the next
   * frame. A shared-element morph, a `morph` region, a named outlet, or a change the swap cannot
   * show runs a real view transition (`viewTransition`), whose callback the router waits for.
   */
  beforeActivate(
    from: ActivatedRouteSnapshot,
    to: ActivatedRouteSnapshot,
    uaTransition: boolean,
    viewTransition: () => Promise<void> | undefined,
  ): Promise<void> | undefined {
    this.swap?.finish();
    this.swap = undefined;
    this.reuse?.unhold();
    const before = chain(from);
    const after = chain(to);
    // The first page, the browser's own swipe animation and Instant show the new page at once.
    if (!this.browser || before.length < 2 || uaTransition || this.still()) {
      this.origin = undefined;
      return undefined;
    }
    const region = this.region(from, to);
    this.morph = this.sharedOrigin(pathTo(from, region), pathTo(to, region));
    const swap = this.morph || region?.mode() === 'morph' ? undefined : this.prepareSwap(before, after, region);
    if (!swap) return viewTransition();
    this.swap = swap;
    return undefined;
  }

  /**
   * The swap needs the old page's own host to stay on screen while it leaves, so it covers a page
   * the router detaches whole from a primary outlet: a new component (not a reused one with new
   * params), whose child routes would otherwise be torn out of it.
   */
  private prepareSwap(before: ActivatedRouteSnapshot[], after: ActivatedRouteSnapshot[], region?: Region): RouteSwap | undefined {
    const reuse = this.reuse;
    const level = firstChange(before, after);
    const leaving = before.slice(level).find((r) => r.component);
    if (!reuse || !leaving || leaving.children.some(hasComponent) || before[level]?.routeConfig === after[level]?.routeConfig) return undefined;
    if (region && region.outlet() !== PRIMARY_OUTLET) return undefined;
    const sign = { forward: 1, back: -1, none: 0 }[this.direction(before, after, level)];
    const depth = before.slice(1, before.indexOf(leaving) + 1).filter((r) => r.component).length;
    const axis = region?.mode();
    const swap = RouteSwap.measure(this.doc, depth, {
      slide: axis && axis !== 'morph' ? { axis, sign, shift: this.shift } : undefined,
      move: this.motion.ms(RUBY_DURATION.move),
      morph: this.motion.ms(RUBY_DURATION.morph),
    });
    if (swap) reuse.hold(leaving, (handle) => swap.take(handle, () => reuse.release(leaving, handle)));
    return swap ?? undefined;
  }

  /** The element the user clicked, or the twin of the last morph when going back to where it started. */
  private sharedOrigin(before: ActivatedRouteSnapshot[], after: ActivatedRouteSnapshot[]): Holder | undefined {
    const fromPath = pathOf(before);
    const toPath = pathOf(after);
    const back = this.last && this.last.to === fromPath && this.last.from === toPath ? this.last.key : undefined;
    const old = this.origin?.el.isConnected ? this.origin : [...this.holders].find((h) => h.key() === back && h.el.isConnected);
    this.origin = undefined;
    if (old) this.last = { key: old.key(), from: fromPath, to: toPath };
    return old;
  }

  /** @internal Called by the router feature for every view transition it starts. */
  start({ transition, from, to }: ViewTransitionInfo): void {
    if (this.still()) {
      transition.skipTransition();
      return;
    }
    const html = this.doc.documentElement;
    const region = this.region(from, to);
    // Direction and the back-morph pair follow the routes the region's outlet renders.
    const before = pathTo(from, region);
    const after = pathTo(to, region);
    const direction = this.direction(before, after, firstChange(before, after));

    const morph = region?.mode() === 'morph';
    const run: Run = { keys: new Set(), named: new Set(), from: new Map(), styles: [] };
    this.run = run;
    if (region) this.name(region.el, ROUTE_NAME, run);
    // Morph: every shared element in the region travels to its twin's box; one that stays put stays still.
    if (morph) [...this.holders].filter((h) => region.el.contains(h.el)).forEach((h) => this.share(h, run));

    // The shared element beforeActivate picked: the one the user clicked, or the twin of the last morph.
    const old = this.morph;
    this.morph = undefined;
    if (old) this.share(old, run);

    html.setAttribute('data-ruby-vt', morph ? 'none' : direction);
    html.setAttribute('data-ruby-vt-axis', morph ? 'x' : (region?.mode() ?? 'x'));
    if (region) html.setAttribute('data-ruby-vt-region', '');
    if (morph) html.setAttribute('data-ruby-vt-morph', '');
    // provideRuby({ transitions: { shift } }) reaches the CSS through #ruby-config; a shift passed
    // to withRubyViewTransitions only through this run.
    if (this.direct.shift != null) {
      // A run that starts while another runs finds our own value; keep the app's from the first.
      this.ownShift ??= { value: html.style.getPropertyValue('--ruby-vt-shift'), priority: html.style.getPropertyPriority('--ruby-vt-shift') };
      html.style.setProperty('--ruby-vt-shift', `${this.shift}px`);
    }

    transition.ready
      .then(() => this.run === run && this.blur(run, region))
      .catch(() => {});
    transition.finished.finally(() => this.end(run));
  }

  /**
   * The region whose content swaps: the deepest primary region at or above the first route level
   * that changed. When only a named outlet changed, the region around that outlet, or none, so the
   * page cross-fades. When no route changed (a query or fragment), the deepest primary region.
   */
  private region(from: ActivatedRouteSnapshot, to: ActivatedRouteSnapshot): Region | undefined {
    const deepest = (regions: Region[]) => regions.sort((a, b) => b.level - a.level)[0];
    const before = chain(from);
    const after = chain(to);
    const level = firstChange(before, after);
    const regions = [...this.regions].filter((r) => r.el.isConnected);
    const primary = deepest(regions.filter((r) => r.outlet() === PRIMARY_OUTLET && r.level <= level));
    if (level < Math.max(before.length, after.length)) return primary;
    const named = deepest(
      regions.filter((r) => r.outlet() !== PRIMARY_OUTLET && subtree(outletOf(from, r)) !== subtree(outletOf(to, r))),
    );
    return named ?? (subtree(from) === subtree(to) ? primary : undefined);
  }

  /** Names a shared element on the old page, so its twin on the new page morphs from its box. */
  private share(holder: Holder, run: Run): void {
    const key = holder.key();
    // Within one page each name must be unique, or the browser skips the whole transition.
    if (run.keys.has(key)) return;
    run.keys.add(key);
    run.from.set(key, holder.el.getBoundingClientRect());
    this.name(holder.el, nameOf(key), run);
  }

  /**
   * Direction of travel: deeper or shallower URLs first, then the order of sibling routes in the
   * router config (tabs declared left to right), then history (back and forward buttons).
   */
  private direction(before: ActivatedRouteSnapshot[], after: ActivatedRouteSnapshot[], level: number): RubyRouteDirection {
    const a = segments(before);
    const b = segments(after);
    const prefix = (short: string[], long: string[]) => short.length < long.length && short.every((s, i) => s === long[i]);
    if (prefix(a, b)) return 'forward';
    if (prefix(b, a)) return 'back';

    const siblings = childrenOf(after[level - 1]?.routeConfig, this.router.config);
    const i = siblings?.indexOf(before[level]?.routeConfig as Route) ?? -1;
    const j = siblings?.indexOf(after[level]?.routeConfig as Route) ?? -1;
    if (i >= 0 && j >= 0 && i !== j) return j > i ? 'forward' : 'back';

    if (this.router.currentNavigation()?.trigger === 'popstate') {
      const now = this.historyIndex();
      return now == null || this.entry == null || now < this.entry ? 'back' : 'forward';
    }
    return 'none';
  }

  /**
   * Motion rule 3: the route region smears along its axis, each morph along its longer path. Runs
   * once both pages are captured, so it can compare each shared element's old and new box.
   */
  private blur(run: Run, region?: Region): void {
    const html = this.doc.documentElement;
    const set = (prop: string, duration: number, axis: 'x' | 'y') => {
      const url = motionBlurFilter(this.doc, duration, 1.2, axis, () => {
        if (html.style.getPropertyValue(prop) === url) html.style.removeProperty(prop);
      });
      if (url) html.style.setProperty(prop, url);
    };
    const mode = region?.mode();
    if (mode && mode !== 'morph' && html.getAttribute('data-ruby-vt') !== 'none') set('--ruby-vt-route-blur', this.motion.ms(RUBY_DURATION.move), mode);

    // Per element: a blur only on those that travel, so elements that stay put stay sharp; and in
    // morph mode a quick cross-fade for those that resize, whose two images differ in shape.
    const morph = mode === 'morph';
    const rules = [...run.from].flatMap(([key, a]) => {
      const twin = [...this.holders].find((h) => h.key() === key && h.el.style.viewTransitionName === nameOf(key));
      if (!twin) return [];
      const b = twin.el.getBoundingClientRect();
      const dx = Math.abs(b.x + b.width / 2 - (a.x + a.width / 2));
      const dy = Math.abs(b.y + b.height / 2 - (a.y + a.height / 2));
      const url = dx + dy > 1 && motionBlurFilter(this.doc, this.motion.ms(RUBY_DURATION.morph), 1.2, dx > dy ? 'x' : 'y');
      const resized = Math.abs(b.width - a.width) + Math.abs(b.height - a.height) > 1;
      const name = nameOf(key);
      return [
        url ? `:root::view-transition-old(${name}), :root::view-transition-new(${name}) { filter: ${url}; }` : '',
        // Both images over the same short time, so the card stays solid while it reshapes.
        morph && resized
          ? `:root[data-ruby-vt][data-ruby-vt-morph]::view-transition-old(${name}), :root[data-ruby-vt][data-ruby-vt-morph]::view-transition-new(${name}) { animation-duration: calc(var(--t-morph) * 0.4); }`
          : '',
      ].filter(Boolean);
    });
    if (!rules.length) return;
    const style = this.doc.createElement('style');
    if (this.nonce) style.setAttribute('nonce', this.nonce);
    style.textContent = rules.join('\n');
    this.doc.head.append(style);
    run.styles.push(style);
  }

  private name(el: HTMLElement, name: string, run: Run): void {
    el.style.viewTransitionName = name;
    run.named.add(el);
  }

  private end(run: Run): void {
    run.styles.forEach((style) => style.remove());
    // A newer transition may have named the same element (the region) already; leave those.
    run.named.forEach((el) => {
      if (this.run === run || !this.run?.named.has(el)) el.style.viewTransitionName = '';
    });
    if (this.run !== run) return;
    this.run = undefined;
    const html = this.doc.documentElement;
    ['data-ruby-vt', 'data-ruby-vt-axis', 'data-ruby-vt-region', 'data-ruby-vt-morph'].forEach((name) => html.removeAttribute(name));
    if (this.ownShift) {
      const { value, priority } = this.ownShift;
      if (value) html.style.setProperty('--ruby-vt-shift', value, priority);
      else html.style.removeProperty('--ruby-vt-shift');
      this.ownShift = undefined;
    }
  }

  /** Transitions are off, or the speed is Instant: pages swap at once. */
  private still(): boolean {
    return !this.enabled || this.motion.instant();
  }

  private historyIndex(): number | undefined {
    if (!this.browser) return undefined;
    const nav = (this.doc.defaultView as { navigation?: { currentEntry?: { index: number } } } | null)?.navigation;
    return nav?.currentEntry?.index;
  }
}

/**
 * Router feature: route changes animate with the library's motion. Route content slides in the
 * direction of travel inside the `rubyRouteTransition` region (or cross-fades without one),
 * `rubyTransitionName` elements morph between pages, durations follow the global speed, and
 * Instant (or reduced motion) swaps at once.
 *
 * The new page is built the moment the router has it: an ordinary swap keeps the old page on
 * screen as an inert layer and animates both with Web Animations. Shared-element morphs, `morph`
 * regions and named outlets use the browser's view transition, whose capture of the old page
 * delays the new one by a frame or more. The feature provides the router's `RouteReuseStrategy`
 * (`RubyRouteReuse`); with another strategy every navigation falls back to view transitions.
 *
 * The options default to `provideRuby({ transitions })`; options passed here win over them.
 *
 *   provideRouter(routes, withRubyViewTransitions())
 */
export function withRubyViewTransitions(options: RubyTransitionsConfig = {}): ViewTransitionsFeature {
  const own = { provide: RUBY_VIEW_TRANSITIONS, useValue: options };
  const feature = withViewTransitions({
    onViewTransitionCreated: (info) => inject(RubyViewTransitions).start(info),
  });
  // Angular's hook that creates the view transition is the one function-valued provider.
  if (!Array.isArray(feature.ɵproviders)) return withViewTransitions({ skipInitialTransition: true });
  const create = feature.ɵproviders.find((p): p is ValueProvider => typeof (p as ValueProvider).useValue === 'function');
  if (!create) {
    const fallback = withViewTransitions({ skipInitialTransition: true, onViewTransitionCreated: (info) => inject(RubyViewTransitions).start(info) });
    return { ...fallback, ɵproviders: [...fallback.ɵproviders, own] };
  }
  const viewTransition = create.useValue as CreateViewTransition;
  const beforeActivate: CreateViewTransition = (injector, from, to, uaTransition) =>
    injector.get(RubyViewTransitions).beforeActivate(from, to, !!uaTransition, () => viewTransition(injector, from, to, uaTransition));
  return {
    ...feature,
    ɵproviders: [
      ...feature.ɵproviders.filter((p) => p !== create),
      { provide: create.provide, useValue: beforeActivate },
      { provide: RouteReuseStrategy, useExisting: RubyRouteReuse },
      own,
    ],
  };
}

/**
 * Marks the element around a `<router-outlet>` whose content swaps on navigation. Its content
 * slides in the direction of travel along `x` or `y`; the rest of the page swaps at once. With
 * `morph`, every `rubyTransitionName` element in the region travels to its twin on the new page,
 * one that stays put stays still, and the rest cross-fades in place. With nested outlets, the
 * region nearest the route that changed is the one that moves; a named outlet works too.
 *
 *   <main rubyRouteTransition><router-outlet /></main>
 */
@Directive({ selector: '[rubyRouteTransition]' })
export class RubyRouteTransition {
  private readonly transitions = inject(RubyViewTransitions);
  /**
   * `x` for tab-like siblings, `y` for a vertical list of pages, `morph` for one page rearranged
   * into another. Unset, `provideRuby({ transitions: { defaultAxis } })` decides, else `x`.
   */
  readonly mode = input<RubyRouteTransitionMode, RubyRouteTransitionMode | ''>(this.transitions.defaultAxis, {
    alias: 'rubyRouteTransition',
    transform: (v) => v || this.transitions.defaultAxis,
  });
  private readonly outlet = contentChild(RouterOutlet);

  constructor() {
    const el: HTMLElement = inject(ElementRef).nativeElement;
    const level = inject(ActivatedRoute).pathFromRoot.length;
    const outlet = () => this.outlet()?.name ?? PRIMARY_OUTLET;
    inject(DestroyRef).onDestroy(this.transitions.addRegion({ el, level, mode: this.mode, outlet }));
  }
}

/**
 * A shared element: elements with the same key on the old and the new page morph into each other
 * (a card into its detail page, a list row into its page). The name is set only during the
 * transition, so keys may repeat across pages. The element the user clicked is the one that
 * morphs, and going back morphs the pair in reverse.
 *
 *   <a rubyTransitionName="project-{{ p.id }}" [routerLink]="p.id">…</a>
 */
@Directive({ selector: '[rubyTransitionName]' })
export class RubyTransitionName implements OnInit {
  /** Key shared by the matching elements on both pages. */
  readonly key = input.required<string>({ alias: 'rubyTransitionName' });
  private readonly transitions = inject(RubyViewTransitions);
  private readonly destroyRef = inject(DestroyRef);
  private readonly holder: Holder = { el: inject(ElementRef).nativeElement, key: this.key };

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    // Capture phase: a routerLink inside starts navigating before the click bubbles up here.
    const arm = () => this.transitions.arm(this.holder);
    this.holder.el.addEventListener('click', arm, { capture: true });
    this.destroyRef.onDestroy(() => this.holder.el.removeEventListener('click', arm, { capture: true }));
  }

  ngOnInit(): void {
    // Here, not in the constructor: joining a running morph needs the key input.
    this.destroyRef.onDestroy(this.transitions.addHolder(this.holder));
  }
}

export const RubyViewTransitionImports = [RubyRouteTransition, RubyTransitionName] as const;
