import { DestroyRef, ElementRef, afterRenderEffect, inject } from '@angular/core';
import { injectOverlay } from 'ng-primitives/portal';
import { layoutSize } from '../foundations/shape/box';
import { RUBY_DURATION, RUBY_EASE, RubyMotion } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';
import type { ArrowState, GlideArrow } from './arrow';

/** The parts of a float the glide moves: the painted surface, the box that clips its content, and the content. */
export interface FloatGlideParts {
  readonly arrow?: GlideArrow;
  readonly surface: () => HTMLElement;
  readonly clip: () => HTMLElement;
  readonly body: () => HTMLElement;
}

// The host can include space for an arrow or have a width of its own.
function surfaceBox(surface: HTMLElement, x: number, y: number) {
  const [width, height] = layoutSize(surface);
  return { left: x + surface.offsetLeft, top: y + surface.offsetTop, width, height };
}

/** The float shown last, its content and its trigger. */
interface Shown extends ReturnType<typeof surfaceBox> {
  readonly arrow: ArrowState | null;
  readonly body: HTMLElement;
  /** Where the content sat in its clip, so its copy leaves from the same spot. */
  readonly bodyLeft: number;
  readonly bodyTop: number;
  readonly trigger: Element | null;
  /** A still copy left in its place until the next float is placed (see `leaveGhost`). */
  readonly ghost: HTMLElement | null;
}

/**
 * A copy of a float's content without its hover marker. The marker shows where the pointer was,
 * and at the swap it is caught mid-animation, so a copy would show it as a stray sliver.
 */
function stillCopy<T extends HTMLElement>(el: T): T {
  const copy = el.cloneNode(true) as T;
  copy.querySelectorAll('.ruby-indicator').forEach((marker) => marker.remove());
  return copy;
}

/**
 * In a cooldown swap ng-primitives removes the old float at once, but the new one shows only after
 * floating-ui has placed it, a frame or two later. A still copy of the old one bridges that gap, so
 * the glide never starts from an empty frame.
 */
function leaveGhost(host: HTMLElement): HTMLElement {
  const ghost = stillCopy(host);
  ghost.removeAttribute('id');
  ghost.setAttribute('aria-hidden', 'true');
  host.ownerDocument.body.append(ghost);
  // Nothing may follow (the pointer left the group), so it never outlives a short swap.
  setTimeout(() => ghost.remove(), 300);
  return ghost;
}

/**
 * One box for a kind of float: when a float replaces the previous one within ng-primitives'
 * cooldown (moving between tooltip triggers, or between breadcrumbs that list their siblings), it
 * glides over from the old one instead of closing one and opening another. Position and size ease
 * from the old box to the new one and the content swaps in the direction the pointer travelled.
 *
 * Create one per kind of float and wire each float in its constructor:
 *
 *   const glide = new RubyFloatGlide();
 *   floatMotion({ enter: glide.track({ surface, clip, body }) });
 *
 * Floats without a cooldown never swap instantly, so they open and close as usual.
 */
export class RubyFloatGlide {
  private last: Shown | null = null;

  /** Call in the float's constructor; pass the result to `floatMotion` as `enter`. */
  track(parts: FloatGlideParts): (host: HTMLElement) => boolean {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const overlay = injectOverlay();
    const motion = inject(RubyMotion);
    // Remember where this float sits while it is placed; once detached it has no position.
    let placed: ReturnType<typeof surfaceBox> | null = null;
    afterRenderEffect(() => {
      const { x, y } = overlay.position();
      if (x === undefined || y === undefined) return;
      placed = surfaceBox(parts.surface(), x, y);
    });
    const trigger = () => overlay.triggerInjector.get(ElementRef, null)?.nativeElement ?? null;
    inject(DestroyRef).onDestroy(() => {
      if (!placed) return;
      this.last?.ghost?.remove();
      const body = parts.body();
      const ghost = overlay.instantTransition() && !motion.instant() ? leaveGhost(host) : null;
      this.last = {
        ...placed,
        arrow: parts.arrow?.current ?? null,
        body: stillCopy(body),
        bodyLeft: body.offsetLeft,
        bodyTop: body.offsetTop,
        trigger: trigger(),
        ghost,
      };
    });

    return (h) => {
      const from = this.last;
      from?.ghost?.remove();
      if (!from || motion.instant() || !overlay.instantTransition()) return false;
      const { x = 0, y = 0 } = overlay.position();
      glide(h, parts, from, { x, y }, trigger(), motion.ms(RUBY_DURATION.move));
      return true;
    };
  }
}

/**
 * The host stays at its final size, so floating-ui keeps it put; the surface inside grows from the
 * old box to the new one, and `data-gliding` lets the float clip its content to it meanwhile.
 */
function glide(host: HTMLElement, parts: FloatGlideParts, from: Shown, to: { x: number; y: number }, trigger: Element | null, duration: number): void {
  const surface = parts.surface();
  const { left, top, width, height } = surfaceBox(surface, to.x, to.y);
  const dx = from.left - left;
  const dy = from.top - top;
  if (!parts.arrow && Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(from.width - width) < 1 && Math.abs(from.height - height) < 1) return;
  const easing = RUBY_EASE.io;
  const [hostWidth, hostHeight] = layoutSize(host);
  const original = { width: host.style.width, height: host.style.height };
  host.style.width = `${hostWidth}px`;
  host.style.height = `${hostHeight}px`;
  surface.setAttribute('data-gliding', '');
  const motion = surface.animate(
    [
      { transform: `translate(${dx}px, ${dy}px)`, width: `${from.width}px`, height: `${from.height}px` },
      { transform: 'none', width: `${width}px`, height: `${height}px` },
    ],
    { duration, easing },
  );
  parts.arrow?.start(from.arrow, motion, duration);
  const restore = () => {
    Object.assign(host.style, original);
    surface.removeAttribute('data-gliding');
  };
  motion.finished.then(restore, restore);

  const a = from.trigger?.getBoundingClientRect();
  const b = trigger?.getBoundingClientRect();
  const travel = a && b ? [b.left + b.width / 2 - (a.left + a.width / 2), b.top + b.height / 2 - (a.top + a.height / 2)] : [-dx, -dy];
  const horizontal = Math.abs(travel[0]) >= Math.abs(travel[1]);
  const dir = Math.sign(horizontal ? travel[0] : travel[1]) || 1;
  const shift = (n: number) => (horizontal ? `translateX(${n}px)` : `translateY(${n}px)`);
  const out = from.body;
  out.classList.add('ruby-glide-out');
  Object.assign(out.style, { left: `${from.bodyLeft}px`, top: `${from.bodyTop}px` });
  parts.clip().append(out);
  out
    .animate([{ transform: 'none', opacity: 1 }, { transform: shift(-12 * dir), opacity: 0 }], {
      duration: duration * 0.75,
      easing,
      fill: 'forwards',
    })
    .finished.then(() => out.remove(), () => out.remove());
  parts.body().animate([{ transform: shift(12 * dir), opacity: 0 }, { transform: 'none', opacity: 1 }], { duration, easing });
  motionBlur(host, duration, Math.min(1.8, Math.hypot(dx, dy) / 40), horizontal ? 'x' : 'y');
}
