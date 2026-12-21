import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  type ElementRef,
  input,
  numberAttribute,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { ngpProgress, type NgpProgressValueTextFn } from 'ng-primitives/progress';

import { RubySlidingNumber } from '../effects/sliding-number';
import { spinWhile } from '../feedback/spin';

/**
 * - `bar`: a −1 well track with a raised ruby fill that springs to each value.
 * - `ring`: a circular track with a ruby arc; `showValue` puts the percent in the middle.
 */
export type RubyProgressVariant = 'bar' | 'ring';

/** One turn of the indeterminate ring at speed ×1, in ms. */
const RING_TURN = 1150;

const nullableNumber = (v: unknown) =>
  v === null || v === undefined || v === '' ? null : numberAttribute(v, 0);

/** Clamped 0..1 position of a value in its range, or null when there is no value. */
export function rangeFraction(value: number | null, min: number, max: number): number | null {
  if (value === null) {
    return null;
  }
  return max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
}

/**
 * A linear or circular progress indicator. `value` null means indeterminate: a shimmer travels
 * along the track (static at Instant). ARIA comes from the ng-primitives progress.
 *
 *   <ruby-progress [value]="42" aria-label="Upload" />
 *   <ruby-progress variant="ring" [value]="done()" [max]="total()" showValue />
 */
@Component({
  selector: 'ruby-progress',
  imports: [RubySlidingNumber],
  template: `
    @switch (variant()) {
      @case ('ring') {
        <svg
          #ring
          class="ruby-progress-ring"
          viewBox="0 0 48 48"
          aria-hidden="true"
        >
          <circle
            class="ruby-ring-track"
            cx="24"
            cy="24"
            r="20"
            pathLength="100"
          />
          <circle
            class="ruby-ring-fill"
            cx="24"
            cy="24"
            r="20"
            pathLength="100"
          />
        </svg>
        @if (showValue() && fraction() !== null) {
          <ruby-sliding-number
            class="ruby-progress-value"
            [value]="fraction()!"
            [format]="percent"
            aria-hidden="true"
          />
        }
      }
      @default {
        <span class="ruby-progress-fill"></span>
      }
    }
  `,
  host: {
    class: 'ruby-progress',
    '[attr.data-variant]': 'variant()',
    '[attr.data-empty]': 'fraction() === 0 ? "" : null',
    '[style.--p]': 'fraction() ?? 0',
    '[style.--size.px]': 'variant() === "ring" ? size() : null',
  },
  styleUrl: './progress.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyProgress {
  readonly value = input<number | null, unknown>(null, { transform: nullableNumber });
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly variant = input<RubyProgressVariant>('bar');
  /** Diameter of the `ring` variant in px. */
  readonly size = input(48, { transform: numberAttribute });
  readonly valueLabel = input<NgpProgressValueTextFn>(
    (value, max, min) => `${Math.round((rangeFraction(value, min, max) ?? 0) * 100)}%`,
  );
  readonly showValue = input(false, { transform: booleanAttribute });

  protected readonly fraction = computed(() => rangeFraction(this.value(), this.min(), this.max()));
  protected readonly percent: Intl.NumberFormatOptions = {
    style: 'percent',
    maximumFractionDigits: 0,
  };

  private readonly ring = viewChild<ElementRef<SVGElement>>('ring');

  constructor() {
    ngpProgress({ valueLabel: this.valueLabel, value: this.value, min: this.min, max: this.max });
    spinWhile(this.ring, () => this.fraction() === null, RING_TURN);
  }
}
