import { ChangeDetectionStrategy, Component, LOCALE_ID, ViewEncapsulation, computed, inject, input } from '@angular/core';
import { RuSlidingNumber } from '../effects/sliding-number';
import { RuIcon } from '../icons/icon';
import { ruArrowUpRight } from '../icons/icons';

const PERCENT: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 1 };

/**
 * A metric: label, value (rolls with the sliding number) and an optional trend. Put it in a
 * `ru-card` for a stat card; give the card a `ruCardAction` for the notched version.
 *
 *   <ru-card><ru-stat label="Revenue" [value]="12480" [format]="eur" [trend]="0.124" /></ru-card>
 *
 * `trend` is a fraction (0.124 = +12.4%). `goodWhen` says which direction is good, which picks
 * the success or danger color.
 */
@Component({
  selector: 'ru-stat',
  imports: [RuSlidingNumber, RuIcon],
  template: `
    @if (label()) {
      <span class="ru-stat-label">{{ label() }}</span>
    }
    <ru-sliding-number class="ru-stat-value" [value]="value()" [format]="format()" [locale]="locale()" />
    @if (trend() !== undefined) {
      <span class="ru-stat-trend" [attr.data-good]="good()" [attr.data-dir]="direction()">
        <ru-icon [icon]="arrow" />
        <ru-sliding-number [value]="magnitude()" [format]="percent" [locale]="locale()" />
      </span>
    }
    <ng-content />
  `,
  host: { class: 'ru-stat' },
  styles: `
    .ru-stat { display: grid; gap: 2px; justify-items: start; min-width: 0; }
    .ru-stat-label { font-size: 13px; color: var(--fg-2); }
    .ru-stat-value {
      font-size: var(--stat-size, 36px);
      font-weight: 650;
      letter-spacing: -0.03em;
      line-height: 1.15;
      color: var(--fg);
    }
    .ru-stat-trend {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 13px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--fg-3);
    }
    .ru-stat-trend[data-good='true'] { color: var(--success-fg); }
    .ru-stat-trend[data-good='false'] { color: var(--danger-fg); }
    .ru-stat-trend ru-icon { transition: rotate var(--t-morph) var(--ease-spring); }
    .ru-stat-trend[data-dir='down'] ru-icon { rotate: 90deg; }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuStat {
  readonly label = input<string>();
  readonly value = input.required<number>();
  readonly format = input<Intl.NumberFormatOptions>();
  readonly trend = input<number>();
  readonly goodWhen = input<'up' | 'down'>('up');
  readonly locale = input<string>(inject(LOCALE_ID));

  protected readonly arrow = ruArrowUpRight;
  protected readonly percent = PERCENT;
  protected readonly direction = computed(() => ((this.trend() ?? 0) < 0 ? 'down' : 'up'));
  protected readonly magnitude = computed(() => Math.abs(this.trend() ?? 0));
  protected readonly good = computed(() => (this.trend() ? this.direction() === this.goodWhen() : null));
}
