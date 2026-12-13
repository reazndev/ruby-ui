import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyAreaChart, RubyChartState } from '@reazndev/ruby-ui/charts';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '../../kit/kit';
import { dayLabels, tokensByModel } from '../chart-data/chart-data';
import { pickOptions } from '../pixel-shared/pixel-shared';

@Component({
  selector: 'sc-chart-area-page',
  imports: [SC_KIT, RubyAreaChart, RubyCard, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Area chart" lede="Volume over time as soft washes. The legend hides a series.">
      <sc-section title="Three series">
        <ruby-card class="card wide">
          <span class="title">Tokens by model</span>
          <ruby-area-chart
            [labels]="labels"
            [series]="series"
            [format]="compact"
            aria-label="Tokens per day by model" />
        </ruby-card>
      </sc-section>

      <sc-section title="One series">
        <ruby-card class="card wide">
          <span class="title">Tokens</span>
          <ruby-area-chart
            [labels]="labels"
            [series]="single"
            [format]="compact"
            aria-label="Tokens per day" />
        </ruby-card>
      </sc-section>

      <sc-section title="Mini">
        <ruby-area-chart
          mini
          [labels]="labels"
          [series]="single"
          aria-label="Tokens trend" />
      </sc-section>

      <sc-section title="Playground" [values]="{ state: state(), mini: mini() }">
        <div class="controls">
          <label class="ctrl">State <ruby-select
            [options]="stateOptions"
            [value]="state()"
            (valueChange)="state.set($event ?? 'ready')"
            aria-label="State" /></label>
          <ruby-switch [(checked)]="mini">Mini</ruby-switch>
        </div>
        <ruby-card class="card wide">
          <span class="title">Tokens by model</span>
          <ruby-area-chart
            [state]="state()"
            [mini]="mini()"
            [labels]="labels"
            [series]="series"
            [format]="compact"
            aria-label="Tokens per day by model" />
        </ruby-card>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .card { display: flex; flex-direction: column; gap: 10px; width: 100%; box-sizing: border-box; }
    .wide { max-width: 720px; }
    .title { color: var(--fg-2); font-size: 13px; }
  `,
})
export class ChartAreaPage {
  protected readonly compact: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 };
  protected readonly labels = dayLabels(30);
  protected readonly series = tokensByModel(30);
  protected readonly single = this.series.slice(0, 1);
  protected readonly state = signal<RubyChartState>('ready');
  protected readonly mini = signal(false);
  protected readonly stateOptions = pickOptions<RubyChartState>(['ready', 'loading', 'empty', 'error']);
}
