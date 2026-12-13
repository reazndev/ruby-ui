import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubyChartSlice, RubyDonutChart } from '@reazndev/ruby-ui/charts';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { rubyShuffle } from '@reazndev/ruby-ui/icons';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { SC_KIT } from '../../kit/kit';
import { jitter } from '../chart-data/chart-data';

const NAMES = ['Opus', 'Sonnet', 'Haiku', 'Fable', 'Embed', 'Other'];
const TOKENS = [4_210_000, 2_870_000, 1_140_000, 560_000, 310_000, 120_000];
const COUNTS = [1, 2, 4, 6];

@Component({
  selector: 'sc-chart-donut-page',
  imports: [SC_KIT, RubyButton, RubyCard, RubyDonutChart, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Donut chart" lede="One whole in a few parts. Hover a slice to read it in the middle.">
      <div class="controls">
        <button rubyButton variant="secondary" [icon]="shuffleIcon" (click)="seed.set(seed() + 1)">Shuffle data</button>
        <ruby-segmented [value]="count()" (valueChange)="count.set($event ?? 4)" aria-label="Slices">
          @for (n of counts; track n) {
            <button [rubyToggle]="n">{{ n === 1 ? '1 slice' : n + ' slices' }}</button>
          }
        </ruby-segmented>
      </div>
      <sc-section title="Ring">
        <ruby-card class="card">
          <span class="title">Tokens by model</span>
          <ruby-donut-chart [slices]="slices()" [format]="compact" label="Tokens" aria-label="Tokens by model" />
        </ruby-card>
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
  protected readonly shuffleIcon = rubyShuffle;
  protected readonly compact: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 };
  protected readonly counts = COUNTS;
  protected readonly count = signal(4);
  protected readonly seed = signal(0);
  protected readonly slices = computed<RubyChartSlice[]>(() => {
    const values = this.seed() ? jitter(TOKENS, this.seed() * 13) : TOKENS;
    return NAMES.slice(0, this.count()).map((name, i) => ({ name, value: values[i] }));
  });
}
