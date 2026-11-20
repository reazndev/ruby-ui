import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuCard, RuLineChart, RuLineChartLook, RuSegmented, RuToggle } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { CHART_RANGES, ChartRange, dayLabels, requests } from '../chart-data/chart-data';

@Component({
  selector: 'sc-chart-line-page',
  imports: [SC_KIT, RuCard, RuLineChart, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Line chart" lede="Trends over time. Hover or arrow through the points.">
      <ru-segmented class="range" [value]="range()" (valueChange)="range.set($event ?? '30d')" aria-label="Range">
        @for (r of ranges; track r.id) {
          <button [ruToggle]="r.id">{{ r.label }}</button>
        }
      </ru-segmented>
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-card class="card">
              <span class="title">Requests</span>
              <ru-line-chart [look]="v.look" [labels]="labels()" [series]="series()" aria-label="Requests per day" />
            </ru-card>
          </sc-version>
        }
      </sc-versions>
      <sc-section title="One series">
        <ru-card class="card wide">
          <span class="title">Requests</span>
          <ru-line-chart look="glow" [labels]="labels()" [series]="single()" aria-label="Requests per day" />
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
export class ChartLinePage {
  protected readonly ranges = CHART_RANGES;
  protected readonly versions: { name: string; label: string; look: RuLineChartLook }[] = [
    { name: 'A', label: 'Quiet line', look: 'quiet' },
    { name: 'B', label: 'Glow wash', look: 'glow' },
    { name: 'C', label: 'Step dots', look: 'step' },
  ];
  protected readonly range = signal<ChartRange>('30d');
  private readonly days = computed(() => CHART_RANGES.find((r) => r.id === this.range())!.days);
  protected readonly labels = computed(() => dayLabels(this.days()));
  protected readonly series = computed(() => requests(this.days()));
  protected readonly single = computed(() => this.series().slice(0, 1));
}
