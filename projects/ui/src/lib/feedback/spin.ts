import { DestroyRef, effect, type ElementRef, inject, untracked } from '@angular/core';

import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { nonZeroOr } from '../foundations/numeric';

const PERIOD = 800;

/** How far through its turn a spin is, in degrees. */
const angleOf = (anim: Animation) => (anim.effect?.getComputedTiming().progress ?? 0) * 360;

/**
 * Spins an element while `active()` is true and, when it turns false, eases it forward to the
 * upright position instead of snapping back. A speed change mid-spin changes the period in place.
 * Turned on again while it eases, it spins on from the angle it has. Nothing turns at Instant.
 * `turn` is the time of one turn at speed ×1, in ms. Call in an injection context.
 */
export function spinWhile(
  target: () => ElementRef<Element> | undefined,
  active: () => boolean,
  turn = PERIOD,
): void {
  const motion = inject(RubyMotion);
  let anim: Animation | undefined;
  let settling: Animation | undefined;
  let spun: Element | undefined;
  const stop = () => {
    anim?.cancel();
    settling?.cancel();
    anim = settling = undefined;
  };

  effect(() => {
    const el = target()?.nativeElement;
    const on = active() && !motion.instant();
    const period = motion.ms(turn);
    if (el !== spun) {
      spun = el;
      stop();
    }
    // jsdom has no Web Animations.
    if (typeof el?.animate !== 'function') {
      return;
    }
    untracked(() => {
      if (on && !anim) {
        const angle =
          settling?.playState === 'running'
            ? nonZeroOr(parseFloat(getComputedStyle(el).rotate), 0)
            : 0;
        settling?.cancel();
        anim = el.animate([{ rotate: '0deg' }, { rotate: '360deg' }], {
          duration: period,
          iterations: Infinity,
        });
        anim.currentTime = (angle / 360) * period;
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
        if (motion.instant()) {
          stop();
        }
        return;
      }
      const angle = angleOf(anim);
      anim.cancel();
      anim = undefined;
      const duration = motion.ms(RUBY_DURATION.morph);
      if (duration !== 0) {
        settling = el.animate([{ rotate: `${angle}deg` }, { rotate: '360deg' }], {
          duration,
          easing: RUBY_EASE.out,
        });
      }
    });
  });

  inject(DestroyRef).onDestroy(stop);
}
