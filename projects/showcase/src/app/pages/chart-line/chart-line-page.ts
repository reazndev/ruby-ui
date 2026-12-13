import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubyLineChart } from '@reazndev/ruby-ui/charts';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { SC_KIT } from '../../kit/kit';
import { CHART_RANGES, ChartRange, dayLabels, requests } from '../chart-data/chart-data';

@Component({
  selector: 'sc-chart-line-page',
  imports: [SC_KIT, RubyCard, RubyLineChart, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Line chart" lede="Trends over time. Hover or arrow through the points.">
      <ruby-segmented class="range" [value]="range()" (valueChange)="range.set($event ?? '30d')" aria-label="Range">
        @for (r of ranges; track r.id) {
          <button [rubyToggle]="r.id">{{ r.label }}</button>
        }
      </ruby-segmented>
      <sc-section title="Two series">
        <ruby-card class="card wide">
          <span class="title">Requests</span>
          <ruby-line-chart [labels]="labels()" [series]="series()" aria-label="Requests per day" />
        </ruby-card>
      </sc-section>
      <sc-section title="One series">
        <ruby-card class="card wide">
          <span class="title">Requests</span>
          <ruby-line-chart [labels]="labels()" [series]="single()" aria-label="Requests per day" />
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
export class ChartLinePage {
  protected readonly ranges = CHART_RANGES;
  protected readonly range = signal<ChartRange>('30d');
  private readonly days = computed(() => CHART_RANGES.find((r) => r.id === this.range())!.days);
  protected readonly labels = computed(() => dayLabels(this.days()));
  protected readonly series = computed(() => requests(this.days()));
  protected readonly single = computed(() => this.series().slice(0, 1));
}
