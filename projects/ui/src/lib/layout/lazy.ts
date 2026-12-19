import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  type ComponentRef,
  DestroyRef,
  Directive,
  DOCUMENT,
  inject,
  Injectable,
  Injector,
  input,
  NgZone,
  numberAttribute,
  type OnInit,
  PLATFORM_ID,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';

import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { isNonZero } from '../foundations/numeric';
import { requireElement } from '../foundations/targets';
import { nonEmpty } from '../foundations/text';
import { withFallback } from '../foundations/with-fallback';
import { RubyScrollRoot } from '../services/scroll-root';

/** Most rendering per task, in ms: a click or key press never waits longer behind the queue. */
const SLICE_MS = 5;
/** Units this close to the visible part of their scroller jump the queue. */
const AHEAD = '100% 0px';

/** One `*rubyLazy` template, as the queue sees it. */
interface LazyUnit {
  /** The placeholder that holds the unit's place until it renders. */
  readonly box: HTMLElement;
  readonly key: () => string;
  readonly estimate: () => number;
  /** Swaps the placeholder for the template and returns the rendered elements. */
  readonly render: () => Element[];
  /** The key its measured height is remembered under. */
  storeKey?: string;
  remember(key: string): void;
  /** The rendered elements, measured while they stay on the page. */
  nodes?: Element[];
  /** Within `AHEAD` of the visible area. */
  near?: boolean;
  /** On screen now, so it fades in instead of popping in. */
  seen?: boolean;
}

/** A rendered unit and its top-level elements. */
type Rendered = readonly [LazyUnit, Element[]];

interface PostTaskScheduler {
  postTask(
    callback: () => void,
    options: { priority: 'user-visible' | 'background' },
  ): Promise<void>;
}

/** Runs `callback` in its own task, after higher priority work such as input and rendering. */
function postTask(callback: () => void, urgent: boolean): void {
  const scheduler = (globalThis as { scheduler?: PostTaskScheduler }).scheduler;
  if (scheduler?.postTask) {
    scheduler
      .postTask(callback, { priority: urgent ? 'user-visible' : 'background' })
      .catch((error: unknown) => reportError(error));
  } else if (!urgent && typeof requestIdleCallback === 'function') {
    requestIdleCallback(callback, { timeout: 500 });
  } else {
    setTimeout(callback);
  }
}

const byDocumentOrder = (a: LazyUnit, b: LazyUnit) =>
  isNonZero(a.box.compareDocumentPosition(b.box) & Node.DOCUMENT_POSITION_PRECEDING) ? 1 : -1;

/** Height from the top of the highest element to the bottom of the lowest. */
function extent(nodes: Element[]): number {
  const rects = nodes
    .map((node) => node.getBoundingClientRect())
    .filter((rect) => rect.width !== 0 || rect.height !== 0);
  return rects.length > 0
    ? Math.max(...rects.map((r) => r.bottom)) - Math.min(...rects.map((r) => r.top))
    : 0;
}

/** Holds a lazy unit's place: reserved height, no content, never picked as a scroll anchor. */
@Component({
  selector: 'ruby-lazy-placeholder',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', style: 'display: block; width: 100%; overflow-anchor: none' },
})
class RubyLazyPlaceholder {}

/** Renders the lazy units of every page: visible ones at once, the rest top to bottom in short tasks. */
@Injectable({ providedIn: 'root' })
class RubyLazyQueue {
  private readonly doc = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly injector = inject(Injector);
  private readonly motion = inject(RubyMotion);
  private readonly scrollRoot = inject(RubyScrollRoot);
  /** On the server, and in browsers without IntersectionObserver, templates render at once. */
  readonly enabled =
    isPlatformBrowser(inject(PLATFORM_ID)) && typeof IntersectionObserver === 'function';

  /** Units added since the last render; they settle together once the page around them is laid out. */
  private fresh: LazyUnit[] = [];
  /** Units waiting to render; `first()` takes them in document order. */
  private pending: LazyUnit[] = [];
  private readonly units = new WeakMap<Element, LazyUnit>();
  /** Measured heights, so a page visited before reserves the right space (scroll restoration). */
  private readonly heights = new Map<string, number>();
  private readonly observers = new WeakMap<Element | Document, IntersectionObserver[]>();
  private readonly observing = new WeakMap<Element, IntersectionObserver[]>();
  /** Keeps each rendered unit's height current, so it matches the page as the user last saw it. */
  private resizes?: ResizeObserver;
  private readonly owners = new WeakMap<Element, LazyUnit>();
  private scheduled = false;

  /** Called once the unit's inputs are set: it reserves its height right away, before any layout. */
  add(unit: LazyUnit): void {
    if (this.fresh.length === 0) {
      afterNextRender(
        { earlyRead: () => this.due(), write: (due) => this.settle(due) },
        { injector: this.injector },
      );
    }
    // Registration order repeats on every visit, so it keys units without a key of their own.
    // Keyed units do not count: they may come and go with data (an API table once it loads).
    const key = nonEmpty(unit.key()) ?? `#${this.fresh.filter((u) => u.key() === '').length}`;
    unit.remember(`${this.doc.location.pathname} ${key}`);
    unit.box.style.setProperty(
      'height',
      `${this.heights.get(unit.storeKey!) ?? unit.estimate()}px`,
    );
    this.fresh.push(unit);
    this.units.set(unit.box, unit);
  }

  remove(unit: LazyUnit): void {
    this.fresh = this.fresh.filter((u) => u !== unit);
    this.pending = this.pending.filter((u) => u !== unit);
    this.observing.get(unit.box)?.forEach((o) => o.unobserve(unit.box));
    this.observing.delete(unit.box);
  }

  /** The unit left the page: its last measured height stays remembered. */
  destroy(unit: LazyUnit): void {
    this.remove(unit);
    unit.nodes?.forEach((node) => this.resizes?.unobserve(node));
  }

  /**
   * The new units that would show in the first paint, read in the same layout as the library's
   * other measurements. With a #fragment target that is everything above the target, the target
   * and one screen below it, so the jump lands on finished content.
   */
  private due(): Set<LazyUnit> {
    const target = this.fragmentTarget();
    const screen = target ? this.screenOf(target) : null;
    const range =
      target && screen
        ? {
            top: -Infinity,
            bottom: target.getBoundingClientRect().top + screen.bottom - screen.top,
          }
        : null;
    return new Set(
      this.fresh.filter((unit) => {
        const rect = unit.box.getBoundingClientRect();
        const { top, bottom } = range ?? this.screenOf(unit.box);
        // No width: not laid out (nested in a unit not rendered yet, or inside display: none).
        return rect.width > 0 && rect.top < bottom && rect.bottom >= top;
      }),
    );
  }

  /** Renders the due units, and the units nested in them, before the first paint; queues the rest. */
  private settle(due: Set<LazyUnit>): void {
    const batch = this.fresh;
    this.fresh = [];
    const done = this.zone.run(() =>
      this.renderTree(
        batch.filter((unit) => due.has(unit)),
        batch,
      ),
    );
    this.remember(done);
    const rest = batch.filter((unit) => !done.some(([u]) => u === unit));
    if (rest.length === 0) {
      return;
    }
    this.pending.push(...rest);
    this.zone.runOutsideAngular(() => rest.forEach((unit) => this.observe(unit)));
    this.schedule(true);
  }

  /** Renders `units` and the waiting units nested in them, which their rendering just attached. */
  private renderTree(units: LazyUnit[], pending: LazyUnit[]): Rendered[] {
    let waiting = pending;
    const done: Rendered[] = [];
    for (let next = units; next.length > 0;) {
      const nodes = next.flatMap((unit) => {
        const rendered = unit.render();
        done.push([unit, rendered]);
        return rendered;
      });
      waiting = waiting.filter((unit) => !next.includes(unit));
      next = waiting.filter((unit) => nodes.some((node) => node.contains(unit.box)));
    }
    return done;
  }

  /** Queues the next slice. The first one after new units waits a frame, so it never delays that paint. */
  private schedule(afterPaint = false): void {
    if (this.scheduled) {
      return;
    }
    this.scheduled = true;
    const run = () =>
      postTask(
        () => {
          this.scheduled = false;
          this.slice();
        },
        this.pending.some((unit) => unit.seen === true || unit.near === true),
      );
    this.zone.runOutsideAngular(() => (afterPaint ? requestAnimationFrame(run) : run()));
  }

  /** Renders units for up to SLICE_MS: the ones on screen first, then the ones near it, then top to bottom. */
  private slice(): void {
    const end = performance.now() + SLICE_MS;
    const done: Rendered[] = [];
    const duration = this.motion.ms(RUBY_DURATION.enter);
    this.zone.run(() => {
      do {
        const unit =
          this.first((u) => u.seen === true) ??
          this.first((u) => u.near === true) ??
          this.first(() => true) ??
          this.pending.at(0);
        if (!unit) {
          break;
        }
        const tree = this.renderTree([unit], this.pending);
        tree.forEach(([u]) => this.remove(u));
        done.push(...tree);
        // Only content seen as a placeholder fades in; below the fold it is simply there.
        if (unit.seen === true && Boolean(duration)) {
          tree[0][1].forEach((node) =>
            node.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: RUBY_EASE.out }),
          );
        }
      } while (performance.now() < end);
    });
    this.remember(done);
    if (this.pending.length > 0) {
      this.schedule();
    }
  }

  /** The first waiting unit in document order that passes `test`; units nested in one not rendered yet are skipped. */
  private first(test: (unit: LazyUnit) => boolean): LazyUnit | undefined {
    const placed = this.pending.filter((unit) => unit.box.isConnected && test(unit));
    return placed.length > 0
      ? placed.reduce((a, b) => (byDocumentOrder(a, b) < 0 ? a : b))
      : undefined;
  }

  private remember(done: Rendered[]): void {
    this.resizes ??= new ResizeObserver((entries) => {
      // Layout is current inside the callback, so measuring here costs no extra layout.
      new Set(entries.map((entry) => this.owners.get(entry.target))).forEach((unit) => {
        if (!unit?.nodes) {
          return;
        }
        this.heights.delete(unit.storeKey!);
        this.heights.set(unit.storeKey!, extent(unit.nodes));
        if (this.heights.size > 512) {
          this.heights.delete(this.heights.keys().next().value!);
        }
      });
    });
    for (const [unit, nodes] of done) {
      unit.nodes = nodes;
      nodes.forEach((node) => {
        this.owners.set(node, unit);
        this.resizes!.observe(node);
      });
    }
  }

  /** Two observers per scroller: one pulls units forward as they come near, one tracks what shows. */
  private observe(unit: LazyUnit): void {
    const root = this.rootOf(unit.box);
    let observers = this.observers.get(root ?? this.doc);
    if (!observers) {
      const near = new IntersectionObserver(
        (entries) => {
          let pulled = false;
          for (const entry of entries) {
            const u = this.units.get(entry.target);
            if (!u) {
              continue;
            }
            u.near = entry.isIntersecting;
            pulled ||= u.near;
          }
          if (pulled) {
            this.schedule();
          }
        },
        { root, rootMargin: AHEAD },
      );
      const seen = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const u = this.units.get(entry.target);
            if (u) {
              u.seen = entry.isIntersecting;
            }
          }
        },
        { root },
      );
      observers = [near, seen];
      this.observers.set(root ?? this.doc, observers);
    }
    this.observing.set(unit.box, observers);
    observers.forEach((o) => o.observe(unit.box));
  }

  /** The sidebar's panel when it scrolls the unit, otherwise null for the window. */
  private rootOf(el: Element): HTMLElement | null {
    const panel = this.scrollRoot.panel();
    return panel?.contains(el) === true ? panel : null;
  }

  /** The visible part of the scroller that holds `el`, in viewport coordinates. */
  private screenOf(el: Element): { top: number; bottom: number } {
    const height = this.doc.defaultView?.innerHeight ?? 0;
    const root = this.rootOf(el)?.getBoundingClientRect();
    return { top: Math.max(0, root?.top ?? 0), bottom: Math.min(height, root?.bottom ?? height) };
  }

  private fragmentTarget(): HTMLElement | null {
    const hash = this.doc.location.hash.slice(1);
    if (hash === '') {
      return null;
    }
    return withFallback(
      () => {
        return this.doc.getElementById(decodeURIComponent(hash));
      },
      () => {
        return null;
      },
    );
  }
}

/**
 * Creates its template only once it is on screen or the browser has time, so a long page paints
 * its first screen without building the rest. Content on screen when the page opens renders before
 * the first paint; the rest renders top to bottom in short tasks after it, and content scrolled
 * near jumps the queue. A `#fragment` in the URL renders everything up to its target first.
 *
 *   <ng-container *rubyLazy>…</ng-container>
 *   <section *rubyLazy="480; key: 'pricing'">…</section>
 *
 * Until then a placeholder holds the content's place: the given height in px on the first visit,
 * the measured height after that. The height is remembered under the page path and the template's
 * place on the page; give a `key` when the same template sits on pages that share a path. Text not
 * yet rendered is missing from find in page for that moment.
 */
@Directive({ selector: '[rubyLazy]' })
export class RubyLazy implements OnInit {
  /** Height in px to reserve until the content has been measured once. */
  readonly height = input(0, {
    alias: 'rubyLazy',
    transform: (value: unknown) => numberAttribute(value, 0),
  });
  /** The key the measured height is remembered under. */
  readonly key = input('', { alias: 'rubyLazyKey' });

  private readonly queue = inject(RubyLazyQueue);
  private readonly container = inject(ViewContainerRef);
  private readonly template = inject(TemplateRef);
  private placeholder: ComponentRef<RubyLazyPlaceholder> | null = null;
  private readonly unit: LazyUnit | null = null;

  constructor() {
    if (!this.queue.enabled) {
      this.container.createEmbeddedView(this.template);
      return;
    }
    this.placeholder = this.container.createComponent(RubyLazyPlaceholder);
    const unit: LazyUnit = {
      remember(key) {
        this.storeKey = key;
      },
      box: requireElement(this.placeholder.location.nativeElement, HTMLElement),
      key: this.key,
      estimate: this.height,
      render: () => this.render(),
    };
    this.unit = unit;
    inject(DestroyRef).onDestroy(() => this.queue.destroy(unit));
  }

  /** Inputs are set by now, so the placeholder can take its height before anything is laid out. */
  ngOnInit(): void {
    if (this.unit) {
      this.queue.add(this.unit);
    }
  }

  private render(): Element[] {
    this.placeholder?.destroy();
    this.placeholder = null;
    const view = this.container.createEmbeddedView(this.template);
    view.detectChanges();
    return view.rootNodes.filter((node): node is Element => node instanceof Element);
  }
}
