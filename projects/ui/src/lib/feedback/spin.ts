import { DestroyRef, ElementRef, effect, inject, untracked } from '@angular/core';
import { RUBY_DURATION, RUBY_EASE, RubyMotion } from '../foundations/motion/motion';

const PERIOD = 800;

/**
 * Spins an element while `active()` is true and, when it turns false, eases it forward to the
 * upright position instead of snapping back. Nothing turns at Instant. Call in an injection context.
 */
export function spinWhile(target: () => ElementRef<Element> | undefined, active: () => boolean): void {
  const motion = inject(RubyMotion);
  let anim: Animation | undefined;

  effect(() => {
    const el = target()?.nativeElement;
    const on = active() && !motion.instant();
    if (!el) return;
    untracked(() => {
      if (on && !anim) {
        anim = el.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: motion.ms(PERIOD), iterations: Infinity });
        return;
      }
      if (on || !anim) return;
      const period = motion.ms(PERIOD) || PERIOD;
      const angle = (((Number(anim.currentTime) || 0) % period) / period) * 360;
      anim.cancel();
      anim = undefined;
      const duration = motion.ms(RUBY_DURATION.morph);
      if (duration) el.animate([{ rotate: `${angle}deg` }, { rotate: '360deg' }], { duration, easing: RUBY_EASE.out });
    });
  });

  inject(DestroyRef).onDestroy(() => anim?.cancel());
}
