import { DestroyRef, afterNextRender, inject } from '@angular/core';
import { RUBY_DURATION, RUBY_EASE, RubyMotion } from '../foundations/motion/motion';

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
 * apart (scaled by the motion speed). At Instant nothing is hidden. Call it from a constructor.
 */
export function enterOnView(host: HTMLElement, targets: () => HTMLElement[], frames: Keyframe[], step: () => number): void {
  const motion = inject(RubyMotion);
  const destroyRef = inject(DestroyRef);
  afterNextRender(() => {
    if (motion.instant()) return;
    const anims = targets().map((el, i) => {
      const anim = el.animate(frames, {
        duration: motion.ms(RUBY_DURATION.enter * 1.5),
        delay: motion.ms(step()) * i,
        easing: RUBY_EASE.out,
        fill: 'backwards',
      });
      anim.pause();
      return anim;
    });
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        anims.forEach((a) => (motion.instant() ? a.cancel() : a.play()));
      },
      // A margin instead of a ratio: a block taller than a few screens never reaches 15% visible.
      { threshold: 0, rootMargin: '0px 0px -15% 0px' },
    );
    io.observe(host);
    destroyRef.onDestroy(() => io.disconnect());
  });
}
