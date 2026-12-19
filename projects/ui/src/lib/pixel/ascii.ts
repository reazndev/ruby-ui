import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  Directive,
  input,
  numberAttribute,
} from '@angular/core';

import {
  ASCII_ART_DEFAULTS,
  ASCII_DEFAULTS,
  AsciiArt,
  AsciiEffect,
  type AsciiOptions,
  type AsciiPatternName,
} from './core/ascii';
import { hostPixelEffect } from './effect';

/**
 * Renders the image, video or canvas inside the host as characters. The media stays in the DOM,
 * invisible, so it keeps the size and the alt text.
 *
 *   <figure rubyAscii color="sampled" pointer><img src="…" alt="…" /></figure>
 */
@Directive({ selector: '[rubyAscii]', exportAs: 'rubyAscii' })
export class RubyAscii {
  /** Characters from empty to dense. */
  readonly ramp = input(ASCII_DEFAULTS.ramp, {
    alias: 'rubyAscii',
    transform: (v: string) => (v === '' ? ASCII_DEFAULTS.ramp : v),
  });
  /** Cell height in CSS pixels. */
  readonly cell = input(ASCII_DEFAULTS.cell, {
    transform: (v: unknown) => numberAttribute(v, ASCII_DEFAULTS.cell),
  });
  /** A token (`--fg`), a CSS color, or `sampled`. */
  readonly color = input(ASCII_DEFAULTS.color);
  readonly trigger = input<AsciiOptions['trigger']>(ASCII_DEFAULTS.trigger);
  /** A ripple that follows the pointer. */
  readonly pointer = input(ASCII_DEFAULTS.pointer, { transform: booleanAttribute });

  private readonly fx = hostPixelEffect(
    (host, speed) => new AsciiEffect(host, speed),
    () => ({
      ramp: this.ramp(),
      cell: this.cell(),
      color: this.color(),
      trigger: this.trigger(),
      pointer: this.pointer(),
    }),
  );

  /** Plays the `view` scramble-in again. */
  replay(): void {
    this.fx()?.replay();
  }
}

/**
 * A generative character animation for loaders and hero art. Size it with CSS.
 *
 *   <ruby-ascii-art pattern="torus" label="Spinning ring" />
 */
@Component({
  selector: 'ruby-ascii-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
  host: { role: 'img', '[attr.aria-label]': 'label()' },
  styles: ':host { display: block; position: relative; min-height: 1em; }',
})
export class RubyAsciiArt {
  readonly pattern = input<AsciiPatternName>(ASCII_ART_DEFAULTS.pattern);
  readonly ramp = input(ASCII_ART_DEFAULTS.ramp);
  readonly cell = input(ASCII_ART_DEFAULTS.cell, {
    transform: (v: unknown) => numberAttribute(v, ASCII_ART_DEFAULTS.cell),
  });
  /** One color for every glyph, or a list mapped from sparse to dense cells. */
  readonly color = input<string | readonly string[]>(ASCII_ART_DEFAULTS.color);
  readonly label = input.required<string>();

  constructor() {
    hostPixelEffect(
      (host, speed) => new AsciiArt(host, speed),
      () => ({
        pattern: this.pattern(),
        ramp: this.ramp(),
        cell: this.cell(),
        color: this.color(),
      }),
    );
  }
}
