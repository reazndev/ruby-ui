import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuDotChart, RuDotText, ruShuffle } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { ScDotAction } from '../dot-kit/dot-kit';

const WEEKS = [
  [1, 2, 3, 4, 4, 6, 3],
  [5, 3, 4, 2, 6, 4, 5],
  [2, 4, 6, 5, 3, 2, 4],
];

const DAYS = [
  [12, 18, 9, 22, 30, 26, 14, 8, 19, 24, 28, 31, 20, 17, 11, 25, 27, 21, 16, 29, 33, 23, 18, 26],
  [30, 22, 18, 14, 10, 12, 16, 21, 27, 32, 29, 24, 19, 15, 13, 18, 23, 28, 31, 26, 20, 17, 14, 12],
];

@Component({
  selector: 'sc-dot-chart-page',
  imports: [SC_KIT, RuDotChart, RuDotText, ScDotAction],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dot chart">
      <div class="controls">
        <button scDotAction [icon]="shuffle" label="New data" (click)="next()"></button>
      </div>
      <sc-versions>
        <sc-version name="A" label="Columns">
          <ru-dot-chart [values]="week()" [rows]="6" [dot]="16" [gap]="7" [accent]="week().length - 1" />
        </sc-version>
        <sc-version name="B" label="Pixel readout">
          <div class="stack">
            <ru-dot-text [text]="readout()" [cells]="2" align="end" morph="travel" [dot]="4" [color]="3" />
            <ru-dot-chart [values]="week()" [rows]="6" [dot]="12" [gap]="3" shape="square" [color]="0" [(active)]="hovered" />
          </div>
        </sc-version>
        <sc-version name="C" label="Spark, fits width">
          <ru-dot-chart fit [values]="days()" [rows]="7" [dot]="10" [color]="0" aria-label="Requests per hour" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .controls { display: flex; }
    .stack { display: flex; flex-direction: column; align-items: flex-end; gap: 14px; }
  `,
})
export class DotChartPage {
  protected readonly shuffle = ruShuffle;
  private readonly index = signal(0);
  protected readonly week = computed(() => WEEKS[this.index() % WEEKS.length]);
  protected readonly days = computed(() => DAYS[this.index() % DAYS.length]);
  protected readonly hovered = signal<number | null>(null);
  protected readonly readout = computed(() => String(this.week()[this.hovered() ?? this.week().length - 1]));

  protected next(): void {
    this.index.update((i) => i + 1);
  }
}
