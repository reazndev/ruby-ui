import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, computed, input, numberAttribute } from '@angular/core';
import { ngpMeter } from 'ng-primitives/meter';
import { RuSlidingNumber } from '../effects/sliding-number';
import { rangeFraction } from './progress';

/**
 * - `bar`: a −1 well track with ticks at the thresholds.
 * - `gauge`: a half-circle dial with the value in the middle.
 */
export type RuMeterVariant = 'bar' | 'gauge';

/**
 * A gauge for a known range, such as quota used. The fill turns warning at `warn` and danger at
 * `danger` (values in the same units as `value`). ARIA comes from the ng-primitives meter.
 *
 *   <ru-meter [value]="used()" [max]="quota()" [warn]="quota() * 0.75" [danger]="quota() * 0.9" />
 */
@Component({
  selector: 'ru-meter',
  imports: [RuSlidingNumber],
  template: `
    @if (variant() === 'gauge') {
      <svg class="ru-gauge" viewBox="0 0 100 56" aria-hidden="true">
        <path class="ru-gauge-track" d="M8 50 A42 42 0 0 1 92 50" pathLength="100" />
        <path class="ru-gauge-fill" d="M8 50 A42 42 0 0 1 92 50" pathLength="100" />
      </svg>
      @if (showValue()) {
        <ru-sliding-number class="ru-meter-value" [value]="fraction()" [format]="percent" aria-hidden="true" />
      }
    } @else {
      <span class="ru-meter-clip"><span class="ru-meter-fill"></span></span>
      @for (t of ticks(); track $index) {
        <span class="ru-meter-tick" [style.left.%]="t * 100"></span>
      }
    }
  `,
  host: {
    class: 'ru-meter',
    '[attr.data-variant]': 'variant()',
    '[attr.data-level]': 'level()',
    '[style.--p]': 'fraction()',
  },
  styleUrl: './meter.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuMeter {
  readonly value = input(0, { transform: numberAttribute });
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly warn = input<number | undefined, unknown>(undefined, { transform: (v) => (v == null ? undefined : numberAttribute(v)) });
  readonly danger = input<number | undefined, unknown>(undefined, { transform: (v) => (v == null ? undefined : numberAttribute(v)) });
  readonly variant = input<RuMeterVariant>('bar');
  readonly showValue = input(true, { transform: booleanAttribute });

  protected readonly percent: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 0 };
  protected readonly fraction = computed(() => rangeFraction(this.value(), this.min(), this.max()) ?? 0);
  protected readonly level = computed(() => {
    const v = this.value();
    const danger = this.danger();
    const warn = this.warn();
    if (danger !== undefined && v >= danger) return 'danger';
    if (warn !== undefined && v >= warn) return 'warning';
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
