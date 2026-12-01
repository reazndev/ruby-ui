import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DotShape, RuAutoSkeleton, RuDotChart, RuIconButton, ruShuffle, skeletonSamples } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { DOT_COLORS, TWEAK_IMPORTS } from '../dot-kit/dot-kit';

const DAYS = [
  [12, 18, 9, 22, 30, 26, 14, 8, 19, 24, 28, 31, 20, 17, 11, 25, 27, 21, 16, 29, 33, 23, 18, 26],
  [30, 22, 18, 14, 10, 12, 16, 21, 27, 32, 29, 24, 19, 15, 13, 18, 23, 28, 31, 26, 20, 17, 14, 12],
];

@Component({
  selector: 'sc-dot-chart-page',
  imports: [SC_KIT, RuDotChart, RuIconButton, RuAutoSkeleton, TWEAK_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dot chart" lede="A spark bar chart that fits its container's width. Hover or use the arrow keys to read a column.">
      <div class="tweak-controls">
        <button ruIconButton round [icon]="shuffle" aria-label="New data" (click)="next()"></button>
        <ru-segmented [value]="color()" (valueChange)="color.set($event ?? 0)" aria-label="Color">
          @for (c of colors; track c) {
            <button [ruToggle]="$index">{{ c }}</button>
          }
        </ru-segmented>
        <ru-segmented [value]="shape()" (valueChange)="shape.set($event ?? 'round')" aria-label="Shape">
          <button ruToggle="round">Round</button>
          <button ruToggle="square">Square</button>
        </ru-segmented>
        <sc-tweak-slider label="Rows" [min]="3" [max]="10" [(value)]="rows" />
        <sc-tweak-slider label="Largest dot" [min]="4" [max]="20" [(value)]="dot" />
        <ru-switch [(checked)]="loading">Loading</ru-switch>
      </div>

      <sc-section title="Fits width">
        <div class="chart" [ruSkeleton]="loading()">
          <span class="readout">{{ readout() }}</span>
          <ru-dot-chart
            [values]="shown()"
            [rows]="rows()"
            [dot]="dot()"
            [shape]="shape()"
            [color]="color()"
            [accent]="shown().length - 1"
            [(active)]="hovered"
            aria-label="Requests per hour"
          />
        </div>
      </sc-section>

      <sc-section title="Narrow container">
        <div class="narrow">
          <ru-dot-chart [values]="days()" [rows]="5" [dot]="10" aria-label="Requests per hour" />
        </div>
      </sc-section>

      <sc-section title="Square dots">
        <ru-dot-chart [values]="days()" [rows]="6" [dot]="8" shape="square" [color]="3" aria-label="Requests per hour" />
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../dot-kit/_tweak.scss',
  styles: `
    .chart { display: flex; flex-direction: column; gap: 10px; width: 100%; }
    .readout { font-size: 13px; color: var(--fg-2); font-variant-numeric: tabular-nums; }
    .narrow { width: min(220px, 100%); }
  `,
})
export class DotChartPage {
  protected readonly shuffle = ruShuffle;
  private readonly index = signal(0);
  protected readonly days = computed(() => DAYS[this.index() % DAYS.length]);
  protected readonly hovered = signal<number | null>(null);
  protected readonly colors = DOT_COLORS;
  protected readonly color = signal(0);
  protected readonly shape = signal<DotShape>('round');
  protected readonly rows = signal(7);
  protected readonly dot = signal(16);
  protected readonly loading = signal(false);
  /** Sample values lay the chart out while loading; the skeleton draws over them. */
  protected readonly shown = computed(() => (this.loading() ? skeletonSamples(24, 20) : this.days()));
  protected readonly readout = computed(() => {
    const at = this.hovered() ?? this.shown().length - 1;
    return `Hour ${at + 1}: ${this.shown()[at]} requests`;
  });

  protected next(): void {
    this.index.update((i) => i + 1);
  }
}
