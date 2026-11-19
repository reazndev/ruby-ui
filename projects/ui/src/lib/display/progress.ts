import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, computed, input, numberAttribute } from '@angular/core';
import { ngpProgress } from 'ng-primitives/progress';
import { RuSlidingNumber } from '../effects/sliding-number';

/**
 * - `bar`: a −2 well track with a raised ruby fill that springs to each value.
 * - `segments`: a row of cells that light up one after another.
 * - `ring`: a circular track with a ruby arc; `showValue` puts the percent in the middle.
 */
export type RuProgressVariant = 'bar' | 'segments' | 'ring';

const nullableNumber = (v: unknown) => (v === null || v === undefined || v === '' ? null : numberAttribute(v, 0));

/** Clamped 0..1 position of a value in its range, or null when there is no value. */
export function rangeFraction(value: number | null, min: number, max: number): number | null {
  if (value === null) return null;
  return max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
}

/**
 * A linear or circular progress indicator. `value` null means indeterminate: a shimmer travels
 * along the track (static at Instant). ARIA comes from the ng-primitives progress.
 *
 *   <ru-progress [value]="42" aria-label="Upload" />
 *   <ru-progress variant="ring" [value]="done()" [max]="total()" showValue />
 */
@Component({
  selector: 'ru-progress',
  imports: [RuSlidingNumber],
  template: `
    @switch (variant()) {
      @case ('ring') {
        <svg class="ru-progress-ring" viewBox="0 0 48 48" aria-hidden="true">
          <circle class="ru-ring-track" cx="24" cy="24" r="20" pathLength="100" />
          <circle class="ru-ring-fill" cx="24" cy="24" r="20" pathLength="100" />
        </svg>
        @if (showValue() && fraction() !== null) {
          <ru-sliding-number class="ru-progress-value" [value]="fraction()!" [format]="percent" aria-hidden="true" />
        }
      }
      @case ('segments') {
        @for (i of cells(); track i) {
          <span class="ru-progress-cell" [style.--i]="i" [attr.data-lit]="lit() > i ? '' : null"></span>
        }
      }
      @default {
        <span class="ru-progress-fill"></span>
      }
    }
  `,
  host: {
    class: 'ru-progress',
    '[attr.data-variant]': 'variant()',
    '[style.--p]': 'fraction() ?? 0',
    '[style.--size.px]': 'variant() === "ring" ? size() : null',
  },
  styleUrl: './progress.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuProgress {
  readonly value = input<number | null, unknown>(null, { transform: nullableNumber });
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly variant = input<RuProgressVariant>('bar');
  /** Cells in the `segments` variant. */
  readonly segments = input(12, { transform: numberAttribute });
  /** Diameter of the `ring` variant in px. */
  readonly size = input(48, { transform: numberAttribute });
  readonly showValue = input(false, { transform: booleanAttribute });

  protected readonly fraction = computed(() => rangeFraction(this.value(), this.min(), this.max()));
  protected readonly cells = computed(() => Array.from({ length: this.segments() }, (_, i) => i));
  protected readonly lit = computed(() => Math.round((this.fraction() ?? 0) * this.segments()));
  protected readonly percent: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 0 };

  constructor() {
    ngpProgress({ value: this.value, min: this.min, max: this.max });
  }
}
