import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyAreaChart, type RubyChartState } from '@reazndev/ruby-ui/charts';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { dayLabels, tokensByModel } from '@showcase/pages/chart-data/chart-data';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-chart-area-page',
  imports: [SC_KIT, RubyAreaChart, RubyCard, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Area chart"
      lede="Volume over time as soft washes. The legend hides a series."
    >
      <sc-section title="Three series">
        <ruby-card class="card wide">
          <span class="title">Tokens by model</span>
          <ruby-area-chart
            [labels]="labels"
            [series]="series"
            [format]="compact"
            aria-label="Tokens per day by model"
          />
        </ruby-card>
      </sc-section>

      <sc-section title="One series">
        <ng-container *rubyLazy>
          <ruby-card class="card wide">
            <span class="title">Tokens</span>
            <ruby-area-chart
              [labels]="labels"
              [series]="single"
              [format]="compact"
              aria-label="Tokens per day"
            />
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Mini">
        <ng-container *rubyLazy>
          <ruby-area-chart
            mini
            [labels]="labels"
            [series]="single"
            aria-label="Tokens trend"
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
          <ruby-card class="card wide">
            <span class="title">Tokens by model</span>
            <ruby-area-chart
              [state]="state()"
              [mini]="mini()"
              [selectable]="selectable()"
              [(selected)]="selected"
              [labels]="labels"
              [series]="series"
              [format]="compact"
              aria-label="Tokens per day by model"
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
      gap: 10px;
      width: 100%;
      box-sizing: border-box;
    }
    .wide {
      max-width: 720px;
    }
    .title {
      color: var(--fg-2);
      font-size: 13px;
    }
  `,
})
export class ChartAreaPage {
  protected readonly compact: Intl.NumberFormatOptions = {
    notation: 'compact',
    maximumFractionDigits: 1,
  };
  protected readonly labels = dayLabels(30);
  protected readonly series = tokensByModel(30);
  protected readonly single = this.series.slice(0, 1);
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
