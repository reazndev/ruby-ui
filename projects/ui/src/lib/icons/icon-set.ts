import { Injectable, InjectionToken, Provider, inject, signal } from '@angular/core';
import { RuIconData, RuIconDrawing, RuIconSource } from './format';

/** The icon set an app starts with. Lucide unless provided (see `provideRuIconSet`). */
export const RU_ICON_SET = new InjectionToken<RuIconSource>('RU_ICON_SET', {
  factory: () => 'lucide',
});

/** Starts the app on an icon set: `providers: [provideRuIconSet('hugeicons')]`. */
export function provideRuIconSet(set: RuIconSource): Provider {
  return { provide: RU_ICON_SET, useValue: set };
}

/**
 * The active icon set. Every `ru-icon` without its own `set` draws from it, and changing it morphs
 * every icon on screen into the other set's drawing.
 */
@Injectable({ providedIn: 'root' })
export class RuIconSet {
  readonly set = signal<RuIconSource>(inject(RU_ICON_SET));
}

/** The drawing of an icon in a set, or in the other set when the icon has none there. */
export function iconDrawing(icon: RuIconData, set: RuIconSource): RuIconDrawing {
  const drawing = icon[set] ?? icon.lucide ?? icon.hugeicons;
  if (!drawing) throw new Error(`Icon ${icon.name} has no drawing`);
  return drawing;
}
