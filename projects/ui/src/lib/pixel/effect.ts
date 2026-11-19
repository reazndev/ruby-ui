import { DestroyRef, ElementRef, afterNextRender, effect, inject } from '@angular/core';
import { RuMotion } from '../foundations/motion/motion';

interface Effect<O> {
  set(options: Partial<O>): void;
  destroy(): void;
}

/**
 * Runs a framework-free pixel effect on the host element of the calling directive or component:
 * creates it after the first render (browser only), pushes option changes, and destroys it with
 * the host. Call from an injection context.
 */
export function hostPixelEffect<O>(create: (host: HTMLElement, speed: () => number) => Effect<O>, options: () => Partial<O>): void {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const motion = inject(RuMotion);
  let fx: Effect<O> | null = null;
  afterNextRender(() => {
    fx = create(host, () => motion.factor());
    fx.set(options());
  });
  effect(() => {
    const next = options();
    motion.factor(); // Speed changes restart or stop the loop.
    fx?.set(next);
  });
  inject(DestroyRef).onDestroy(() => fx?.destroy());
}
