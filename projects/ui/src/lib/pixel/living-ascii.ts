import { booleanAttribute, Directive, input, numberAttribute } from '@angular/core';

import {
  LIVING_ASCII_DEFAULTS,
  LivingAscii,
  type LivingAsciiMode,
  type LivingAsciiOptions,
} from './core/living';
import { hostPixelEffect } from './effect';

const windAttribute = (v: number | string | null | undefined): LivingAsciiOptions['wind'] =>
  v === 'auto' || v === '' || v == null || Number.isNaN(Number(v)) ? 'auto' : Number(v);

/**
 * Rebuilds the still picture inside the host as swaying strands and draws them as stroke glyphs
 * that turn with the strands under them. Suits fine directional texture: grass, fur, hair, reeds.
 * WebGL2; without it the picture shows as it is.
 *
 *   <figure rubyLivingAscii wind="auto"><img src="…" alt="…" /></figure>
 */
@Directive({ selector: '[rubyLivingAscii]' })
export class RubyLivingAscii {
  readonly mode = input(LIVING_ASCII_DEFAULTS.mode, {
    alias: 'rubyLivingAscii',
    transform: (v: LivingAsciiMode | '') => (v === '' ? LIVING_ASCII_DEFAULTS.mode : v),
  });
  /** Degrees (0 blows right, 90 up), or `auto` to follow the picture's own texture. */
  readonly wind = input(LIVING_ASCII_DEFAULTS.wind, { transform: windAttribute });
  /** How far the strands bend; 1 is the tuned amount. */
  readonly sway = input(LIVING_ASCII_DEFAULTS.sway, { transform: numberAttribute });
  /** The pointer brushes through the strands. */
  readonly pointer = input(LIVING_ASCII_DEFAULTS.pointer, { transform: booleanAttribute });

  constructor() {
    hostPixelEffect(
      (host, speed) => new LivingAscii(host, speed),
      () => ({ mode: this.mode(), wind: this.wind(), sway: this.sway(), pointer: this.pointer() }),
    );
  }
}
