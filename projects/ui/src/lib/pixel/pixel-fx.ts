import { Directive, booleanAttribute, input, numberAttribute } from '@angular/core';
import { PIXEL_FX_DEFAULTS, PixelFx, PixelFxMode, PixelFxOptions } from './core/fx';
import { hostPixelEffect } from './effect';

/**
 * Pixelate, halftone or CRT shader over the image, video or canvas inside the host.
 * WebGL2, with a Canvas 2D fallback.
 *
 *   <figure ruPixelFx="halftone" trigger="scroll" pointer><img src="…" alt="…" /></figure>
 */
@Directive({ selector: '[ruPixelFx]' })
export class RuPixelFx {
  readonly mode = input(PIXEL_FX_DEFAULTS.mode, {
    alias: 'ruPixelFx',
    transform: (v: PixelFxMode | '') => v || PIXEL_FX_DEFAULTS.mode,
  });
  /** Pixel, dot or scanline size in CSS pixels. */
  readonly cell = input(PIXEL_FX_DEFAULTS.cell, { transform: numberAttribute });
  /** Halftone ink: a token, a CSS color or `sampled`. */
  readonly color = input(PIXEL_FX_DEFAULTS.color);
  readonly pointer = input(PIXEL_FX_DEFAULTS.pointer, { transform: booleanAttribute });
  readonly trigger = input<PixelFxOptions['trigger']>(PIXEL_FX_DEFAULTS.trigger);

  constructor() {
    hostPixelEffect(
      (host, speed) => new PixelFx(host, speed),
      () => ({ mode: this.mode(), cell: this.cell(), color: this.color(), pointer: this.pointer(), trigger: this.trigger() }),
    );
  }
}
