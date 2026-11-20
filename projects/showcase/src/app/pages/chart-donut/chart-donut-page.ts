import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuButton, RuCard, RuChartSlice, RuDonutChart, RuDonutLook, ruShuffle } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { jitter } from '../chart-data/chart-data';

const NAMES = ['Opus', 'Sonnet', 'Haiku', 'Fable'];
const TOKENS = [4_210_000, 2_870_000, 1_140_000, 560_000];

@Component({
  selector: 'sc-chart-donut-page',
  imports: [SC_KIT, RuButton, RuCard, RuDonutChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Donut chart" lede="One whole in a few parts. Hover a slice to read it in the middle.">
      <button ruButton class="shuffle" variant="secondary" [icon]="shuffleIcon" (click)="seed.set(seed() + 1)">Shuffle data</button>
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-card class="card">
              <span class="title">Tokens by model</span>
              <ru-donut-chart [look]="v.look" [slices]="slices()" [format]="compact" label="Tokens" aria-label="Tokens by model" />
            </ru-card>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .shuffle { align-self: flex-start; }
    sc-version { --stage-pad: 12px; }
    .card { display: flex; flex-direction: column; gap: 12px; width: 100%; box-sizing: border-box; }
    .title { color: var(--fg-2); font-size: 13px; }
  `,
})
export class ChartDonutPage {
  protected readonly shuffleIcon = ruShuffle;
  protected readonly compact: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 };
  protected readonly versions: { name: string; label: string; look: RuDonutLook }[] = [
    { name: 'A', label: 'Thin ring', look: 'ring' },
    { name: 'B', label: 'Pill segments', look: 'segments' },
    { name: 'C', label: 'Half ring', look: 'half' },
  ];
  protected readonly seed = signal(0);
  protected readonly slices = computed<RuChartSlice[]>(() => {
    const values = this.seed() ? jitter(TOKENS, this.seed() * 13) : TOKENS;
    return NAMES.map((name, i) => ({ name, value: values[i] }));
  });
}
