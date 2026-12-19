import {
  afterNextRender,
  type ComponentRef,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  ViewContainerRef,
} from '@angular/core';

import { findSource } from './core/source';
import { RubyPixelPlayback } from './playback';
import { RubyMotion } from '../foundations/motion/motion';

interface Effect<O> {
  set(options: Partial<O>): void;
  destroy(): void;
}

/**
 * Runs a framework-free pixel effect on the host element of the calling directive or component:
 * creates it after the first render (browser only), pushes option changes, and destroys it with
 * the host. When the media child changes (an `@if` swapping an image for a video), it redraws,
 * and a video source gets a pause button (it also holds still at Instant).
 * Call from an injection context. Returns the effect once it exists.
 */
export function hostPixelEffect<O, E extends Effect<O>>(
  create: (host: HTMLElement, speed: () => number) => E,
  options: () => Partial<O>,
): () => E | null {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const motion = inject(RubyMotion);
  const views = inject(ViewContainerRef);
  const destroyRef = inject(DestroyRef);
  let fx: E | null = null;
  let playback: ComponentRef<RubyPixelPlayback> | null = null;

  const syncPlayback = () => {
    const video = host.querySelector<HTMLVideoElement>(':scope > video');
    if (video === (playback?.instance.video() ?? null)) {
      return;
    }
    playback?.destroy();
    playback = null;
    if (!video) {
      return;
    }
    playback = views.createComponent(RubyPixelPlayback);
    playback.setInput('video', video);
    host.appendChild(playback.location.nativeElement);
  };

  afterNextRender(() => {
    fx = create(host, () => motion.factor());
    fx.set(options());
    syncPlayback();
    let source = findSource(host);
    // Only a swapped media child counts: color probes come and go in the host on every token read,
    // and redrawing for them would read the tokens again, which loops forever.
    const children = new MutationObserver(() => {
      if (findSource(host) === source) {
        return;
      }
      source = findSource(host);
      syncPlayback();
      fx?.set({});
    });
    children.observe(host, { childList: true });
    destroyRef.onDestroy(() => children.disconnect());
  });
  effect(() => {
    const next = options();
    motion.factor(); // Speed changes restart or stop the loop.
    fx?.set(next);
  });
  destroyRef.onDestroy(() => {
    playback?.destroy();
    fx?.destroy();
  });
  return () => fx;
}
