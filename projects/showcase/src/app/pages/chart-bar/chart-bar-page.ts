import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuBarChart, RuBarChartLook, RuButton, RuCard, RuChartSeries, ruShuffle } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { WEEKDAYS, jitter } from '../chart-data/chart-data';

const SESSIONS = [312, 348, 371, 402, 356, 188, 142];
const MODELS = ['Opus 5.5', 'Sonnet 5.5', 'Haiku 5.5', 'Fable 5.2', 'Embed'];
const SPEND = [412, 268, 97, 74, 21];

@Component({
  selector: 'sc-chart-bar-page',
  imports: [SC_KIT, RuBarChart, RuButton, RuCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Bar chart" lede="Compare amounts. Columns, ranked bars, groups and stacks.">
      <button ruButton class="shuffle" variant="secondary" [icon]="shuffleIcon" (click)="seed.set(seed() + 1)">Shuffle data</button>
      <sc-versions id="Columns">
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-card class="card">
              <span class="title">Sessions</span>
              <ru-bar-chart [look]="v.look" [labels]="weekdays" [series]="sessions()" aria-label="Sessions per weekday" />
            </ru-card>
          </sc-version>
        }
      </sc-versions>
      <sc-versions id="Ranked bars">
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-card class="card">
              <span class="title">Spend by model</span>
              <ru-bar-chart
                [look]="v.look"
                orientation="horizontal"
                [labels]="models"
                [series]="spend()"
                [format]="eur"
                style="--chart-h: 200px"
                aria-label="Spend by model"
              />
            </ru-card>
          </sc-version>
        }
      </sc-versions>
      <sc-section title="Grouped and stacked">
        <div class="pair">
          <ru-card class="card">
            <span class="title">Sessions by client</span>
            <ru-bar-chart [labels]="weekdays" [series]="byClient()" aria-label="Sessions per weekday by client" />
          </ru-card>
          <ru-card class="card">
            <span class="title">Sessions by client</span>
            <ru-bar-chart layout="stacked" [labels]="weekdays" [series]="byClient()" aria-label="Sessions per weekday by client, stacked" />
          </ru-card>
          <ru-card class="card">
            <span class="title">Spend by model and month</span>
            <ru-bar-chart layout="stacked" orientation="horizontal" [labels]="models" [series]="spendByMonth()" [format]="eur" style="--chart-h: 220px" aria-label="Spend by model and month" />
          </ru-card>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .shuffle { align-self: flex-start; }
    sc-version { --stage-pad: 12px; }
    .card { display: flex; flex-direction: column; gap: 10px; width: 100%; box-sizing: border-box; min-width: 0; }
    .title { color: var(--fg-2); font-size: 13px; }
    .pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr)); gap: 16px; width: 100%; }
  `,
})
export class ChartBarPage {
  protected readonly shuffleIcon = ruShuffle;
  protected readonly weekdays = WEEKDAYS;
  protected readonly models = MODELS;
  protected readonly eur: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 };
  protected readonly versions: { name: string; label: string; look: RuBarChartLook }[] = [
    { name: 'A', label: 'Soft caps', look: 'soft' },
    { name: 'B', label: 'Tracks', look: 'track' },
    { name: 'C', label: 'Focus one', look: 'focus' },
  ];
  protected readonly seed = signal(0);
  private readonly mix = (values: readonly number[], k: number) => (this.seed() ? jitter(values, this.seed() * 31 + k) : [...values]);

  protected readonly sessions = computed<RuChartSeries[]>(() => [{ name: 'Sessions', values: this.mix(SESSIONS, 1) }]);
  protected readonly spend = computed<RuChartSeries[]>(() => {
    const values = this.mix(SPEND, 2);
    return [{ name: 'Spend', values }];
  });
  protected readonly byClient = computed<RuChartSeries[]>(() => [
    { name: 'Web', values: this.mix(SESSIONS, 3) },
    { name: 'CLI', values: this.mix(SESSIONS.map((v) => v * 0.6), 4) },
    { name: 'API', values: this.mix(SESSIONS.map((v) => v * 0.35), 5) },
  ]);
  protected readonly spendByMonth = computed<RuChartSeries[]>(() => [
    { name: 'September', values: this.mix(SPEND.map((v) => v * 0.8), 6) },
    { name: 'October', values: this.mix(SPEND.map((v) => v * 0.9), 7) },
    { name: 'November', values: this.mix(SPEND, 8) },
  ]);
}
