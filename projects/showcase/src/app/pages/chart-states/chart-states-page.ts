import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import {
  RubyAreaChart,
  RubyBarChart,
  type RubyChartSeries,
  type RubyChartState,
  RubyDonutChart,
  RubyLineChart,
} from '@reazndev/ruby-ui/charts';
import { rubyRefreshCw } from '@reazndev/ruby-ui/icons';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import {
  dayLabels,
  requests,
  tokensByModel,
  WEEKDAYS,
} from '@showcase/pages/chart-data/chart-data';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-chart-states-page',
  imports: [
    SC_KIT,
    RubyAreaChart,
    RubyBarChart,
    RubyButton,
    RubyCard,
    RubyDonutChart,
    RubyLineChart,
    RubySelect,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Chart states and mini"
      lede="Loading, empty and error, and the sparkline size."
    >
      <sc-section title="Loading">
        <div class="grid">
          <ruby-card class="card">
            <span class="title">Requests</span>
            <ruby-line-chart
              state="loading"
              [labels]="days"
              [series]="loadingLine"
              aria-label="Requests per day"
            />
          </ruby-card>
          <ruby-card class="card">
            <span class="title">Sessions</span>
            <ruby-bar-chart
              state="loading"
              [labels]="weekdays"
              [series]="loadingBars"
              aria-label="Sessions per weekday"
            />
          </ruby-card>
          <ruby-card class="card">
            <span class="title">Tokens by model</span>
            <ruby-donut-chart
              state="loading"
              [slices]="pendingSlices"
              label="Tokens"
              aria-label="Tokens by model"
            />
          </ruby-card>
        </div>
      </sc-section>

      <sc-section title="Empty">
        <ng-container *rubyLazy>
          <div class="grid">
            <ruby-card class="card">
              <span class="title">Requests</span>
              <ruby-line-chart
                state="empty"
                [labels]="days"
                [series]="[]"
                aria-label="Requests per day"
              />
            </ruby-card>
            <ruby-card class="card">
              <span class="title">Sessions</span>
              <ruby-bar-chart
                state="empty"
                [labels]="weekdays"
                [series]="[]"
                aria-label="Sessions per weekday"
              />
            </ruby-card>
            <ruby-card class="card">
              <span class="title">Tokens by model</span>
              <ruby-donut-chart
                state="empty"
                [slices]="[]"
                label="Tokens"
                aria-label="Tokens by model"
              />
            </ruby-card>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Error">
        <ng-container *rubyLazy>
          <div class="grid">
            <ruby-card class="card">
              <span class="title">Requests</span>
              <ruby-line-chart
                state="error"
                [labels]="days"
                [series]="[]"
                aria-label="Requests per day"
              >
                <button
                  rubyButton
                  size="sm"
                  variant="secondary"
                  [icon]="retry"
                  >Retry</button
                >
              </ruby-line-chart>
            </ruby-card>
            <ruby-card class="card">
              <span class="title">Sessions</span>
              <ruby-bar-chart
                state="error"
                [labels]="weekdays"
                [series]="[]"
                aria-label="Sessions per weekday"
              >
                <button
                  rubyButton
                  size="sm"
                  variant="secondary"
                  [icon]="retry"
                  >Retry</button
                >
              </ruby-bar-chart>
            </ruby-card>
            <ruby-card class="card">
              <span class="title">Tokens by model</span>
              <ruby-donut-chart
                state="error"
                [slices]="[]"
                label="Tokens"
                aria-label="Tokens by model"
              >
                <button
                  rubyButton
                  size="sm"
                  variant="secondary"
                  [icon]="retry"
                  >Retry</button
                >
              </ruby-donut-chart>
            </ruby-card>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Refetch keeps the frame">
        <ng-container *rubyLazy>
          <ruby-card class="card wide">
            <span class="title">Tokens by model</span>
            <ruby-area-chart
              [state]="refetching() ? 'loading' : 'ready'"
              [labels]="days"
              [series]="area"
              [format]="compact"
              aria-label="Tokens per day by model"
            />
            <button
              rubyButton
              class="refetch"
              size="sm"
              variant="secondary"
              [icon]="retry"
              (click)="refetch()"
              >Refetch</button
            >
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Mini">
        <ng-container *rubyLazy>
          <ruby-card class="card stats">
            @for (s of minis; track s.label) {
              <div class="stat">
                <span class="label">{{ s.label }}</span>
                <span class="value">{{ s.value }}</span>
                @switch (s.kind) {
                  @case ('line') {
                    <ruby-line-chart
                      mini
                      [labels]="days"
                      [series]="s.series"
                      [aria-label]="s.label + ' trend'"
                    />
                  }
                  @case ('area') {
                    <ruby-area-chart
                      mini
                      [labels]="days"
                      [series]="s.series"
                      [aria-label]="s.label + ' trend'"
                    />
                  }
                  @case ('bar') {
                    <ruby-bar-chart
                      mini
                      [labels]="weekdays"
                      [series]="s.series"
                      [aria-label]="s.label + ' per weekday'"
                    />
                  }
                  @case ('donut') {
                    <ruby-donut-chart
                      mini
                      [slices]="slices"
                      style="width: 32px"
                      [aria-label]="s.label"
                    />
                  }
                }
              </div>
            }
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ state: state() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >State
            <ruby-select
              [options]="stateOptions"
              [value]="state()"
              (valueChange)="state.set($event ?? 'ready')"
              aria-label="State"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-card class="card wide">
            <span class="title">Requests</span>
            <ruby-line-chart
              [state]="state()"
              [labels]="days"
              [series]="line"
              aria-label="Requests per day"
            />
          </ruby-card>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .grid {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 190px), 1fr));
      gap: 16px;
    }
    .card {
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-sizing: border-box;
      min-width: 0;
    }
    .wide {
      width: 100%;
      max-width: 720px;
    }
    .title {
      color: var(--fg-2);
      font-size: 13px;
    }
    .refetch {
      align-self: flex-start;
    }
    .stats {
      display: grid;
      gap: 14px;
      max-width: 360px;
    }
    .stat {
      display: grid;
      grid-template-columns: 1fr auto 120px;
      align-items: center;
      gap: 14px;
    }
    .label {
      color: var(--fg-2);
      font-size: 13px;
    }
    .value {
      color: var(--fg);
      font-size: 14px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
    .stat ruby-donut-chart {
      justify-self: end;
    }
  `,
})
export class ChartStatesPage {
  protected readonly retry = rubyRefreshCw;
  protected readonly compact: Intl.NumberFormatOptions = {
    notation: 'compact',
    maximumFractionDigits: 1,
  };
  protected readonly state = signal<RubyChartState>('ready');
  protected readonly stateOptions = pickOptions<RubyChartState>([
    'ready',
    'loading',
    'empty',
    'error',
  ]);
  /** The first load knows the series' names but no values yet, so the legend draws as bones. */
  protected readonly loadingLine = requests(30).map((s) => ({ ...s, values: [] }));
  protected readonly loadingBars: RubyChartSeries[] = [{ name: 'Sessions', values: [] }];
  protected readonly refetching = signal(false);
  protected readonly days = dayLabels(30);
  protected readonly weekdays = WEEKDAYS;
  protected readonly line = requests(30);
  protected readonly area = tokensByModel(30);
  protected readonly bars: RubyChartSeries[] = [
    { name: 'Sessions', values: [312, 348, 371, 402, 356, 188, 142] },
  ];
  protected readonly slices = [
    { name: 'Opus', value: 42 },
    { name: 'Sonnet', value: 29 },
    { name: 'Haiku', value: 18 },
    { name: 'Fable', value: 11 },
  ];
  protected readonly pendingSlices = this.slices.map((s) => ({ ...s, value: 0 }));
  protected readonly minis: Array<{
    label: string;
    value: string;
    kind: 'line' | 'area' | 'bar' | 'donut';
    series: RubyChartSeries[];
  }> = [
    { label: 'Requests', value: '128K', kind: 'line', series: requests(30).slice(0, 1) },
    { label: 'Tokens', value: '3.1M', kind: 'area', series: tokensByModel(30).slice(0, 1) },
    { label: 'Sessions', value: '2,119', kind: 'bar', series: this.bars },
    { label: 'Models', value: '4', kind: 'donut', series: [] },
  ];

  private timer: ReturnType<typeof setTimeout> | undefined;
  protected refetch(): void {
    this.refetching.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.refetching.set(false), 1600);
  }
}
