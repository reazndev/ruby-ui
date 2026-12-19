import { Directive, input, numberAttribute } from '@angular/core';

import { DITHER_DEFAULTS, type DitherAlgorithm, DitherEffect } from './core/dither';
import { type PixelTrigger } from './core/reveal';
import { hostPixelEffect } from './effect';

/**
 * Dithers the image, video or canvas inside the host down to a 2–4 color token palette.
 *
 *   <figure rubyDither="atkinson" trigger="hover"><img src="…" alt="…" /></figure>
 */
@Directive({ selector: '[rubyDither]', exportAs: 'rubyDither' })
export class RubyDither {
  readonly algorithm = input(DITHER_DEFAULTS.algorithm, {
    alias: 'rubyDither',
    transform: (v: DitherAlgorithm | '') => (v === '' ? DITHER_DEFAULTS.algorithm : v),
  });
  /** Token names or CSS colors, sorted dark to light when drawn. */
  readonly palette = input(DITHER_DEFAULTS.palette, {
    transform: (v: readonly string[] | null | undefined) => v ?? DITHER_DEFAULTS.palette,
  });
  /** Dither pixel size in CSS pixels. */
  readonly pixel = input(DITHER_DEFAULTS.pixel, {
    transform: (v: unknown) => numberAttribute(v, DITHER_DEFAULTS.pixel),
  });
  readonly trigger = input<PixelTrigger>(DITHER_DEFAULTS.trigger);

  private readonly fx = hostPixelEffect(
    (host, speed) => new DitherEffect(host, speed),
    () => ({
      algorithm: this.algorithm(),
      palette: this.palette(),
      pixel: this.pixel(),
      trigger: this.trigger(),
    }),
  );

  /** Plays the `view` entrance again. */
  replay(): void {
    this.fx()?.replay();
  }
}
