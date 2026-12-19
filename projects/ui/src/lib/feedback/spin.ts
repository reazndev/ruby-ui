import { DestroyRef, effect, type ElementRef, inject, untracked } from '@angular/core';

import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';

const PERIOD = 800;

/** How far through its turn a spin is, in degrees. */
const angleOf = (anim: Animation) => (anim.effect?.getComputedTiming().progress ?? 0) * 360;

/**
 * Spins an element while `active()` is true and, when it turns false, eases it forward to the
 * upright position instead of snapping back. A speed change mid-spin changes the period in place.
 * Nothing turns at Instant. Call in an injection context.
 */
export function spinWhile(
  target: () => ElementRef<Element> | undefined,
  active: () => boolean,
): void {
  const motion = inject(RubyMotion);
  let anim: Animation | undefined;

  effect(() => {
    const el = target()?.nativeElement;
    const on = active() && !motion.instant();
    const period = motion.ms(PERIOD);
    if (!el) {
      return;
    }
    untracked(() => {
      if (on && !anim) {
        anim = el.animate([{ rotate: '0deg' }, { rotate: '360deg' }], {
          duration: period,
          iterations: Infinity,
        });
        return;
      }
      if (on && anim) {
        // Keep the angle: only the time per turn changes.
        const at = angleOf(anim) / 360;
        anim.effect?.updateTiming({ duration: period });
        anim.currentTime = at * period;
        return;
      }
      if (!anim) {
        return;
      }
      const angle = angleOf(anim);
      anim.cancel();
      anim = undefined;
      const duration = motion.ms(RUBY_DURATION.morph);
      if (duration !== 0) {
        el.animate([{ rotate: `${angle}deg` }, { rotate: '360deg' }], {
          duration,
          easing: RUBY_EASE.out,
        });
      }
    });
  });

  inject(DestroyRef).onDestroy(() => anim?.cancel());
}
