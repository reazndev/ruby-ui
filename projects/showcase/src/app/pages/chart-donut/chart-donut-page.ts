import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type RubyChartSlice, type RubyChartState, RubyDonutChart } from '@reazndev/ruby-ui/charts';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const NAMES = ['Opus', 'Sonnet', 'Haiku', 'Fable', 'Embed', 'Other'];
const TOKENS = [4_210_000, 2_870_000, 1_140_000, 560_000, 310_000, 120_000];
const slicesOf = (count: number): RubyChartSlice[] =>
  NAMES.slice(0, count).map((name, i) => ({ name, value: TOKENS[i] }));

@Component({
  selector: 'sc-chart-donut-page',
  imports: [SC_KIT, RubyCard, RubyDonutChart, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Donut chart"
      lede="One whole in a few parts. Hover a slice to read it in the middle."
    >
      <sc-section title="Ring">
        <ruby-card class="card">
          <span class="title">Tokens by model</span>
          <ruby-donut-chart
            [slices]="slices"
            [format]="compact"
            label="Tokens"
            aria-label="Tokens by model"
          />
        </ruby-card>
      </sc-section>

      <sc-section title="One slice">
        <ng-container *rubyLazy>
          <ruby-card class="card">
            <span class="title">Tokens by model</span>
            <ruby-donut-chart
              [slices]="single"
              [format]="compact"
              label="Tokens"
              aria-label="Tokens by model"
            />
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Six slices">
        <ng-container *rubyLazy>
          <ruby-card class="card">
            <span class="title">Tokens by model</span>
            <ruby-donut-chart
              [slices]="all"
              [format]="compact"
              label="Tokens"
              aria-label="Tokens by model"
            />
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Mini">
        <ng-container *rubyLazy>
          <ruby-donut-chart
            mini
            [slices]="slices"
            style="width: 32px"
            aria-label="Tokens by model"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ state: state(), mini: mini(), selectable: selectable() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >State
            <ruby-select
              [options]="stateOptions"
              [value]="state()"
              (valueChange)="state.set($event ?? 'ready')"
              aria-label="State"
          /></label>
          <ruby-switch [(checked)]="mini">Mini</ruby-switch>
          <ruby-switch
            [(checked)]="selectable"
            (checkedChange)="selected.set(null)"
            >Selectable</ruby-switch
          >
        </div>
        <ng-container *rubyLazy>
          <ruby-card class="card">
            <span class="title">Tokens by model</span>
            <ruby-donut-chart
              [state]="state()"
              [mini]="mini()"
              [selectable]="selectable()"
              [(selected)]="selected"
              [slices]="slices"
              [format]="compact"
              label="Tokens"
              aria-label="Tokens by model"
            />
          </ruby-card>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .card {
      display: flex;
      flex-direction: column;
      gap: 12px;
      width: 100%;
      max-width: 480px;
      box-sizing: border-box;
    }
    .title {
      color: var(--fg-2);
      font-size: 13px;
    }
  `,
})
export class ChartDonutPage {
  protected readonly compact: Intl.NumberFormatOptions = {
    notation: 'compact',
    maximumFractionDigits: 1,
  };
  protected readonly slices = slicesOf(4);
  protected readonly single = slicesOf(1);
  protected readonly all = slicesOf(6);
  protected readonly state = signal<RubyChartState>('ready');
  protected readonly mini = signal(false);
  protected readonly selectable = signal(false);
  protected readonly selected = signal<number | null>(null);
  protected readonly stateOptions = pickOptions<RubyChartState>([
    'ready',
    'loading',
    'empty',
    'error',
  ]);
}
