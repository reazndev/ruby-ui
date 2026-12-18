import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT, DestroyRef, Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { RUBY_CONFIG } from '../config/config';

export type RubyThemeMode = 'light' | 'dark';

const STORE_KEY = 'ru-theme';

const fixedMode = (mode?: RubyThemeMode | 'system'): RubyThemeMode | null => (mode === 'light' || mode === 'dark' ? mode : null);

/**
 * Light or dark, starting from `provideRuby({ theme: { mode } })` or, by default, the device
 * setting. A pick that differs from that start is stored in localStorage under `ru-theme` (unless
 * `persist` is false); a pick that matches it is forgotten, so the page follows the device again
 * when the device changes. `data-theme` on <html> carries a mode the CSS cannot know on its own:
 * a pick that differs from the device, or a configured mode, so server HTML paints it at once.
 */
@Injectable({ providedIn: 'root' })
export class RubyTheme {
  private readonly doc = inject(DOCUMENT);
  /** Null on the server, where there is no media query or storage to read. */
  private readonly win = isPlatformBrowser(inject(PLATFORM_ID)) ? this.doc.defaultView : null;
  private readonly config = inject(RUBY_CONFIG).theme;
  /** The configured mode; null when the theme follows the device. */
  private readonly fixed = fixedMode(this.config?.mode);
  private readonly persist = this.config?.persist ?? true;
  private readonly query = this.win?.matchMedia?.('(prefers-color-scheme: dark)');
  private readonly device = signal<RubyThemeMode>(this.query?.matches ? 'dark' : 'light');

  /** The theme in effect. */
  readonly mode = signal<RubyThemeMode>(this.storedMode() ?? this.start());

  constructor() {
    const onChange = (e: MediaQueryListEvent) => {
      const followed = !this.fixed && this.mode() === this.device();
      this.device.set(e.matches ? 'dark' : 'light');
      if (followed) this.mode.set(this.device());
    };
    this.query?.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() => this.query?.removeEventListener('change', onChange));

    effect(() => {
      const mode = this.mode();
      const root = this.doc.documentElement;
      // setAttribute, not dataset: the server DOM has no dataset.
      if (this.fixed || mode !== this.device()) root.setAttribute('data-theme', mode);
      else root.removeAttribute('data-theme');
      if (!this.persist) return;
      try {
        if (mode !== this.start()) this.win?.localStorage.setItem(STORE_KEY, mode);
        else this.win?.localStorage.removeItem(STORE_KEY);
      } catch {}
    });
  }

  /** The mode without a stored pick. */
  private start(): RubyThemeMode {
    return this.fixed ?? this.device();
  }

  private storedMode(): RubyThemeMode | null {
    if (!this.persist) return null;
    try {
      const v = this.win?.localStorage.getItem(STORE_KEY);
      if (v === 'light' || v === 'dark') return v;
    } catch {}
    return null;
  }
}
