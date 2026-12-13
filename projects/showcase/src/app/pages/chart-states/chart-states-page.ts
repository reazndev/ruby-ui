import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import {
  RubyAreaChart,
  RubyBarChart,
  RubyChartSeries,
  RubyChartState,
  RubyDonutChart,
  RubyLineChart,
} from '@reazndev/ruby-ui/charts';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { rubyRefreshCw } from '@reazndev/ruby-ui/icons';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { SC_KIT } from '../../kit/kit';
import { WEEKDAYS, dayLabels, requests, tokensByModel } from '../chart-data/chart-data';

@Component({
  selector: 'sc-chart-states-page',
  imports: [SC_KIT, RubyAreaChart, RubyBarChart, RubyButton, RubyCard, RubyDonutChart, RubyLineChart, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Chart states and mini" lede="Loading, empty and error, and the sparkline size.">
      <ruby-segmented class="pick" [value]="state()" (valueChange)="state.set($event ?? 'loading')" aria-label="State">
        @for (s of states; track s.id) {
          <button [rubyToggle]="s.id">{{ s.label }}</button>
        }
      </ruby-segmented>
      <div class="grid">
        <ruby-card class="card">
          <span class="title">Requests</span>
          <ruby-line-chart [state]="state()" [labels]="days" [series]="shown(line)" aria-label="Requests per day">
            <button rubyButton size="sm" variant="secondary" [icon]="retry" (click)="state.set('ready')">Retry</button>
          </ruby-line-chart>
        </ruby-card>
        <ruby-card class="card">
          <span class="title">Sessions</span>
          <ruby-bar-chart [state]="state()" [labels]="weekdays" [series]="shown(bars)" aria-label="Sessions per weekday">
            <button rubyButton size="sm" variant="secondary" [icon]="retry" (click)="state.set('ready')">Retry</button>
          </ruby-bar-chart>
        </ruby-card>
        <ruby-card class="card">
          <span class="title">Tokens by model</span>
          <ruby-donut-chart [state]="state()" [slices]="state() === 'loading' ? pendingSlices : state() === 'empty' ? [] : slices" label="Tokens" aria-label="Tokens by model">
            <button rubyButton size="sm" variant="secondary" [icon]="retry" (click)="state.set('ready')">Retry</button>
          </ruby-donut-chart>
        </ruby-card>
      </div>

      <sc-section title="Refetch keeps the frame">
        <ruby-card class="card wide">
          <span class="title">Tokens by model</span>
          <ruby-area-chart [state]="refetching() ? 'loading' : 'ready'" [labels]="days" [series]="area" [format]="compact" aria-label="Tokens per day by model" />
          <button rubyButton class="refetch" size="sm" variant="secondary" [icon]="retry" (click)="refetch()">Refetch</button>
        </ruby-card>
      </sc-section>

      <sc-section title="Mini">
        <ruby-card class="card stats">
          @for (s of minis; track s.label) {
            <div class="stat">
              <span class="label">{{ s.label }}</span>
              <span class="value">{{ s.value }}</span>
              @switch (s.kind) {
                @case ('line') {
                  <ruby-line-chart mini [labels]="days" [series]="s.series" [aria-label]="s.label + ' trend'" />
                }
                @case ('area') {
                  <ruby-area-chart mini [labels]="days" [series]="s.series" [aria-label]="s.label + ' trend'" />
                }
                @case ('bar') {
                  <ruby-bar-chart mini [labels]="weekdays" [series]="s.series" [aria-label]="s.label + ' per weekday'" />
                }
                @case ('donut') {
                  <ruby-donut-chart mini [slices]="slices" style="width: 32px" [aria-label]="s.label" />
                }
              }
            </div>
          }
        </ruby-card>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .pick { align-self: flex-start; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); gap: 16px; }
    .card { display: flex; flex-direction: column; gap: 10px; box-sizing: border-box; min-width: 0; }
    .wide { width: 100%; max-width: 720px; }
    .title { color: var(--fg-2); font-size: 13px; }
    .refetch { align-self: flex-start; }
    .stats { display: grid; gap: 14px; max-width: 360px; }
    .stat { display: grid; grid-template-columns: 1fr auto 120px; align-items: center; gap: 14px; }
    .label { color: var(--fg-2); font-size: 13px; }
    .value { color: var(--fg); font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; }
    .stat ruby-donut-chart { justify-self: end; }
  `,
})
export class ChartStatesPage {
  protected readonly retry = rubyRefreshCw;
  protected readonly compact: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 };
  protected readonly states: { id: RubyChartState; label: string }[] = [
    { id: 'loading', label: 'Loading' },
    { id: 'empty', label: 'Empty' },
    { id: 'error', label: 'Error' },
    { id: 'ready', label: 'Ready' },
  ];
  protected readonly state = signal<RubyChartState>('loading');
  /**
   * The first load knows the series' names but no values yet, so the legend draws as bones; an
   * empty result has neither.
   */
  protected shown(series: RubyChartSeries[]): RubyChartSeries[] {
    const state = this.state();
    return state === 'empty' ? [] : state === 'loading' ? series.map((s) => ({ ...s, values: [] })) : series;
  }
  protected readonly refetching = signal(false);
  protected readonly days = dayLabels(30);
  protected readonly weekdays = WEEKDAYS;
  protected readonly line = requests(30);
  protected readonly area = tokensByModel(30);
  protected readonly bars: RubyChartSeries[] = [{ name: 'Sessions', values: [312, 348, 371, 402, 356, 188, 142] }];
  protected readonly slices = [
    { name: 'Opus', value: 42 },
    { name: 'Sonnet', value: 29 },
    { name: 'Haiku', value: 18 },
    { name: 'Fable', value: 11 },
  ];
  protected readonly pendingSlices = this.slices.map((s) => ({ ...s, value: 0 }));
  protected readonly minis: { label: string; value: string; kind: 'line' | 'area' | 'bar' | 'donut'; series: RubyChartSeries[] }[] = [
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
