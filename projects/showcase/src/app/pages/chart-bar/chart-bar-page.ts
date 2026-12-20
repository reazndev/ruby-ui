import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  RubyBarChart,
  type RubyBarLayout,
  type RubyBarOrientation,
  type RubyChartSeries,
  type RubyChartState,
} from '@reazndev/ruby-ui/charts';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { WEEKDAYS } from '@showcase/pages/chart-data/chart-data';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const SESSIONS = [312, 348, 371, 402, 356, 188, 142];
const MODELS = ['Opus 5.5', 'Sonnet 5.5', 'Haiku 5.5', 'Fable 5.2', 'Embed'];
const SPEND = [412, 268, 97, 74, 21];

@Component({
  selector: 'sc-chart-bar-page',
  imports: [SC_KIT, RubyBarChart, RubyCard, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Bar chart"
      lede="Compare amounts. Columns, ranked bars, groups and stacks."
    >
      <sc-section title="Columns">
        <ruby-card class="card">
          <span class="title">Sessions</span>
          <ruby-bar-chart
            [labels]="weekdays"
            [series]="sessions"
            aria-label="Sessions per weekday"
          />
        </ruby-card>
      </sc-section>

      <sc-section title="Ranked bars">
        <ng-container *rubyLazy>
          <ruby-card class="card">
            <span class="title">Spend by model</span>
            <ruby-bar-chart
              orientation="horizontal"
              [labels]="models"
              [series]="spend"
              [format]="eur"
              style="--chart-h: 200px"
              aria-label="Spend by model"
            />
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Focused bar">
        <ng-container *rubyLazy>
          <ruby-card class="card">
            <span class="title">Spend by model</span>
            <ruby-bar-chart
              orientation="horizontal"
              [labels]="models"
              [series]="spend"
              [focus]="models.length - 1"
              [format]="eur"
              style="--chart-h: 200px"
              aria-label="Spend by model"
            />
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Grouped">
        <ng-container *rubyLazy>
          <ruby-card class="card">
            <span class="title">Sessions by client</span>
            <ruby-bar-chart
              [labels]="weekdays"
              [series]="byClient"
              aria-label="Sessions per weekday by client"
            />
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Stacked">
        <ng-container *rubyLazy>
          <ruby-card class="card">
            <span class="title">Sessions by client</span>
            <ruby-bar-chart
              layout="stacked"
              [labels]="weekdays"
              [series]="byClient"
              aria-label="Sessions per weekday by client, stacked"
            />
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Stacked and horizontal">
        <ng-container *rubyLazy>
          <ruby-card class="card">
            <span class="title">Spend by model and month</span>
            <ruby-bar-chart
              layout="stacked"
              orientation="horizontal"
              [labels]="models"
              [series]="spendByMonth"
              [format]="eur"
              style="--chart-h: 220px"
              aria-label="Spend by model and month"
            />
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Mini">
        <ng-container *rubyLazy>
          <ruby-bar-chart
            mini
            [labels]="weekdays"
            [series]="sessions"
            aria-label="Sessions trend"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          orientation: orientation(),
          layout: layout(),
          state: state(),
          mini: mini(),
          focus: focus(),
          selectable: selectable(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Orientation
            <ruby-select
              [options]="orientationOptions"
              [value]="orientation()"
              (valueChange)="orientation.set($event ?? 'vertical')"
              aria-label="Orientation"
          /></label>
          <label class="ctrl"
            >Layout
            <ruby-select
              [options]="layoutOptions"
              [value]="layout()"
              (valueChange)="layout.set($event ?? 'grouped')"
              aria-label="Layout"
          /></label>
          <label class="ctrl"
            >State
            <ruby-select
              [options]="stateOptions"
              [value]="state()"
              (valueChange)="state.set($event ?? 'ready')"
              aria-label="State"
          /></label>
          <label class="ctrl"
            >Focus
            <ruby-select
              [options]="focusOptions"
              [value]="focusPick()"
              (valueChange)="focusPick.set($event ?? -1)"
              aria-label="Focus"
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
            <span class="title">Sessions by client</span>
            <ruby-bar-chart
              [orientation]="orientation()"
              [layout]="layout()"
              [state]="state()"
              [mini]="mini()"
              [selectable]="selectable()"
              [(selected)]="selected"
              [focus]="focus()"
              [labels]="weekdays"
              [series]="byClient"
              aria-label="Sessions per weekday by client"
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
      max-width: 560px;
      box-sizing: border-box;
      min-width: 0;
    }
    .title {
      color: var(--fg-2);
      font-size: 13px;
    }
  `,
})
export class ChartBarPage {
  protected readonly weekdays = WEEKDAYS;
  protected readonly models = MODELS;
  protected readonly eur: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  };
  protected readonly sessions: RubyChartSeries[] = [{ name: 'Sessions', values: SESSIONS }];
  protected readonly spend: RubyChartSeries[] = [{ name: 'Spend', values: SPEND }];
  protected readonly byClient: RubyChartSeries[] = [
    { name: 'Web', values: SESSIONS },
    { name: 'CLI', values: SESSIONS.map((v) => Math.round(v * 0.6)) },
    { name: 'API', values: SESSIONS.map((v) => Math.round(v * 0.35)) },
  ];
  protected readonly spendByMonth: RubyChartSeries[] = [
    { name: 'September', values: SPEND.map((v) => Math.round(v * 0.8)) },
    { name: 'October', values: SPEND.map((v) => Math.round(v * 0.9)) },
    { name: 'November', values: SPEND },
  ];

  protected readonly orientation = signal<RubyBarOrientation>('vertical');
  protected readonly layout = signal<RubyBarLayout>('grouped');
  protected readonly state = signal<RubyChartState>('ready');
  protected readonly mini = signal(false);
  protected readonly selectable = signal(false);
  protected readonly selected = signal<number | null>(null);
  protected readonly orientationOptions = pickOptions<RubyBarOrientation>([
    'vertical',
    'horizontal',
  ]);
  protected readonly layoutOptions = pickOptions<RubyBarLayout>(['grouped', 'stacked']);
  protected readonly stateOptions = pickOptions<RubyChartState>([
    'ready',
    'loading',
    'empty',
    'error',
  ]);
  /** -1 leaves `focus` unset, so the chart picks the bar itself. */
  protected readonly focusPick = signal(-1);
  protected readonly focus = computed(() => (this.focusPick() < 0 ? undefined : this.focusPick()));
  protected readonly focusOptions = [
    { value: -1, label: 'Auto' },
    ...WEEKDAYS.map((label, value) => ({ value, label })),
  ];
}
