// Gesture helpers shared by drags in the library (carousel, sheets). Internal: not exported.

import type { Easing } from './easing';

/** Targets a press never drags from, so text in them can still be selected. */
export const NO_DRAG = 'input, textarea, select, [contenteditable], [data-no-drag]';

/**
 * A drag past the end of its range, damped like a rubber band: it follows the pointer less the
 * further it goes and never travels more than `limit` px. `over` is the undamped distance past the end.
 */
export function rubberBand(over: number, limit: number): number {
  if (limit <= 0) {
    return 0;
  }
  const reach = (1 - 1 / ((Math.abs(over) * 0.55) / limit + 1)) * limit;
  return Math.sign(over) * reach;
}

/** The undamped distance behind a rubber band drawn at `band`, so a drag can pick it up where it is. */
export function undoRubberBand(band: number, limit: number): number {
  const reach = Math.abs(band);
  return reach < limit ? (Math.sign(band) * reach * limit) / ((limit - reach) * 0.55) : 0;
}

/** Samples older than this (ms) say nothing about how fast a drag is let go. */
const SAMPLE_WINDOW = 90;

/**
 * Speed (px/ms) along one axis of a drag let go at `release`, over its recent `[time, position]`
 * samples. A pointer that holds still sends no moves, so a drag that rested before the release has
 * no recent samples and no speed.
 */
export function dragVelocity(
  samples: ReadonlyArray<readonly [number, number]>,
  release: number,
): number {
  const recent = samples.filter(([t]) => release - t < SAMPLE_WINDOW);
  if (recent.length < 2) {
    return 0;
  }
  const [t0, p0] = recent[0];
  const [t1, p1] = recent[recent.length - 1];
  return t1 > t0 ? (p1 - p0) / (t1 - t0) : 0;
}

/** How far an element is moved from its place on screen right now, even in the middle of a transition. */
export function drawnTranslate(el: Element): { x: number; y: number } {
  const { m41, m42 } = new DOMMatrixReadOnly(getComputedStyle(el).transform);
  return { x: m41, y: m42 };
}

/**
 * Runs `apply` with eased progress 0..1 every frame for `duration` ms and returns a canceller.
 * At Instant (`duration` 0) it applies the end at once.
 */
export function tween(
  duration: number,
  ease: Easing,
  apply: (p: number) => void,
  done?: () => void,
): () => void {
  if (duration <= 0) {
    apply(1);
    done?.();
    return () => undefined;
  }
  const t0 = performance.now();
  let raf = 0;
  let stopped = false;
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / duration);
    apply(ease(t));
    // apply() may have cancelled the tween.
    if (stopped) {
      return;
    }
    if (t < 1) {
      raf = requestAnimationFrame(step);
    } else {
      raf = 0;
      done?.();
    }
  };
  raf = requestAnimationFrame(step);
  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
  };
}
