import { DestroyRef, inject } from '@angular/core';

/** Calls `fn` every `ms` until the page is destroyed. */
export function every(ms: number, fn: () => void): void {
  const id = setInterval(fn, ms);
  inject(DestroyRef).onDestroy(() => clearInterval(id));
}
