import { motionBlur } from '../foundations/motion/effects';
import { RU_EASE } from '../foundations/motion/motion';

/**
 * A liquid stretch on something travelling sideways: it stretches toward where it is going,
 * thins a little, settles, and blurs along the way. Animates the `scale` property, so it composes
 * with the element's own `transform`. `ms` is already scaled by the motion speed; 0 does nothing.
 */
export function liquidStretch(el: HTMLElement, direction: 1 | -1, ms: number, amount = 0.4): void {
  if (!ms || !el.animate) return;
  const from = direction > 0 ? '0 50%' : '100% 50%';
  const to = direction > 0 ? '100% 50%' : '0 50%';
  el.animate(
    [
      { scale: '1 1', transformOrigin: from },
      { scale: `${1 + amount} ${1 - amount * 0.3}`, transformOrigin: from, offset: 0.35 },
      { scale: '1 1', transformOrigin: to },
    ],
    { duration: ms * 1.4, easing: RU_EASE.out },
  );
  motionBlur(el, ms, 1.4, 'x');
}
