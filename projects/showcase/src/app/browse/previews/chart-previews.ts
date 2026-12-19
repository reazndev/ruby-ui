import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  RubyAreaChart,
  RubyBarChart,
  type RubyChartSeries,
  type RubyChartSlice,
  type RubyChartState,
  RubyDonutChart,
  RubyLineChart,
} from '@reazndev/ruby-ui/charts';
import { previewLoop } from '@showcase/browse/preview';
import {
  dayLabels,
  jitter,
  requests,
  tokensByModel,
  WEEKDAYS,
} from '@showcase/pages/chart-data/chart-data';

/** The washes morph from 7 to 30 to 90 days. */
@Component({
  selector: 'sc-area-chart-preview',
  imports: [RubyAreaChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-area-chart
    class="chart"
    [labels]="labels()"
    [series]="series()"
    [format]="compact"
    aria-label="Tokens per day by model"
  />`,
  styles: ':host { width: 100%; } .chart { --chart-h: 150px; }',
})
export class AreaChartPreview {
  protected readonly compact: Intl.NumberFormatOptions = {
    notation: 'compact',
    maximumFractionDigits: 1,
  };
  private readonly days = signal(30);
  protected readonly labels = computed(() => dayLabels(this.days()));
  protected readonly series = computed(() => tokensByModel(this.days()));

  constructor() {
    previewLoop([30, 90, 7].map((d) => () => this.days.set(d)));
  }
}

const SESSIONS = [312, 348, 371, 402, 356, 188, 142];

/** One column at a time is in focus while the data shuffles. */
@Component({
  selector: 'sc-bar-chart-preview',
  imports: [RubyBarChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-bar-chart
    class="chart"
    [labels]="weekdays"
    [series]="series()"
    [active]="active()"
    aria-label="Sessions per weekday"
  />`,
  styles: ':host { width: 100%; } .chart { --chart-h: 150px; }',
})
export class BarChartPreview {
  protected readonly weekdays = WEEKDAYS;
  private readonly seed = signal(0);
  protected readonly series = computed<RubyChartSeries[]>(() => [
    { name: 'Sessions', values: this.seed() !== 0 ? jitter(SESSIONS, this.seed() * 31) : SESSIONS },
  ]);
  protected readonly active = signal<number | null>(null);

  constructor() {
    const show = (seed: number, active: number | null) => () => {
      this.seed.set(seed);
      this.active.set(active);
    };
    previewLoop([show(0, null), show(0, 1), show(1, 1), show(1, 0), show(2, null)]);
  }
}

const NAMES = ['Opus', 'Sonnet', 'Haiku', 'Fable'];
const TOKENS = [4_210_000, 2_870_000, 1_140_000, 560_000];

/** The ring reads one slice after another in its middle, then the shares shift. */
@Component({
  selector: 'sc-donut-chart-preview',
  imports: [RubyDonutChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-donut-chart
    [slices]="slices()"
    [active]="active()"
    [format]="compact"
    label="Tokens"
    aria-label="Tokens by model"
  />`,
  styles: ':host { width: 100%; --chart-h: 104px; font-size: 13px; }',
})
export class DonutChartPreview {
  protected readonly compact: Intl.NumberFormatOptions = {
    notation: 'compact',
    maximumFractionDigits: 1,
  };
  private readonly seed = signal(0);
  protected readonly slices = computed<RubyChartSlice[]>(() => {
    const values = this.seed() !== 0 ? jitter(TOKENS, this.seed() * 13) : TOKENS;
    return NAMES.map((name, i) => ({ name, value: values[i] }));
  });
  protected readonly active = signal<number | null>(null);

  constructor() {
    const show = (seed: number, active: number | null) => () => {
      this.seed.set(seed);
      this.active.set(active);
    };
    previewLoop([show(0, null), show(0, 0), show(0, 1), show(1, null), show(1, 2)]);
  }
}

/** The same chart loading, filled, empty and failed. */
@Component({
  selector: 'sc-chart-states-preview',
  imports: [RubyLineChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-line-chart
    class="chart"
    [state]="state()"
    [labels]="days"
    [series]="state() === 'empty' ? [] : line"
    aria-label="Requests per day"
  />`,
  styles: ':host { width: 100%; } .chart { --chart-h: 150px; }',
})
export class ChartStatesPreview {
  protected readonly days = dayLabels(14);
  protected readonly line = requests(14).slice(0, 1);
  protected readonly state = signal<RubyChartState>('ready');

  constructor() {
    previewLoop(
      (['ready', 'loading', 'ready', 'empty', 'error'] as const).map(
        (s) => () => this.state.set(s),
      ),
    );
  }
}
