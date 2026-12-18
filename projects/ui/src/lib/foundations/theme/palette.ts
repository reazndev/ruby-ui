import {
  CSP_NONCE,
  DOCUMENT,
  Injectable,
  InjectionToken,
  inject,
  provideAppInitializer,
  signal,
} from '@angular/core';
import { RubyFeature, makeRubyFeature } from '../config/config';
import { upsertManagedStyle } from '../config/style-tag';
import { RubyPaletteConfig, isHex, paletteCss } from './palette-css';

export { type RubyPaletteConfig, paletteCss } from './palette-css';

const STYLE_ID = 'ruby-palette';

/** Only `#rrggbb` colors are kept; anything else stands for the library's default. */
const valid = ({ accent, ground }: RubyPaletteConfig): RubyPaletteConfig => ({
  accent: isHex(accent) ? accent : null,
  ground: isHex(ground) ? ground : null,
});

/** The palette passed to `withRubyPalette`. */
const RUBY_PALETTE = new InjectionToken<RubyPaletteConfig>('RUBY_PALETTE', { providedIn: 'root', factory: () => ({}) });

/**
 * The brand and ground colors, live. Writes them into `<style id="ruby-palette">` at the end of
 * `<head>` (created only once a color is set) and bumps `data-ruby-palette` on <html> on every
 * change, so canvas effects read the new colors.
 *
 *   inject(RubyPalette).set({ accent: '#2563eb', ground: '#f8fafc' });
 */
@Injectable({ providedIn: 'root' })
export class RubyPalette {
  private readonly initial = inject(RUBY_PALETTE);
  private readonly doc = inject(DOCUMENT);
  private readonly nonce = inject(CSP_NONCE, { optional: true });
  private readonly current = signal<Readonly<RubyPaletteConfig>>(valid(this.initial));
  private version = 0;

  /** The colors in effect. */
  readonly palette = this.current.asReadonly();

  constructor() {
    this.write();
  }

  /** Replaces both colors; leave one out to keep the library's default for it. */
  set(palette: RubyPaletteConfig): void {
    this.current.set(valid(palette));
    this.write();
    // setAttribute, not dataset: the server DOM has no dataset.
    this.doc.documentElement.setAttribute('data-ruby-palette', String(++this.version));
  }

  /** Goes back to the colors passed to `withRubyPalette`. */
  reset(): void {
    this.set(this.initial);
  }

  private write(): void {
    upsertManagedStyle(this.doc, STYLE_ID, paletteCss(this.current()), this.nonce);
  }
}

/**
 * Brand and ground colors for the whole app, for `provideRuby`. The accent rebuilds the ruby scale
 * and the primary paint; the ground tints every neutral and layer. Server rendering writes the
 * stylesheet into the HTML, so the first frame has the colors.
 *
 *   provideRuby({}, withRubyPalette({ accent: '#2563eb' }))
 */
export function withRubyPalette(palette: RubyPaletteConfig): RubyFeature<'palette'> {
  return makeRubyFeature('palette', [
    { provide: RUBY_PALETTE, useValue: palette },
    provideAppInitializer(() => {
      inject(RubyPalette);
    }),
  ]);
}
