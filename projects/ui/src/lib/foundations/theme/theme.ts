import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT, DestroyRef, Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';

export type RubyThemeMode = 'light' | 'dark';

const STORE_KEY = 'ru-theme';

/**
 * Light or dark, starting from the device setting. A pick that differs from the device is stored
 * in localStorage under `ru-theme` and written as `data-theme` on <html>; a pick that matches it is
 * forgotten, so the page follows the device again when the device changes.
 */
@Injectable({ providedIn: 'root' })
export class RubyTheme {
  private readonly doc = inject(DOCUMENT);
  /** Null on the server, where there is no media query or storage to read. */
  private readonly win = isPlatformBrowser(inject(PLATFORM_ID)) ? this.doc.defaultView : null;
  private readonly query = this.win?.matchMedia?.('(prefers-color-scheme: dark)');
  private readonly device = signal<RubyThemeMode>(this.query?.matches ? 'dark' : 'light');

  /** The theme in effect. */
  readonly mode = signal<RubyThemeMode>(this.storedMode() ?? this.device());

  constructor() {
    const onChange = (e: MediaQueryListEvent) => {
      const followed = this.mode() === this.device();
      this.device.set(e.matches ? 'dark' : 'light');
      if (followed) this.mode.set(this.device());
    };
    this.query?.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() => this.query?.removeEventListener('change', onChange));

    effect(() => {
      const own = this.mode() !== this.device();
      const root = this.doc.documentElement;
      // setAttribute, not dataset: the server DOM has no dataset.
      if (own) root.setAttribute('data-theme', this.mode());
      else root.removeAttribute('data-theme');
      try {
        if (own) this.win?.localStorage.setItem(STORE_KEY, this.mode());
        else this.win?.localStorage.removeItem(STORE_KEY);
      } catch {}
    });
  }

  private storedMode(): RubyThemeMode | null {
    try {
      const v = this.win?.localStorage.getItem(STORE_KEY);
      if (v === 'light' || v === 'dark') return v;
    } catch {}
    return null;
  }
}
