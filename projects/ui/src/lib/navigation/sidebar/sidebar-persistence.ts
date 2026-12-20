import { effect, type Signal, type WritableSignal } from '@angular/core';

/**
 * Keeps a flag in local storage under the key `persist` gives. The stored value wins when the key
 * is first set or changes; after that every change is written. An empty key stores nothing.
 */
export function persistFlag(
  host: HTMLElement,
  persist: Signal<string>,
  flag: WritableSignal<boolean>,
): void {
  let restoredKey = '';
  effect(() => {
    const key = persist();
    const previous = restoredKey;
    restoredKey = key;
    if (key === '') {
      return;
    }
    const value = flag();
    try {
      const storage = host.ownerDocument.defaultView?.localStorage;
      if (key !== previous) {
        const stored = storage?.getItem(key);
        if (stored === 'true' || stored === 'false') {
          flag.set(stored === 'true');
          return;
        }
      }
      storage?.setItem(key, String(value));
      // oxlint-disable-next-line preserve-caught-error -- Blocked storage leaves the preference in memory.
    } catch {
      // Nothing to persist.
    }
  });
}
