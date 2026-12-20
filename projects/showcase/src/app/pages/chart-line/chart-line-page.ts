import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type RubyChartState, RubyLineChart } from '@reazndev/ruby-ui/charts';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { dayLabels, requests } from '@showcase/pages/chart-data/chart-data';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-chart-line-page',
  imports: [SC_KIT, RubyCard, RubyLineChart, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Line chart"
      lede="Trends over time. Hover or arrow through the points."
    >
      <sc-section title="Two series">
        <ruby-card class="card wide">
          <span class="title">Requests</span>
          <ruby-line-chart
            [labels]="labels"
            [series]="series"
            aria-label="Requests per day"
          />
        </ruby-card>
      </sc-section>

      <sc-section title="One series">
        <ng-container *rubyLazy>
          <ruby-card class="card wide">
            <span class="title">Requests</span>
            <ruby-line-chart
              [labels]="labels"
              [series]="single"
              aria-label="Requests per day"
            />
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Mini">
        <ng-container *rubyLazy>
          <ruby-line-chart
            mini
            [labels]="labels"
            [series]="single"
            aria-label="Requests trend"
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
            <span class="title">Requests</span>
            <ruby-line-chart
              [state]="state()"
              [mini]="mini()"
              [selectable]="selectable()"
              [(selected)]="selected"
              [labels]="labels"
              [series]="series"
              aria-label="Requests per day"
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
export class ChartLinePage {
  protected readonly labels = dayLabels(30);
  protected readonly series = requests(30);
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
