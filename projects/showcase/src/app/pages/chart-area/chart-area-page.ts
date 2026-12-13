import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubyAreaChart } from '@reazndev/ruby-ui/charts';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { SC_KIT } from '../../kit/kit';
import { CHART_RANGES, ChartRange, dayLabels, tokensByModel } from '../chart-data/chart-data';

@Component({
  selector: 'sc-chart-area-page',
  imports: [SC_KIT, RubyAreaChart, RubyCard, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Area chart" lede="Volume over time as soft washes. The legend hides a series.">
      <ruby-segmented class="range" [value]="range()" (valueChange)="range.set($event ?? '30d')" aria-label="Range">
        @for (r of ranges; track r.id) {
          <button [rubyToggle]="r.id">{{ r.label }}</button>
        }
      </ruby-segmented>
      <sc-section title="Three series">
        <ruby-card class="card wide">
          <span class="title">Tokens by model</span>
          <ruby-area-chart [labels]="labels()" [series]="series()" [format]="compact" aria-label="Tokens per day by model" />
        </ruby-card>
      </sc-section>
      <sc-section title="One series">
        <ruby-card class="card wide">
          <span class="title">Tokens</span>
          <ruby-area-chart [labels]="labels()" [series]="single()" [format]="compact" aria-label="Tokens per day" />
        </ruby-card>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .range { align-self: flex-start; }
    .card { display: flex; flex-direction: column; gap: 10px; width: 100%; box-sizing: border-box; }
    .wide { max-width: 720px; }
    .title { color: var(--fg-2); font-size: 13px; }
  `,
})
export class ChartAreaPage {
  protected readonly ranges = CHART_RANGES;
  protected readonly compact: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 };
  protected readonly range = signal<ChartRange>('30d');
  private readonly days = computed(() => CHART_RANGES.find((r) => r.id === this.range())!.days);
  protected readonly labels = computed(() => dayLabels(this.days()));
  protected readonly series = computed(() => tokensByModel(this.days()));
  protected readonly single = computed(() => this.series().slice(0, 1));
}
