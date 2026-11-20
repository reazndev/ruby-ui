import { DestroyRef, ElementRef, ViewContainerRef, afterNextRender, effect, inject } from '@angular/core';
import { RuMotion } from '../foundations/motion/motion';
import { RuPixelPlayback } from './playback';

interface Effect<O> {
  set(options: Partial<O>): void;
  destroy(): void;
}

/**
 * Runs a framework-free pixel effect on the host element of the calling directive or component:
 * creates it after the first render (browser only), pushes option changes, and destroys it with
 * the host. A video source gets a pause button (it also holds still at Instant).
 * Call from an injection context.
 */
export function hostPixelEffect<O>(create: (host: HTMLElement, speed: () => number) => Effect<O>, options: () => Partial<O>): void {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const motion = inject(RuMotion);
  const views = inject(ViewContainerRef);
  let fx: Effect<O> | null = null;
  afterNextRender(() => {
    fx = create(host, () => motion.factor());
    fx.set(options());
    const video = host.querySelector<HTMLVideoElement>(':scope > video');
    if (video) {
      const playback = views.createComponent(RuPixelPlayback);
      playback.setInput('video', video);
      host.appendChild(playback.location.nativeElement);
    }
  });
  effect(() => {
    const next = options();
    motion.factor(); // Speed changes restart or stop the loop.
    fx?.set(next);
  });
  inject(DestroyRef).onDestroy(() => fx?.destroy());
}
