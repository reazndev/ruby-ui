import { booleanAttribute, Directive, input, numberAttribute } from '@angular/core';

import { PIXEL_FX_DEFAULTS, PixelFx, type PixelFxOptions } from './core/fx';
import type { PixelFxMode } from './core/fx-modes';
import { hostPixelEffect } from './effect';

/**
 * A shader look over the image, video or canvas inside the host: pixel art (pixelate, halftone, hex,
 * LED), tape and film (CRT, VHS, film, glitch), colour maps (duotone, thermal, X-ray, sketch, paint)
 * and distortions (chromatic, bloom, zoom, liquid, kaleidoscope). WebGL2, with a Canvas 2D fallback.
 *
 *   <figure rubyPixelFx="halftone" trigger="scroll" pointer><img src="…" alt="…" /></figure>
 */
@Directive({ selector: '[rubyPixelFx]' })
export class RubyPixelFx {
  readonly mode = input(PIXEL_FX_DEFAULTS.mode, {
    alias: 'rubyPixelFx',
    transform: (v: PixelFxMode | '') => (v === '' ? PIXEL_FX_DEFAULTS.mode : v),
  });
  /** The look's scale in CSS pixels: a pixel, dot, scanline, grain or brush. Kaleidoscope: the slice count. */
  readonly cell = input(PIXEL_FX_DEFAULTS.cell, {
    transform: (v: unknown) => numberAttribute(v, PIXEL_FX_DEFAULTS.cell),
  });
  /** Ink for halftone, duotone and sketch: a token, a CSS color or `sampled`. */
  readonly color = input(PIXEL_FX_DEFAULTS.color);
  readonly pointer = input(PIXEL_FX_DEFAULTS.pointer, { transform: booleanAttribute });
  readonly trigger = input<PixelFxOptions['trigger']>(PIXEL_FX_DEFAULTS.trigger);

  constructor() {
    hostPixelEffect(
      (host, speed) => new PixelFx(host, speed),
      () => ({
        mode: this.mode(),
        cell: this.cell(),
        color: this.color(),
        pointer: this.pointer(),
        trigger: this.trigger(),
      }),
    );
  }
}
