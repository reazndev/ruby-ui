// Gesture helpers shared by drags in the library (carousel, sheets). Internal: not exported.

import type { Easing } from './easing';

/**
 * A drag past the end of its range, damped like a rubber band: it follows the pointer less the
 * further it goes and never travels more than `limit` px. `over` is the undamped distance past the end.
 */
export function rubberBand(over: number, limit: number): number {
  const reach = (1 - 1 / ((Math.abs(over) * 0.55) / limit + 1)) * limit;
  return Math.sign(over) * reach;
}

/** Speed (px/ms) along one axis over the recent `[time, position]` samples of a drag. */
export function dragVelocity(samples: readonly (readonly [number, number])[]): number {
  const [t0, p0] = samples[0];
  const [t1, p1] = samples[samples.length - 1];
  return t1 > t0 ? (p1 - p0) / (t1 - t0) : 0;
}

/**
 * Runs `apply` with eased progress 0..1 every frame for `duration` ms and returns a canceller.
 * At Instant (`duration` 0) it applies the end at once.
 */
export function tween(duration: number, ease: Easing, apply: (p: number) => void, done?: () => void): () => void {
  if (!duration) {
    apply(1);
    done?.();
    return () => undefined;
  }
  const t0 = performance.now();
  let raf = 0;
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / duration);
    apply(ease(t));
    if (t < 1) raf = requestAnimationFrame(step);
    else {
      raf = 0;
      done?.();
    }
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}
