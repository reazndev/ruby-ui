import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuAreaChart, RuAreaStack, RuCard, RuSegmented, RuToggle } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { CHART_RANGES, ChartRange, dayLabels, tokensByModel } from '../chart-data/chart-data';

@Component({
  selector: 'sc-chart-area-page',
  imports: [SC_KIT, RuAreaChart, RuCard, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Area chart" lede="Volume over time, alone or stacked. The legend hides a series.">
      <ru-segmented class="range" [value]="range()" (valueChange)="range.set($event ?? '30d')" aria-label="Range">
        @for (r of ranges; track r.id) {
          <button [ruToggle]="r.id">{{ r.label }}</button>
        }
      </ru-segmented>
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-card class="card">
              <span class="title">Tokens by model</span>
              <ru-area-chart [stack]="v.stack" [labels]="labels()" [series]="series()" [format]="compact" aria-label="Tokens per day by model" />
            </ru-card>
          </sc-version>
        }
      </sc-versions>
      <sc-section title="One series">
        <ru-card class="card wide">
          <span class="title">Tokens</span>
          <ru-area-chart [labels]="labels()" [series]="single()" [format]="compact" aria-label="Tokens per day" />
        </ru-card>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .range { align-self: flex-start; }
    sc-version { --stage-pad: 12px; }
    .card { display: flex; flex-direction: column; gap: 10px; width: 100%; box-sizing: border-box; }
    .wide { max-width: 720px; }
    .title { color: var(--fg-2); font-size: 13px; }
  `,
})
export class ChartAreaPage {
  protected readonly ranges = CHART_RANGES;
  protected readonly compact: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 };
  protected readonly versions: { name: string; label: string; stack: RuAreaStack }[] = [
    { name: 'A', label: 'Soft washes', stack: 'none' },
    { name: 'B', label: 'Stacked bands', stack: 'stack' },
    { name: 'C', label: 'Share of total', stack: 'percent' },
  ];
  protected readonly range = signal<ChartRange>('30d');
  private readonly days = computed(() => CHART_RANGES.find((r) => r.id === this.range())!.days);
  protected readonly labels = computed(() => dayLabels(this.days()));
  protected readonly series = computed(() => tokensByModel(this.days()));
  protected readonly single = computed(() => this.series().slice(0, 1));
}
