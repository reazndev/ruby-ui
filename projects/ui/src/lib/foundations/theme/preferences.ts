import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  DOCUMENT,
  effect,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
} from '@angular/core';

import { RUBY_CONFIG } from '../config/tokens';
import { withFallback } from '../with-fallback';

@Injectable({ providedIn: 'root' })
export class RubyPreferences {
  private readonly doc = inject(DOCUMENT);
  private readonly win: Partial<Window> | null = isPlatformBrowser(inject(PLATFORM_ID))
    ? this.doc.defaultView
    : null;
  private readonly defaults = inject(RUBY_CONFIG).preferences;
  readonly smoothCaret = this.preference('smoothCaret', true);
  readonly moreContrast = this.preference('moreContrast', false);
  readonly reduceTransparency = this.preference('reduceTransparency', false);
  private readonly transparency = this.win?.matchMedia?.('(prefers-reduced-transparency: reduce)');
  private readonly systemReduce = signal(this.transparency?.matches ?? false);
  private readonly forced = this.win?.matchMedia?.('(forced-colors: active)');
  private readonly forcedState = signal(this.forced?.matches ?? false);
  readonly forcedColors = this.forcedState.asReadonly();

  constructor() {
    const reduce = (event: MediaQueryListEvent) => this.systemReduce.set(event.matches);
    this.transparency?.addEventListener('change', reduce);
    inject(DestroyRef).onDestroy(() => this.transparency?.removeEventListener('change', reduce));
    const changed = (event: MediaQueryListEvent) => this.forcedState.set(event.matches);
    this.forced?.addEventListener('change', changed);
    inject(DestroyRef).onDestroy(() => this.forced?.removeEventListener('change', changed));
    effect(() => {
      const root = this.doc.documentElement;
      const flag = (name: string, enabled: boolean) =>
        enabled ? root.setAttribute(name, '') : root.removeAttribute(name);
      flag('data-ruby-contrast', this.moreContrast());
      flag('data-ruby-reduce-transparency', this.reduceTransparency() || this.systemReduce());
    });
  }

  private preference(
    name: 'smoothCaret' | 'moreContrast' | 'reduceTransparency',
    fallback: boolean,
  ) {
    const initial = this.defaults?.[name] ?? fallback;
    const value = signal(initial);
    const win = this.win;
    if (!win || this.defaults?.persist !== true) {
      return value;
    }
    const key = 'ru-' + name;
    withFallback(
      () => {
        const storage = win.localStorage;
        if (!storage) {
          return;
        }
        const stored = storage.getItem(key);
        if (stored === 'true' || stored === 'false') {
          value.set(stored === 'true');
        }
        effect(() => {
          const current = value();
          withFallback(
            () => {
              if (current === initial) {
                storage.removeItem(key);
              } else {
                storage.setItem(key, String(current));
              }
            },
            () => undefined,
          );
        });
      },
      () => undefined,
    );
    return value;
  }
}
