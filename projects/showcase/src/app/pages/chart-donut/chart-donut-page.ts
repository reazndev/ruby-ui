import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuButton, RuCard, RuChartSlice, RuDonutChart, RuSegmented, RuToggle, ruShuffle } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { jitter } from '../chart-data/chart-data';

const NAMES = ['Opus', 'Sonnet', 'Haiku', 'Fable', 'Embed', 'Other'];
const TOKENS = [4_210_000, 2_870_000, 1_140_000, 560_000, 310_000, 120_000];
const COUNTS = [1, 2, 4, 6];

@Component({
  selector: 'sc-chart-donut-page',
  imports: [SC_KIT, RuButton, RuCard, RuDonutChart, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Donut chart" lede="One whole in a few parts. Hover a slice to read it in the middle.">
      <div class="controls">
        <button ruButton variant="secondary" [icon]="shuffleIcon" (click)="seed.set(seed() + 1)">Shuffle data</button>
        <ru-segmented [value]="count()" (valueChange)="count.set($event ?? 4)" aria-label="Slices">
          @for (n of counts; track n) {
            <button [ruToggle]="n">{{ n === 1 ? '1 slice' : n + ' slices' }}</button>
          }
        </ru-segmented>
      </div>
      <sc-section title="Ring">
        <ru-card class="card">
          <span class="title">Tokens by model</span>
          <ru-donut-chart [slices]="slices()" [format]="compact" label="Tokens" aria-label="Tokens by model" />
        </ru-card>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls { display: flex; flex-wrap: wrap; gap: 8px; }
    .card { display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 480px; box-sizing: border-box; }
    .title { color: var(--fg-2); font-size: 13px; }
  `,
})
export class ChartDonutPage {
  protected readonly shuffleIcon = ruShuffle;
  protected readonly compact: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 };
  protected readonly counts = COUNTS;
  protected readonly count = signal(4);
  protected readonly seed = signal(0);
  protected readonly slices = computed<RuChartSlice[]>(() => {
    const values = this.seed() ? jitter(TOKENS, this.seed() * 13) : TOKENS;
    return NAMES.slice(0, this.count()).map((name, i) => ({ name, value: values[i] }));
  });
}
