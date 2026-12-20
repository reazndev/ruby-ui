import { DestroyRef, DOCUMENT, inject, Injectable } from '@angular/core';

import { listen } from '../dom';

/** Something drawn in two passes, so many of them share one layout per frame. */
export interface RubyDrawable {
  /** Reads layout only, and returns the writes that draw the result (null when hidden). */
  measure(): (() => void) | null;
}

interface Driver {
  step(now: number): boolean;
  shapes(): Iterable<RubyDrawable>;
}

/**
 * One animation-frame loop for every shape that redraws while something moves. Each frame runs all
 * drivers' steps first (they write the styles that move things), then measures every shape they
 * name (reads only), then paints them all (writes only). However many shapes and components animate
 * at once, a frame costs one layout and never reads after a write.
 *
 *   const stop = animator.drive((now) => {
 *     item.style.height = `${spring.at(now)}px`;   // write (the first step runs at once)
 *     return !spring.settled(now);                 // keep going?
 *   }, () => [shape]);                             // redrawn after every step
 *
 * Durations belong to the driver; use RubyMotion so they scale with the global speed. At Instant a
 * driver's spring is already settled, so its first frame paints the end state and stops.
 */
@Injectable({ providedIn: 'root' })
export class RubyShapeAnimator {
  private readonly win = inject(DOCUMENT).defaultView;
  private readonly layouts = new Set<RubyDrawable>();
  private refreshLayout = false;
  private readonly drivers = new Set<Driver>();
  private readonly queued = new Set<RubyDrawable>();
  /** Shapes painted by the latest frame, so their ResizeObservers can skip the same redraw. */
  private readonly painted = new Set<RubyDrawable>();
  private frame = 0;
  /** One ResizeObserver for every shape: the shapes to redraw when each element resizes. */
  private observer: ResizeObserver | null = null;
  private readonly watched = new Map<Element, Set<RubyDrawable>>();

  constructor() {
    const fonts = this.win?.document.fonts;
    if (fonts) {
      listen(fonts, 'loadingdone', () => this.redrawAll());
    }
  }

  /** @internal Measure cached positions and radii before drawing the shapes that use them. */
  beforeRedraw(measure: RubyDrawable['measure']): void {
    const layout = { measure };
    this.layouts.add(layout);
    inject(DestroyRef).onDestroy(() => this.layouts.delete(layout));
  }

  /**
   * Redraws `shape` whenever `el` resizes, and once in the next batch (before the next paint).
   * Every resize in a frame is handled in one batch: all shapes measure first, then all paint, so a
   * page of shapes costs one layout instead of one per shape.
   */
  observe(el: Element, shape: RubyDrawable): void {
    const shapes = this.watched.get(el);
    if (shapes) {
      // The observer only reports an element when it starts observing it, so observe it afresh:
      // the new shape draws in the next batch, after layout, instead of forcing one now.
      shapes.add(shape);
      this.observer?.unobserve(el);
      this.observer?.observe(el);
      return;
    }
    if (!this.win) {
      return;
    }
    this.watched.set(el, new Set([shape]));
    this.observer ??= new this.win.ResizeObserver((entries) => {
      const resized = new Set<RubyDrawable>();
      // A shape the animator painted this frame is already up to date.
      for (const entry of entries) {
        this.watched.get(entry.target)?.forEach((s) => this.painted.has(s) || resized.add(s));
      }
      this.paint(resized);
    });
    this.observer.observe(el);
  }

  /** Stops redrawing `shape` when `el` resizes. */
  unobserve(el: Element, shape: RubyDrawable): void {
    const shapes = this.watched.get(el);
    if (shapes?.delete(shape) !== true || Boolean(shapes.size)) {
      return;
    }
    this.watched.delete(el);
    this.observer?.unobserve(el);
  }

  /**
   * Calls `step(now)` every frame until it returns false, redrawing `shapes()` after each step in
   * the shared batch (the last frame included). Returns a function that stops it early.
   *
   * The first step runs at once, so the styles of the starting frame are written before the
   * browser paints whatever state change started the motion (CSS would otherwise show the end
   * state for a frame).
   */
  drive(step: (now: number) => boolean, shapes: () => Iterable<RubyDrawable>): () => void {
    const driver: Driver = { step, shapes };
    const now = this.win?.performance.now() ?? 0;
    if (step(now)) {
      this.drivers.add(driver);
    }
    for (const shape of shapes()) {
      this.queued.add(shape);
    }
    this.schedule();
    return () => this.drivers.delete(driver);
  }

  /** Redraws the shapes in the next frame's batch. */
  queue(...shapes: RubyDrawable[]): void {
    shapes.forEach((s) => this.queued.add(s));
    this.schedule();
  }

  /**
   * Redraws every observed shape in the next batch. A global token such as `--r` or `--smooth`
   * changes the outline without resizing anything, so no ResizeObserver would notice.
   */
  redrawAll(): void {
    if (this.watched.size === 0 && this.layouts.size === 0) {
      return;
    }
    this.refreshLayout = true;
    this.queue(...[...this.watched.values()].flatMap((shapes) => [...shapes]));
  }

  /** Measures every shape (reads only), then paints them all (writes only). */
  private paint(shapes: Iterable<RubyDrawable>): void {
    const paints = Array.from(shapes, (shape) => shape.measure());
    paints.forEach((paint) => paint?.());
  }

  private schedule(): void {
    // jsdom and some test or server windows have no animation frames.
    if (Boolean(this.frame) || typeof this.win?.requestAnimationFrame !== 'function') {
      return;
    }
    // Steps get performance.now(), the same clock springs are started with.
    this.frame = this.win.requestAnimationFrame(() => this.tick(this.win!.performance.now()));
  }

  private tick(now: number): void {
    this.frame = 0;
    if (this.refreshLayout) {
      this.refreshLayout = false;
      this.paint(this.layouts);
    }
    const shapes = new Set(this.queued);
    this.queued.clear();
    // Writes: every driver moves its elements.
    [...this.drivers].forEach((driver) => {
      if (!driver.step(now)) {
        this.drivers.delete(driver);
      }
      for (const shape of driver.shapes()) {
        shapes.add(shape);
      }
    });
    // Reads, then writes.
    this.paint(shapes);
    // ResizeObservers fire after this frame's layout; timers run after it.
    this.painted.clear();
    shapes.forEach((s) => this.painted.add(s));
    this.win?.setTimeout(() => this.painted.clear());
    if (Boolean(this.drivers.size) || Boolean(this.queued.size)) {
      this.schedule();
    }
  }
}
