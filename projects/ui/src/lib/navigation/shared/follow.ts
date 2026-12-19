import { DestroyRef, inject } from '@angular/core';

import { type RubyDrawable, RubyShapeAnimator } from '../../foundations/shape/animator';

const moving = (el: Element | null | undefined) =>
  el?.getAnimations().some((a) => a.playState === 'running') === true;

/**
 * Returns a function that redraws `shape` every frame, in the shared animator batch, while any of
 * `movers` animates (a sliding indicator used as the shape's target, a panel resizing), so a join
 * or bump travels with them instead of jumping. Each call restarts the loop and paints at least
 * three frames, which catches transitions that start in the same frame. Call it in an injection
 * context; the loop stops when the caller is destroyed.
 */
export function shapeFollower(
  shape: () => RubyDrawable,
  movers: () => ReadonlyArray<Element | null | undefined>,
): () => void {
  const animator = inject(RubyShapeAnimator);
  let stop: (() => void) | null = null;
  inject(DestroyRef).onDestroy(() => stop?.());
  return () => {
    stop?.();
    let frames = 0;
    stop = animator.drive(
      () => ++frames <= 3 || movers().some(moving),
      () => [shape()],
    );
  };
}
