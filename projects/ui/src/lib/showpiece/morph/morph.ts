import { inject } from '@angular/core';
import { RU_BOUNCE, RU_DURATION, RuMotion, RuSpring } from '../../foundations/motion/motion';
import { RuDrawable, RuShapeAnimator } from '../../foundations/shape/animator';

/** A box in viewport pixels with its four corner radii (top-left, top-right, bottom-right, bottom-left). */
export interface RuBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly radii: readonly [number, number, number, number];
}

const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** The element's viewport box, with one radius on every corner (default: its computed top-left radius). */
export function boxOf(el: Element, radius?: number): RuBox {
  const r = el.getBoundingClientRect();
  const R = radius ?? Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, r.width / 2, r.height / 2);
  return { x: r.left, y: r.top, width: r.width, height: r.height, radii: [R, R, R, R] };
}

/** The box `p` of the way from `a` to `b`. Springs overshoot past 1; sizes and radii never go negative. */
export function mixBox(a: RuBox, b: RuBox, p: number): RuBox {
  const width = Math.max(0, mix(a.width, b.width, p));
  const height = Math.max(0, mix(a.height, b.height, p));
  const cap = Math.min(width, height) / 2;
  const radii = a.radii.map((r, i) => Math.min(cap, Math.max(0, mix(r, b.radii[i], p)))) as unknown as RuBox['radii'];
  return { x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), width, height, radii };
}

/** `box` relative to `origin`'s top-left corner. */
export function boxIn(box: RuBox, origin: RuBox): RuBox {
  return { ...box, x: box.x - origin.x, y: box.y - origin.y };
}

/**
 * Writes a box as `left/top/width/height/border-radius`. The shape engine reads the radius back,
 * so a shaped element keeps its G2 corners at every size along the way.
 */
export function placeBox(el: HTMLElement, box: RuBox): void {
  const s = el.style;
  s.left = `${box.x}px`;
  s.top = `${box.y}px`;
  s.width = `${box.width}px`;
  s.height = `${box.height}px`;
  s.borderRadius = box.radii.map((r) => `${r}px`).join(' ');
}

/**
 * How far a morph has gone: 0 is the trigger, 1 the open surface. It springs (keeping its velocity
 * when reversed mid-flight, so an interrupted open folds back smoothly) and runs its frames in the
 * shared shape loop, so shaped surfaces redraw in the same frame as the boxes move. Call it in an
 * injection context. At Instant every move lands at once.
 *
 *   private readonly morph = injectMorph();
 *   this.morph.to(1, (p) => placeBox(shell, mixBox(from, to, p)), () => [shape], () => focus());
 */
export function injectMorph(bounce: number = RU_BOUNCE.bouncy, base: number = RU_DURATION.morph) {
  const animator = inject(RuShapeAnimator);
  const motion = inject(RuMotion);
  const spring = new RuSpring(0, bounce);
  let stop: (() => void) | null = null;
  let settle: (() => void) | null = null;

  return {
    get target(): number {
      return spring.target;
    },
    /** The current progress. */
    value: (): number => spring.at(performance.now()),
    /**
     * Springs to `target`. `frame(p)` writes styles every frame (writes only), then `shapes()` redraw
     * in the same batch; `done` runs once the spring rests. A new call replaces the frame and done.
     */
    to(target: number, frame: (p: number) => void, shapes: () => Iterable<RuDrawable>, done?: () => void): void {
      spring.to(target, motion.ms(base), performance.now());
      settle = done ?? null;
      stop?.();
      stop = animator.drive((now) => {
        frame(spring.at(now));
        if (!spring.settled(now)) return true;
        stop = null;
        const finish = settle;
        settle = null;
        // After this frame's paint, so `done` sees the final layout.
        if (finish) queueMicrotask(finish);
        return false;
      }, shapes);
    },
    /** Stops the frames without finishing (on destroy). */
    cancel(): void {
      stop?.();
      stop = null;
      settle = null;
    },
  };
}

export type RuMorph = ReturnType<typeof injectMorph>;
