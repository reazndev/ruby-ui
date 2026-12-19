import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  numberAttribute,
} from '@angular/core';

import { GRADIENT_DEFAULTS, MeltGradient } from './core';
import { hostPixelEffect } from '../pixel/effect';

const optionalNumber = (v: number | string | null | undefined): number | undefined =>
  v == null || v === '' ? undefined : Number(v);

/**
 * An animated sculptural melt gradient: soft folds of colour rising from and melting back into the
 * ground, blended in OKLab. Decorative. It draws into its own canvas, so a pixel effect around it
 * can use it as the source:
 *
 *   <canvas rubyGradient></canvas>
 *   <figure rubyDither><canvas rubyGradient [resolution]="0.5" [grain]="0"></canvas></figure>
 *
 * It follows the motion speed (still at Instant and under reduced motion) and pauses off screen.
 */
@Component({
  selector: 'canvas[rubyGradient]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
  host: { 'aria-hidden': 'true' },
  styles: ':host { display: block; width: 100%; height: 100%; }',
})
export class RubyGradient {
  /** Token names or CSS colors from the ground to the brightest light, 2 to 8 of them. */
  readonly colors = input<readonly string[]>(GRADIENT_DEFAULTS.colors);
  /** Fine film grain at device-pixel size, 0 to 1. */
  readonly grain = input(GRADIENT_DEFAULTS.grain, { transform: numberAttribute });
  /** Optional cap on backing pixels per CSS pixel; omit for full device resolution. */
  readonly resolution = input<number | undefined, number | string | null | undefined>(undefined, {
    transform: optionalNumber,
  });

  constructor() {
    const canvas = inject<ElementRef<HTMLCanvasElement>>(ElementRef).nativeElement;
    hostPixelEffect(
      (_, speed) => new MeltGradient(canvas, speed),
      () => ({ colors: this.colors(), grain: this.grain(), resolution: this.resolution() }),
    );
  }
}
