import { afterNextRender, DestroyRef, inject } from '@angular/core';

import { cancelAnimations, listen } from '../foundations/dom';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';

/** The longest a stagger may take to start its last item, in ms at speed ×1. */
const RUBY_STAGGER_BUDGET = 360;

/** The delay between items (ms at speed ×1): `step`, shortened so the whole run fits the budget. */
export const staggerStep = (step: number, count: number): number =>
  Math.min(step, RUBY_STAGGER_BUDGET / Math.max(1, count - 1));

/** Fades in while rising 12px. */
export const RISE_IN: Keyframe[] = [
  { opacity: 0, transform: 'translateY(12px)' },
  { opacity: 1, transform: 'none' },
];

/** Fades in from a soft blur, barely moving. */
export const BLUR_IN: Keyframe[] = [
  { opacity: 0, transform: 'translateY(4px)', filter: 'blur(6px)' },
  { opacity: 1, transform: 'none', filter: 'blur(0)' },
];

/**
 * Hides `targets` until `host` scrolls into view, then plays `frames` on them once, `step` ms
 * apart (scaled by the motion speed). Long runs close up so the last item starts within
 * `RUBY_STAGGER_BUDGET`. At Instant nothing is hidden. Call it from a constructor.
 */
export function enterOnView(
  host: HTMLElement,
  targets: () => HTMLElement[],
  frames: Keyframe[],
  step: () => number,
): void {
  const motion = inject(RubyMotion);
  const destroyRef = inject(DestroyRef);
  afterNextRender(() => {
    if (motion.instant()) {
      return;
    }
    const items = targets();
    const gap = motion.ms(staggerStep(step(), items.length));
    const anims = items.map((el, i) => {
      const anim = el.animate(frames, {
        duration: motion.ms(RUBY_DURATION.enter * 1.5),
        delay: gap * i,
        easing: RUBY_EASE.out,
        fill: 'backwards',
      });
      anim.pause();
      return anim;
    });
    const io = new IntersectionObserver(
      (entries) => {
        // A busy page can deliver several crossings at once.
        if (destroyRef.destroyed || !entries.some((entry) => entry.isIntersecting)) {
          return;
        }
        io.disconnect();
        anims.forEach((a) => (motion.instant() ? a.cancel() : a.play()));
      },
      // A negative bottom margin leaves the last items hidden at the end of a scroll area.
      { threshold: 0 },
    );
    io.observe(host);
    // Paper has no scrolling: whatever still waits below the fold prints as it is at rest.
    listen(
      window,
      'beforeprint',
      () => {
        io.disconnect();
        cancelAnimations(anims);
      },
      { destroyRef, once: true },
    );
    destroyRef.onDestroy(() => {
      io.disconnect();
      // A paused animation keeps its target on the document timeline even after the page leaves.
      cancelAnimations(anims);
    });
  });
}
