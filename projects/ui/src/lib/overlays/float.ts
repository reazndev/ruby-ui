import { DestroyRef, ElementRef, afterRenderEffect, inject } from '@angular/core';
import { injectOverlay } from 'ng-primitives/portal';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { originFrom } from '../foundations/motion/effects';

export interface FloatMotionOptions {
  /**
   * Grow from the centre of the trigger (motion rule 1). Turn it off when the float opens somewhere
   * else, like a context menu at the pointer; it then grows from the corner floating-ui placed.
   */
  fromTrigger?: boolean;
  /** Scale the float starts from (0.92; the tooltip uses 0.94). */
  from?: number;
  /**
   * Runs once the float is placed, at every speed; return true to replace the default entrance, e.g.
   * a tooltip sliding over from the previous trigger or a submenu growing out of its menu.
   */
  enter?: (host: HTMLElement) => boolean;
}

/**
 * Entrance motion for anything ng-primitives floats (popover, menu, tooltip, hover card).
 * Call it in the constructor of the floating component. Once floating-ui has placed the element,
 * it points `transform-origin` at the trigger and springs in from a slight scale with a fade.
 * The exit is CSS (`float-exit` in _float.scss) on ng-primitives' `data-exit`, so the portal waits
 * for it. Cooldown swaps (`instantTransition`) and Instant speed skip the entrance.
 */
export function floatMotion(options: FloatMotionOptions = {}): void {
  const host: HTMLElement = inject(ElementRef).nativeElement;
  const overlay = injectOverlay();
  const motion = inject(RuMotion);
  let running: Animation[] = [];
  let shown = false;

  afterRenderEffect(() => {
    if (shown || !overlay.isPositioned()) return;
    shown = true;
    const trigger = options.fromTrigger === false ? null : overlay.triggerInjector.get(ElementRef, null)?.nativeElement;
    if (trigger instanceof Element) originFrom(trigger, host);
    else host.style.transformOrigin = overlay.transformOrigin();
    host.setAttribute('data-ru-in', '');
    if (options.enter?.(host)) return;
    if (motion.instant()) return;
    if (overlay.instantTransition()) return;
    running = [
      host.animate([{ opacity: 0 }, { opacity: 1 }], { duration: motion.ms(RU_DURATION.hover), easing: RU_EASE.out }),
      host.animate([{ transform: `scale(${options.from ?? 0.92})` }, { transform: 'none' }], {
        duration: motion.ms(RU_DURATION.enter),
        easing: motion.spring,
      }),
    ];
  });

  // A close during the entrance hands over to the CSS exit from wherever the entrance got to.
  afterRenderEffect(() => {
    if (!overlay.isClosing()) return;
    running.forEach((a) => a.commitStyles?.());
    running.forEach((a) => a.cancel());
    running = [];
  });

  inject(DestroyRef).onDestroy(() => running.forEach((a) => a.cancel()));
}
