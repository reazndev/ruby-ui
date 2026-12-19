import {
  computed,
  DestroyRef,
  inject,
  type Signal,
  signal,
  type WritableSignal,
} from '@angular/core';

/** How long a demo load takes. */
const LOAD_MS = 1600;

export type DemoRows = 'data' | 'empty';

/**
 * A fake fetch for the data pages. `reload()` clears the rows and fills them again after a moment,
 * so the component shows its first-load skeleton; `rows` picks real rows or none. Call it in a
 * field initializer.
 */
export function demoLoad<T>(data: readonly T[]): {
  items: Signal<readonly T[]>;
  loading: Signal<boolean>;
  rows: WritableSignal<DemoRows>;
  reload(): void;
} {
  const loading = signal(false);
  const rows = signal<DemoRows>('data');
  const loaded = signal(true);
  let timer: ReturnType<typeof setTimeout> | undefined;
  inject(DestroyRef).onDestroy(() => clearTimeout(timer));

  const items: Signal<readonly T[]> = computed(() => (loaded() && rows() === 'data' ? data : []));
  return {
    items,
    loading: loading.asReadonly(),
    rows,
    reload(): void {
      clearTimeout(timer);
      loaded.set(false);
      loading.set(true);
      timer = setTimeout(() => {
        loaded.set(true);
        loading.set(false);
      }, LOAD_MS);
    },
  };
}
