/**
 * Whether the user's last input was a key or the pointer. Keyboard-initiated moves repeat fast (a
 * held arrow key) and must land at once, so motion that follows them snaps instead of travelling.
 */
export type RubyModality = 'keyboard' | 'pointer';

let last: RubyModality = 'pointer';
let listening = false;

/**
 * Starts listening on the document. Safe to call many times and on the server. The listeners stay
 * for the life of the page on purpose: one passive pair serves every component, so none removes it.
 */
export function trackModality(): void {
  if (listening || typeof document === 'undefined') {
    return;
  }
  listening = true;
  document.addEventListener('keydown', () => (last = 'keyboard'), { capture: true, passive: true });
  for (const type of ['pointerdown', 'pointermove'] as const) {
    document.addEventListener(type, () => (last = 'pointer'), { capture: true, passive: true });
  }
}

/** The kind of input that came last. Call `trackModality()` once before reading it. */
export function lastModality(): RubyModality {
  return last;
}
