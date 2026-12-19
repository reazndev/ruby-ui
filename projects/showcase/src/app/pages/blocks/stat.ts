import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  LOCALE_ID,
  ViewEncapsulation,
} from '@angular/core';
import { RubyProgress } from '@reazndev/ruby-ui/display';
import { RubySlidingNumber } from '@reazndev/ruby-ui/effects';
import { rubyArrowUpRight, RubyIcon } from '@reazndev/ruby-ui/icons';

const PERCENT: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 1 };

/**
 * A metric: label, value (rolls with the sliding number), an optional trend and an optional goal
 * bar. Put it in a `ruby-card` for a stat card: −1 by default, or on the ground with a goal.
 *
 *   <ruby-card><app-stat label="Revenue" [value]="12480" [format]="eur" [trend]="0.124" /></ruby-card>
 *   <ruby-card layer="0"><app-stat label="Signups" [value]="312" [goal]="500" /></ruby-card>
 *
 * `trend` is a fraction (0.124 = +12.4%). `goodWhen` says which direction is good, which picks
 * the success or danger color. `goal` adds a progress bar from zero to the goal, with the goal
 * below it in the value's format.
 */
@Component({
  selector: 'app-stat',
  imports: [RubySlidingNumber, RubyIcon, RubyProgress],
  template: `
    @if (label()) {
      <span class="app-stat-label">{{ label() }}</span>
    }
    <ruby-sliding-number
      class="app-stat-value"
      [value]="value()"
      [format]="format()"
      [locale]="locale()"
    />
    @if (trend() !== undefined) {
      <span
        class="app-stat-trend"
        [attr.data-good]="good()"
        [attr.data-dir]="direction()"
      >
        <ruby-icon [icon]="arrow" />
        <ruby-sliding-number
          [value]="magnitude()"
          [format]="percent"
          [locale]="locale()"
        />
      </span>
    }
    @if (goal() !== undefined) {
      <ruby-progress
        class="app-stat-goal"
        [value]="value()"
        [max]="goal()!"
        aria-label="Goal"
      />
      <span class="app-stat-goal-label">Goal {{ goalText() }}</span>
    }
    <ng-content />
  `,
  host: { class: 'app-stat' },
  styles: `
    .app-stat {
      display: grid;
      gap: 2px;
      justify-items: start;
      min-width: 0;
    }
    .app-stat-label {
      font-size: 13px;
      color: var(--fg-2);
    }
    .app-stat-value {
      font-size: var(--stat-size, 36px);
      font-weight: 650;
      letter-spacing: -0.03em;
      line-height: 1.15;
      color: var(--fg);
    }
    .app-stat-trend {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 13px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--fg-3);
    }
    .app-stat-trend[data-good='true'] {
      color: var(--success-fg);
    }
    .app-stat-trend[data-good='false'] {
      color: var(--danger-fg);
    }
    .app-stat-trend ruby-icon {
      transition: rotate var(--t-morph) var(--ease-spring);
    }
    .app-stat-trend[data-dir='down'] ruby-icon {
      rotate: 90deg;
    }
    .app-stat-goal {
      justify-self: stretch;
      margin-top: 12px;
    }
    .app-stat-goal-label {
      margin-top: 6px;
      font-size: 12px;
      color: var(--fg-3);
      font-variant-numeric: tabular-nums;
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScStat {
  readonly label = input<string>();
  readonly value = input.required<number>();
  readonly format = input<Intl.NumberFormatOptions>();
  readonly trend = input<number>();
  readonly goal = input<number>();
  readonly goodWhen = input<'up' | 'down'>('up');
  readonly locale = input<string>(inject(LOCALE_ID));

  protected readonly arrow = rubyArrowUpRight;
  protected readonly percent = PERCENT;
  protected readonly direction = computed(() => ((this.trend() ?? 0) < 0 ? 'down' : 'up'));
  protected readonly magnitude = computed(() => Math.abs(this.trend() ?? 0));
  protected readonly goalText = computed(() =>
    new Intl.NumberFormat(this.locale(), this.format()).format(this.goal() ?? 0),
  );
  protected readonly good = computed(() =>
    (this.trend() ?? 0) !== 0 ? this.direction() === this.goodWhen() : null,
  );
}
