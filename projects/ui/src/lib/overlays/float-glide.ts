import { afterRenderEffect, DestroyRef, ElementRef, inject } from '@angular/core';
import { injectOverlay } from 'ng-primitives/portal';

import { triggerElement } from './trigger-element';
import { RUBY_EASE } from '../foundations/motion/easing';
import { motionBlur } from '../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { nonZeroOr } from '../foundations/numeric';
import { layoutSize } from '../foundations/shape/box';
import { requireElement } from '../foundations/targets';

/** The parts of a float the glide moves: the painted surface, the box that clips its content, and the content. */
export interface FloatGlideParts {
  readonly surface: () => HTMLElement;
  readonly clip: () => HTMLElement;
  readonly body: () => HTMLElement;
}

/** The float shown last: where it sat, a copy of its content and its trigger. */
interface Shown {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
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
function stillCopy(el: HTMLElement): HTMLElement {
  const copy = requireElement(el.cloneNode(true), HTMLElement);
  copy.querySelectorAll('.ruby-indicator').forEach((marker) => marker.remove());
  return copy;
}

/**
 * In a cooldown swap ng-primitives removes the old float at once, but the new one shows only after
 * floating-ui has placed it, a frame or two later. A still copy of the old one bridges that gap, so
 * the glide never starts from an empty frame.
 */
function leaveGhost(host: HTMLElement, at: { left: number; top: number }): HTMLElement {
  const ghost = stillCopy(host);
  ghost.removeAttribute('id');
  ghost.setAttribute('aria-hidden', 'true');
  // The CSS anchor goes away with the old float, so the copy keeps its place by coordinates.
  ghost.removeAttribute('data-ruby-anchored');
  Object.assign(ghost.style, { left: `${at.left}px`, top: `${at.top}px` });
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
  private expiry?: ReturnType<typeof setTimeout>;

  /** Call in the float's constructor; pass the result to `floatMotion` as `enter`. */
  track(parts: FloatGlideParts): (host: HTMLElement) => boolean {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const overlay = injectOverlay();
    const motion = inject(RubyMotion);
    // Remember where this float sits while it is placed; once detached it has no position.
    let placed: { left: number; top: number; width: number; height: number } | null = null;
    afterRenderEffect(() => {
      const { x, y } = overlay.position();
      if (x === undefined || y === undefined) {
        return;
      }
      const [width, height] = layoutSize(host);
      placed = { left: x, top: y, width, height };
    });
    const trigger = () => triggerElement(overlay.triggerInjector) ?? null;
    inject(DestroyRef).onDestroy(() => {
      if (!placed) {
        return;
      }
      this.last?.ghost?.remove();
      clearTimeout(this.expiry);
      this.expiry = setTimeout(() => (this.last = null), 500);
      const body = parts.body();
      const ghost =
        overlay.instantTransition() && !motion.instant() ? leaveGhost(host, placed) : null;
      this.last = {
        ...placed,
        body: stillCopy(body),
        bodyLeft: body.offsetLeft,
        bodyTop: body.offsetTop,
        trigger: trigger(),
        ghost,
      };
    });

    return (h) => {
      const from = this.last;
      this.last = null;
      clearTimeout(this.expiry);
      from?.ghost?.remove();
      if (!from || motion.instant() || !overlay.instantTransition()) {
        return false;
      }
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
function glide(
  host: HTMLElement,
  parts: FloatGlideParts,
  from: Shown,
  to: { x: number; y: number },
  trigger: Element | null,
  duration: number,
): void {
  const dx = from.left - to.x;
  const dy = from.top - to.y;
  const [width, height] = layoutSize(host);
  if (
    Math.abs(dx) < 1 &&
    Math.abs(dy) < 1 &&
    Math.abs(from.width - width) < 1 &&
    Math.abs(from.height - height) < 1
  ) {
    return;
  }
  const easing = RUBY_EASE.io;
  const surface = parts.surface();
  host.style.setProperty('width', `${width}px`);
  host.style.setProperty('height', `${height}px`);
  surface.setAttribute('data-gliding', '');
  surface
    .animate(
      [
        {
          transform: `translate(${dx}px, ${dy}px)`,
          width: `${from.width}px`,
          height: `${from.height}px`,
        },
        { transform: 'none', width: `${width}px`, height: `${height}px` },
      ],
      { duration, easing },
    )
    .finished.finally(() => {
      host.style.removeProperty('width');
      host.style.removeProperty('height');
      surface.removeAttribute('data-gliding');
    })
    .catch((error: unknown) => reportError(error));

  const a = from.trigger?.getBoundingClientRect();
  const b = trigger?.getBoundingClientRect();
  const travel =
    a && b
      ? [
          b.left + b.width / 2 - (a.left + a.width / 2),
          b.top + b.height / 2 - (a.top + a.height / 2),
        ]
      : [-dx, -dy];
  const horizontal = Math.abs(travel[0]) >= Math.abs(travel[1]);
  const dir = nonZeroOr(Math.sign(horizontal ? travel[0] : travel[1]), 1);
  const shift = (n: number) => (horizontal ? `translateX(${n}px)` : `translateY(${n}px)`);
  const out = from.body;
  out.classList.add('ruby-glide-out');
  Object.assign(out.style, { left: `${from.bodyLeft}px`, top: `${from.bodyTop}px` });
  parts.clip().append(out);
  out
    .animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: shift(-12 * dir), opacity: 0 },
      ],
      {
        duration: duration * 0.75,
        easing,
        fill: 'forwards',
      },
    )
    .finished.then(
      () => out.remove(),
      () => out.remove(),
    );
  parts.body().animate(
    [
      { transform: shift(12 * dir), opacity: 0 },
      { transform: 'none', opacity: 1 },
    ],
    { duration, easing },
  );
  motionBlur(host, duration, Math.min(1.8, Math.hypot(dx, dy) / 40), horizontal ? 'x' : 'y');
}
