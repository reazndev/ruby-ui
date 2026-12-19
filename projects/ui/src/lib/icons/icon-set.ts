import { inject, Injectable, InjectionToken, type Provider, signal } from '@angular/core';

import { type RubyIconData, type RubyIconDrawing } from './format';
import { type RubyIconSource } from '../foundations/config/icon-source';
import { RUBY_CONFIG } from '../foundations/config/tokens';

/**
 * The icon set an app starts with: `provideRubyIconSet`, else `provideRuby({ iconSet })`, else
 * Lucide.
 */
export const RUBY_ICON_SET = new InjectionToken<RubyIconSource>('RUBY_ICON_SET', {
  factory: () => inject(RUBY_CONFIG).iconSet ?? 'lucide',
});

/** Starts the app on an icon set: `providers: [provideRubyIconSet('hugeicons')]`. */
export function provideRubyIconSet(set: RubyIconSource): Provider {
  return { provide: RUBY_ICON_SET, useValue: set };
}

/**
 * The active icon set. Every `ruby-icon` without its own `set` draws from it, and changing it morphs
 * every icon on screen into the other set's drawing.
 */
@Injectable({ providedIn: 'root' })
export class RubyIconSet {
  readonly set = signal<RubyIconSource>(inject(RUBY_ICON_SET));
}

/** The drawing of an icon in a set, or in the other set when the icon has none there. */
export function iconDrawing(icon: RubyIconData, set: RubyIconSource): RubyIconDrawing {
  const drawing = icon[set] ?? icon.lucide ?? icon.hugeicons;
  if (!drawing) {
    throw new Error(`Icon ${icon.name} has no drawing`);
  }
  return drawing;
}
