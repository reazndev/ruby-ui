import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';
import { ngpMeter } from 'ng-primitives/meter';

import { rangeFraction } from './progress';
import { RubySlidingNumber } from '../effects/sliding-number';

/**
 * - `bar`: a −1 well track with ticks at the thresholds.
 * - `gauge`: a half-circle dial with the value in the middle.
 */
export type RubyMeterVariant = 'bar' | 'gauge';

/**
 * A gauge for a known range, such as quota used. The fill turns warning at `warn` and danger at
 * `danger` (values in the same units as `value`). ARIA comes from the ng-primitives meter.
 *
 *   <ruby-meter [value]="used()" [max]="quota()" [warn]="quota() * 0.75" [danger]="quota() * 0.9" />
 */
@Component({
  selector: 'ruby-meter',
  imports: [RubySlidingNumber],
  template: `
    @if (variant() === 'gauge') {
      <svg
        class="ruby-gauge"
        viewBox="0 0 100 56"
        aria-hidden="true"
      >
        <path
          class="ruby-gauge-track"
          d="M8 50 A42 42 0 0 1 92 50"
          pathLength="100"
        />
        <path
          class="ruby-gauge-fill"
          d="M8 50 A42 42 0 0 1 92 50"
          pathLength="100"
        />
      </svg>
      @if (showValue()) {
        <ruby-sliding-number
          class="ruby-meter-value"
          [value]="fraction()"
          [format]="percent"
          aria-hidden="true"
        />
      }
    } @else {
      <span class="ruby-meter-clip"><span class="ruby-meter-fill"></span></span>
      @for (t of ticks(); track $index) {
        <span
          class="ruby-meter-tick"
          [style.inset-inline-start.%]="t * 100"
        ></span>
      }
    }
  `,
  host: {
    class: 'ruby-meter',
    '[attr.data-variant]': 'variant()',
    '[attr.data-level]': 'level()',
    '[attr.data-empty]': 'fraction() === 0 ? "" : null',
    '[style.--p]': 'fraction()',
  },
  styleUrl: './meter.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyMeter {
  readonly value = input(0, { transform: numberAttribute });
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly warn = input<number | undefined, unknown>(undefined, {
    transform: (v) => (v == null ? undefined : numberAttribute(v)),
  });
  readonly danger = input<number | undefined, unknown>(undefined, {
    transform: (v) => (v == null ? undefined : numberAttribute(v)),
  });
  readonly variant = input<RubyMeterVariant>('bar');
  readonly showValue = input(true, { transform: booleanAttribute });

  protected readonly percent: Intl.NumberFormatOptions = {
    style: 'percent',
    maximumFractionDigits: 0,
  };
  protected readonly fraction = computed(
    () => rangeFraction(this.value(), this.min(), this.max()) ?? 0,
  );
  protected readonly level = computed(() => {
    const v = this.value();
    const danger = this.danger();
    const warn = this.warn();
    if (danger !== undefined && v >= danger) {
      return 'danger';
    }
    if (warn !== undefined && v >= warn) {
      return 'warning';
    }
    return 'normal';
  });
  protected readonly ticks = computed(() =>
    [this.warn(), this.danger()]
      .filter((t): t is number => t !== undefined)
      .map((t) => rangeFraction(t, this.min(), this.max())!),
  );

  constructor() {
    ngpMeter({ value: this.value, min: this.min, max: this.max });
  }
}
