import { ChangeDetectionStrategy, Component, ElementRef, inject, input, numberAttribute } from '@angular/core';
import { hostPixelEffect } from '../pixel/effect';
import { GRADIENT_DEFAULTS, MeltGradient } from './core';

/**
 * An animated melt gradient: soft bands of colour stacked from the foot up, drifting sideways.
 * Decorative. It draws into its own canvas, so a pixel effect around it can use it as the source:
 *
 *   <canvas ruGradient></canvas>
 *   <figure ruDither><canvas ruGradient [colors]="['--ruby-900', '--ruby-700', '--page']"></canvas></figure>
 *
 * It follows the motion speed (still at Instant and under reduced motion) and pauses off screen.
 */
@Component({
  selector: 'canvas[ruGradient]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
  host: { 'aria-hidden': 'true' },
  styles: ':host { display: block; width: 100%; height: 100%; }',
})
export class RuGradient {
  /** Token names or CSS colors from the foot (bottom) to the ground (top), 2 to 8 of them. */
  readonly colors = input<readonly string[]>(GRADIENT_DEFAULTS.colors);
  /** Film grain, 0 to 1. */
  readonly grain = input(GRADIENT_DEFAULTS.grain, { transform: numberAttribute });

  constructor() {
    const canvas = inject<ElementRef<HTMLCanvasElement>>(ElementRef).nativeElement;
    hostPixelEffect(
      (_, speed) => new MeltGradient(canvas, speed),
      () => ({ colors: this.colors(), grain: this.grain() }),
    );
  }
}
