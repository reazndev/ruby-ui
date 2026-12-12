import { DOCUMENT, DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';

export type RubyThemeMode = 'system' | 'light' | 'dark';

const STORE_KEY = 'ru-theme';

/**
 * Light, dark or follow the system. Writes `data-theme` on <html> (removed for `system`, so the
 * prefers-color-scheme tokens apply) and stores the choice in localStorage under `ru-theme`.
 */
@Injectable({ providedIn: 'root' })
export class RubyTheme {
  private readonly doc = inject(DOCUMENT);
  private readonly win = this.doc.defaultView;
  private readonly systemDark = signal(this.win?.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false);

  /** The chosen mode. */
  readonly mode = signal<RubyThemeMode>(this.storedMode());
  /** The theme in effect after resolving `system`. */
  readonly resolved = computed<'light' | 'dark'>(() => {
    const mode = this.mode();
    return mode === 'system' ? (this.systemDark() ? 'dark' : 'light') : mode;
  });

  constructor() {
    const query = this.win?.matchMedia?.('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => this.systemDark.set(e.matches);
    query?.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() => query?.removeEventListener('change', onChange));

    effect(() => {
      const mode = this.mode();
      const root = this.doc.documentElement;
      if (mode === 'system') delete root.dataset['theme'];
      else root.dataset['theme'] = mode;
      try {
        this.win?.localStorage.setItem(STORE_KEY, mode);
      } catch {}
    });
  }

  private storedMode(): RubyThemeMode {
    try {
      const v = this.win?.localStorage.getItem(STORE_KEY);
      if (v === 'light' || v === 'dark' || v === 'system') return v;
    } catch {}
    return 'system';
  }
}
