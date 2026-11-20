import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuDotChart, RuIconButton, ruShuffle } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

const DAYS = [
  [12, 18, 9, 22, 30, 26, 14, 8, 19, 24, 28, 31, 20, 17, 11, 25, 27, 21, 16, 29, 33, 23, 18, 26],
  [30, 22, 18, 14, 10, 12, 16, 21, 27, 32, 29, 24, 19, 15, 13, 18, 23, 28, 31, 26, 20, 17, 14, 12],
];

@Component({
  selector: 'sc-dot-chart-page',
  imports: [SC_KIT, RuDotChart, RuIconButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dot chart" lede="A spark bar chart that fits its container's width. Hover or use the arrow keys to read a column.">
      <div class="controls">
        <button ruIconButton round [icon]="shuffle" aria-label="New data" (click)="next()"></button>
        <span class="readout">{{ readout() }}</span>
      </div>

      <sc-section title="Fits width">
        <ru-dot-chart [values]="days()" [rows]="7" [dot]="24" [color]="0" [accent]="days().length - 1" [(active)]="hovered" aria-label="Requests per hour" />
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
  styles: `
    .controls { display: flex; align-items: center; gap: 12px; }
    .readout { font-size: 13px; color: var(--fg-2); font-variant-numeric: tabular-nums; }
    .narrow { width: min(220px, 100%); }
  `,
})
export class DotChartPage {
  protected readonly shuffle = ruShuffle;
  private readonly index = signal(0);
  protected readonly days = computed(() => DAYS[this.index() % DAYS.length]);
  protected readonly hovered = signal<number | null>(null);
  protected readonly readout = computed(() => {
    const at = this.hovered() ?? this.days().length - 1;
    return `Hour ${at + 1}: ${this.days()[at]} requests`;
  });

  protected next(): void {
    this.index.update((i) => i + 1);
  }
}
