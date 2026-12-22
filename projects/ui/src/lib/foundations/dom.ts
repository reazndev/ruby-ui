import { DestroyRef, inject } from '@angular/core';

export interface RubyListenOptions extends AddEventListenerOptions {
  /** Removes the listener when this is destroyed. Defaults to the current injection context's. */
  destroyRef?: DestroyRef;
}

/**
 * Adds an event listener that goes away with its component or service. Call it in an injection
 * context, or pass `destroyRef` from one (inside `afterNextRender`, for example). The returned
 * function removes it sooner.
 */
export function listen<E extends Event = Event>(
  target: EventTarget,
  type: string,
  handler: (event: E) => void,
  { destroyRef = inject(DestroyRef), ...options }: RubyListenOptions = {},
): () => void {
  const listener = new AbortController();
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- EventTarget erases the event subtype supplied by the caller for this event name.
  target.addEventListener(type, handler as EventListener, { ...options, signal: listener.signal });
  const forget = destroyRef.onDestroy(() => listener.abort());
  return () => {
    forget();
    listener.abort();
  };
}

/** Cancels the running animations of an element (not of its children), or the given animations. */
export function cancelAnimations(source: Element | Iterable<Animation>): void {
  for (const animation of source instanceof Element ? source.getAnimations() : source) {
    animation.cancel();
  }
}

/**
 * Cancels a frame from `requestAnimationFrame`. Safe on the server, which has no frame loop: a
 * destroy hook that cancels a frame still runs there when the page is torn down.
 */
export function cancelFrame(frame: number): void {
  if (Boolean(frame) && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(frame);
  }
}

/** Whether the element lays its content out right to left. */
export const isRtl = (el: Element): boolean => getComputedStyle(el).direction === 'rtl';

/** The nearest ancestor that scrolls vertically, or the page. */
export function scrollerOf(el: HTMLElement): Element {
  for (let parent = el.parentElement; parent; parent = parent.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(parent).overflowY)) {
      return parent;
    }
  }
  return el.ownerDocument.scrollingElement ?? el.ownerDocument.documentElement;
}

/** The key of a keyboard event, or '' for the keydown without one that Chrome fires on autofill. */
export const keyOf = (event: Event): string =>
  'key' in event && typeof event.key === 'string' ? event.key : '';
