import { isPlatformBrowser } from '@angular/common';
import { DestroyRef, DOCUMENT, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

import { listen } from '../foundations/dom';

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
    if (!isPlatformBrowser(inject(PLATFORM_ID)) || !win) {
      return;
    }
    const destroyRef = inject(DestroyRef);
    const bump = () => this.version.update((v) => v + 1);
    const themes = new MutationObserver(bump);
    themes.observe(doc.documentElement, {
      attributes: true,
      attributeFilter: [
        'data-theme',
        'data-ruby-appearance',
        'data-ruby-palette',
        'class',
        'style',
      ],
    });
    destroyRef.onDestroy(() => themes.disconnect());
    if (typeof win.matchMedia !== 'function') {
      return;
    }
    listen(win.matchMedia('(prefers-color-scheme: dark)'), 'change', bump, { destroyRef });
    let stopRatio = () => {
      /* There is nothing to dispose before setup. */
    };
    const watchRatio = () => {
      stopRatio();
      const ratio = win.matchMedia(`(resolution: ${win.devicePixelRatio}dppx)`);
      stopRatio = listen(
        ratio,
        'change',
        () => {
          bump();
          watchRatio();
        },
        { once: true, destroyRef },
      );
    };
    watchRatio();
  }
}
