import { effect, type Signal, type WritableSignal } from '@angular/core';

export function persistSidebar(
  host: HTMLElement,
  persist: Signal<string>,
  collapsed: WritableSignal<boolean>,
): void {
  let restoredKey = '';
  effect(() => {
    const key = persist();
    const previous = restoredKey;
    restoredKey = key;
    if (key === '') {
      return;
    }
    const value = collapsed();
    try {
      const storage = host.ownerDocument.defaultView?.localStorage;
      if (key !== previous) {
        const stored = storage?.getItem(key);
        if (stored === 'true' || stored === 'false') {
          collapsed.set(stored === 'true');
          return;
        }
      }
      storage?.setItem(key, String(value));
      // oxlint-disable-next-line preserve-caught-error -- Blocked storage leaves the sidebar preference in memory.
    } catch {
      // Nothing to persist.
    }
  });
}
