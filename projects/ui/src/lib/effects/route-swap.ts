import { type DetachedRouteHandle, PRIMARY_OUTLET } from '@angular/router';

import { cancelAnimations } from '../foundations/dom';
import { RUBY_EASE } from '../foundations/motion/easing';
import { motionBlurFilter } from '../foundations/motion/effects';

function detachedHost(handle: DetachedRouteHandle): unknown {
  if (!('componentRef' in handle)) {
    return undefined;
  }
  const ref = handle.componentRef;
  if (ref === null || typeof ref !== 'object' || !('location' in ref)) {
    return undefined;
  }
  const location = ref.location;
  if (typeof location !== 'object' || location === null || !('nativeElement' in location)) {
    return undefined;
  }
  return location.nativeElement;
}

/** Marks the old page while it leaves, so lookups for live regions and outlets skip it. */
const LEAVING = 'data-ruby-route-leaving';
/** How a swap looks: a slide along a region's axis, or a cross-fade in place when there is no region. */
export interface RouteSwapLook {
  /** `sign` is 1 forward, -1 back, 0 to fade in place. `shift` is how far content travels, in px. */
  slide?: { axis: 'x' | 'y'; sign: number; shift: number };
  /** Durations at the current speed. */
  move: number;
  morph: number;
}

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * The `<router-outlet>` that renders the `depth`-th routed component (1 for the app's outlet).
 * Each routed component renders its child outlet inside its own host, which follows its outlet.
 */
function outletAt(doc: Document, depth: number): Element | null {
  let scope: ParentNode = doc;
  let outlet: Element | undefined;
  for (let k = 1; k <= depth; k++) {
    outlet = [...scope.querySelectorAll('router-outlet')].find(
      (o) =>
        (o.getAttribute('name') ?? PRIMARY_OUTLET) === PRIMARY_OUTLET && !o.closest(`[${LEAVING}]`),
    );
    const host = outlet?.nextElementSibling;
    if (!host) {
      return null;
    }
    scope = host;
  }
  return outlet ?? null;
}

const axisPair = (axis: 'x' | 'y', px: number) => (axis === 'x' ? `${px}px 0px` : `0px ${px}px`);

/**
 * @internal One route change animated without a view transition: the router builds the new page
 * at once, and the old page stays on screen as an inert layer in its old box while both animate.
 * The motion matches the view-transition styles in effects.scss frame for frame.
 *
 * Order: `measure` before the router detaches the old page, `take` when it hands the old page
 * over, `play` once the new page is in, and `finish` when the motion ends or a newer swap starts.
 */
export class RouteSwap {
  /** Finds the page that renders at `depth` and measures its box, or null when it can't be shown leaving. */
  static measure(doc: Document, depth: number, look: RouteSwapLook): RouteSwap | null {
    const outlet = outletAt(doc, depth);
    const host = outlet?.nextElementSibling;
    // Angular keeps a comment after the outlet's views; the old page goes right after it.
    const anchor = host?.nextSibling;
    if (!outlet || !(host instanceof HTMLElement) || !(anchor instanceof Comment)) {
      return null;
    }
    // A zero-size marker at the containing block's origin: the old page is placed relative to it,
    // and it shows how far the page scrolls under the old page while it leaves.
    const probe = doc.createElement('span');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText =
      'position:absolute;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none';
    anchor.after(probe);
    const r = host.getBoundingClientRect();
    const p = probe.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) {
      probe.remove();
      return null;
    }
    const box = { top: r.top - p.top, left: r.left - p.left, width: r.width, height: r.height };
    return new RouteSwap(doc, look, outlet, host, probe, box, { top: p.top, left: p.left });
  }
  private handle?: DetachedRouteHandle;
  private release?: () => void;
  private style: string | null = null;
  private readonly animations: Animation[] = [];
  private arriving?: HTMLElement;
  private blur?: string;
  private done = false;

  private constructor(
    private readonly doc: Document,
    private readonly look: RouteSwapLook,
    private readonly outlet: Element,
    private readonly host: HTMLElement,
    private readonly probe: HTMLElement,
    private readonly box: Box,
    /** The probe's viewport position at the start: the old page keeps its place on screen. */
    private readonly origin: { top: number; left: number },
  ) {}

  /** The router detached the old page: keep it on screen, untouchable, where it was. */
  take(handle: DetachedRouteHandle, release: () => void): void {
    const el = this.host;
    if (this.done || detachedHost(handle) !== el) {
      release();
      return;
    }
    this.handle = handle;
    this.release = release;
    this.style = el.getAttribute('style');
    const { top, left, width, height } = this.box;
    Object.assign(el.style, {
      position: 'absolute',
      top: `${top}px`,
      left: `${left}px`,
      width: `${width}px`,
      height: `${height}px`,
      margin: '0',
      boxSizing: 'border-box',
      pointerEvents: 'none',
    });
    el.inert = true;
    el.setAttribute(LEAVING, '');
    this.probe.before(el);
  }

  /** The new page is in: run the leave and arrive motion. */
  play(): void {
    if (this.done || this.animations.length > 0) {
      return;
    }
    if (!this.handle) {
      this.finish();
      return;
    }
    const arriving = this.outlet.nextElementSibling;
    this.arriving =
      arriving instanceof HTMLElement && arriving !== this.host ? arriving : undefined;

    const { slide, move, morph } = this.look;
    if (slide) {
      const ease = RUBY_EASE.io;
      this.leave(
        { opacity: 0, translate: axisPair(slide.axis, -slide.shift * slide.sign) },
        move * 0.75,
        ease,
      );
      this.arrive(
        { opacity: 0, translate: axisPair(slide.axis, slide.shift * slide.sign) },
        move,
        ease,
      );
      if (slide.sign !== 0) {
        this.smear(slide.axis, move);
      }
    } else {
      this.leave({ opacity: 0 }, morph * 0.4, RUBY_EASE.out);
      this.arrive({ opacity: 0 }, move, RUBY_EASE.out);
    }

    // After the router's own work for this navigation (its scroll reset runs in the next frame).
    queueMicrotask(() => this.follow());
    void Promise.all(this.animations.map((a) => a.finished)).then(
      () => this.finish(),
      () => undefined,
    );
  }

  /** Ends the swap now: the new page stays, the old one goes back to the router's strategy. */
  finish(): void {
    if (this.done) {
      return;
    }
    this.done = true;
    cancelAnimations(this.animations);
    this.unblur();
    this.probe.remove();
    if (!this.handle) {
      return;
    }
    const el = this.host;
    el.remove();
    el.inert = false;
    el.removeAttribute(LEAVING);
    if (this.style === null) {
      el.removeAttribute('style');
    } else {
      el.style.cssText = this.style;
    }
    this.release?.();
  }

  private leave(to: Keyframe, duration: number, easing: string): void {
    this.animations.push(this.host.animate([to], { duration, easing, fill: 'forwards' }));
  }

  private arrive(from: Keyframe, duration: number, easing: string): void {
    if (this.arriving) {
      this.animations.push(
        this.arriving.animate([{ ...from, offset: 0 }], { duration, easing, fill: 'backwards' }),
      );
    }
  }

  /** Motion rule 3: both pages smear along the axis of travel, peaking mid-way. */
  private smear(axis: 'x' | 'y', duration: number): void {
    const blur = motionBlurFilter(this.doc, duration, 1.2, axis, () => this.unblur());
    if (blur === null || blur === '') {
      return;
    }
    this.host.style.filter = blur;
    if (this.arriving) {
      this.arriving.style.filter = blur;
    }
    // Read back: the browser stores the url quoted, and cleanup compares against that.
    this.blur = this.host.style.filter;
  }

  private unblur(): void {
    for (const el of [this.host, this.arriving]) {
      if (this.blur === undefined || this.blur === '' || el?.style.filter !== this.blur) {
        continue;
      }
      el.style.filter = '';
      if ((el.getAttribute('style') ?? '') === '') {
        el.removeAttribute('style');
      }
    }
    this.blur = undefined;
  }

  /** Keeps the old page where the user saw it while the page under it scrolls, as a snapshot would. */
  private follow(): void {
    const view = this.doc.defaultView;
    const step = () => {
      if (this.done) {
        return;
      }
      const p = this.probe.getBoundingClientRect();
      this.host.style.top = `${this.box.top - (p.top - this.origin.top)}px`;
      this.host.style.left = `${this.box.left - (p.left - this.origin.left)}px`;
      view?.requestAnimationFrame(step);
    };
    view?.requestAnimationFrame(step);
  }
}
