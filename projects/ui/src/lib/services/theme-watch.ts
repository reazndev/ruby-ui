import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

/**
 * Bumps whenever the theme or the device pixel ratio may have changed (zoom, another screen), so
 * canvas paint is re-read from the tokens and redrawn at the new ratio.
 */
@Injectable({ providedIn: 'root' })
export class RubyThemeWatch {
  readonly version = signal(0);

  constructor() {
    const doc = inject(DOCUMENT);
    const win = doc.defaultView;
    if (!win) return;
    const bump = () => this.version.update((v) => v + 1);
    new MutationObserver(bump).observe(doc.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
    win.matchMedia?.('(prefers-color-scheme: dark)').addEventListener('change', bump);
    const watchRatio = () =>
      win.matchMedia?.(`(resolution: ${win.devicePixelRatio}dppx)`).addEventListener('change', () => (bump(), watchRatio()), { once: true });
    watchRatio();
  }
}
