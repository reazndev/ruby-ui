import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubyBarChart, RubyChartSeries } from '@reazndev/ruby-ui/charts';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { rubyShuffle } from '@reazndev/ruby-ui/icons';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { SC_KIT } from '../../kit/kit';
import { WEEKDAYS, jitter } from '../chart-data/chart-data';

const SESSIONS = [312, 348, 371, 402, 356, 188, 142];
const MODELS = ['Opus 5.5', 'Sonnet 5.5', 'Haiku 5.5', 'Fable 5.2', 'Embed'];
const SPEND = [412, 268, 97, 74, 21];

@Component({
  selector: 'sc-chart-bar-page',
  imports: [SC_KIT, RubyBarChart, RubyButton, RubyCard, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Bar chart" lede="Compare amounts. Columns, ranked bars, groups and stacks.">
      <div class="controls">
        <button rubyButton variant="secondary" [icon]="shuffleIcon" (click)="seed.set(seed() + 1)">Shuffle data</button>
        <ruby-segmented [value]="focus()" (valueChange)="focus.set($event ?? 'auto')" aria-label="Focused bar">
          <button rubyToggle="auto">Largest</button>
          <button rubyToggle="last">Smallest</button>
        </ruby-segmented>
      </div>
      <sc-section title="Columns and ranked bars">
        <div class="pair">
          <ruby-card class="card">
            <span class="title">Sessions</span>
            <ruby-bar-chart [labels]="weekdays" [series]="sessions()" aria-label="Sessions per weekday" />
          </ruby-card>
          <ruby-card class="card">
            <span class="title">Spend by model</span>
            <ruby-bar-chart orientation="horizontal" [labels]="ranked().labels" [series]="ranked().series" [focus]="focus() === 'last' ? ranked().labels.length - 1 : undefined" [format]="eur" style="--chart-h: 200px" aria-label="Spend by model" />
          </ruby-card>
        </div>
      </sc-section>
      <sc-section title="Grouped and stacked">
        <div class="pair">
          <ruby-card class="card">
            <span class="title">Sessions by client</span>
            <ruby-bar-chart [labels]="weekdays" [series]="byClient()" aria-label="Sessions per weekday by client" />
          </ruby-card>
          <ruby-card class="card">
            <span class="title">Sessions by client</span>
            <ruby-bar-chart layout="stacked" [labels]="weekdays" [series]="byClient()" aria-label="Sessions per weekday by client, stacked" />
          </ruby-card>
          <ruby-card class="card">
            <span class="title">Spend by model and month</span>
            <ruby-bar-chart layout="stacked" orientation="horizontal" [labels]="models" [series]="spendByMonth()" [format]="eur" style="--chart-h: 220px" aria-label="Spend by model and month" />
          </ruby-card>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls { display: flex; flex-wrap: wrap; gap: 8px; }
    .card { display: flex; flex-direction: column; gap: 10px; width: 100%; box-sizing: border-box; min-width: 0; }
    .title { color: var(--fg-2); font-size: 13px; }
    .pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 16px; width: 100%; }
  `,
})
export class ChartBarPage {
  protected readonly shuffleIcon = rubyShuffle;
  protected readonly weekdays = WEEKDAYS;
  protected readonly models = MODELS;
  protected readonly eur: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 };
  protected readonly seed = signal(0);
  protected readonly focus = signal<'auto' | 'last'>('auto');
  private readonly mix = (values: readonly number[], k: number) => (this.seed() ? jitter(values, this.seed() * 31 + k) : values.map(Math.round));

  protected readonly sessions = computed<RubyChartSeries[]>(() => [{ name: 'Sessions', values: this.mix(SESSIONS, 1) }]);
  /** Ranked bars stay sorted, largest first, whatever the shuffle does. */
  protected readonly ranked = computed(() => {
    const rows = this.mix(SPEND, 2)
      .map((value, i) => ({ value, label: MODELS[i] }))
      .sort((a, b) => b.value - a.value);
    return { labels: rows.map((r) => r.label), series: [{ name: 'Spend', values: rows.map((r) => r.value) }] as RubyChartSeries[] };
  });
  protected readonly byClient = computed<RubyChartSeries[]>(() => [
    { name: 'Web', values: this.mix(SESSIONS, 3) },
    { name: 'CLI', values: this.mix(SESSIONS.map((v) => v * 0.6), 4) },
    { name: 'API', values: this.mix(SESSIONS.map((v) => v * 0.35), 5) },
  ]);
  protected readonly spendByMonth = computed<RubyChartSeries[]>(() => [
    { name: 'September', values: this.mix(SPEND.map((v) => v * 0.8), 6) },
    { name: 'October', values: this.mix(SPEND.map((v) => v * 0.9), 7) },
    { name: 'November', values: this.mix(SPEND, 8) },
  ]);
}
