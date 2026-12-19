import { DOCUMENT } from '@angular/common';
import { afterNextRender, computed, DestroyRef, inject, type Signal, signal } from '@angular/core';

/**
 * Whether `host` is in view and its tab is showing, so effects that loop can pause while nobody
 * sees them. False until the host first scrolls into view. Call it in an injection context.
 */
export function onScreen(host: HTMLElement): Signal<boolean> {
  const doc = inject(DOCUMENT);
  const destroyRef = inject(DestroyRef);
  const inView = signal(false);
  const tabShown = signal(doc.visibilityState !== 'hidden');
  afterNextRender(() => {
    const io = new IntersectionObserver(([entry]) => inView.set(entry.isIntersecting));
    const onVisibility = () => tabShown.set(doc.visibilityState !== 'hidden');
    io.observe(host);
    doc.addEventListener('visibilitychange', onVisibility);
    destroyRef.onDestroy(() => {
      io.disconnect();
      doc.removeEventListener('visibilitychange', onVisibility);
    });
  });
  return computed(() => inView() && tabShown());
}
