import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { ScStat } from '@showcase/pages/blocks/stat';
import { DISP_IMPORTS, DISP_STYLES } from '@showcase/pages/disp-shared/disp';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const TRENDS = [-0.2, -0.05, 0.124, 0.4] as const;
type GoodWhen = 'up' | 'down';

@Component({
  selector: 'sc-disp-stat-page',
  imports: [DISP_IMPORTS, ScStat, RubyCard, RubyAutoSkeleton, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Stat card"
      lede="A metric with its trend. Values roll."
    >
      <sc-section title="Card">
        <ruby-card class="demo">
          <app-stat
            label="Revenue"
            [value]="18420"
            [format]="eur"
            [trend]="0.124"
          />
        </ruby-card>
      </sc-section>

      <sc-section title="Ground with goal">
        <ng-container *rubyLazy>
          <ruby-card
            class="demo"
            layer="0"
          >
            <app-stat
              label="Signups"
              [value]="312"
              [trend]="0.124"
              [goal]="500"
            />
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Good when down">
        <ng-container *rubyLazy>
          <ruby-card class="demo">
            <app-stat
              label="Churn"
              [value]="2.4"
              [trend]="-0.18"
              goodWhen="down"
            />
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Loading">
        <ng-container *rubyLazy>
          <ruby-card
            class="demo"
            rubySkeleton
          >
            <app-stat
              label="Revenue"
              [value]="18420"
              [trend]="0.124"
            />
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ trend: trend(), goodWhen: goodWhen() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Trend
            <ruby-select
              [options]="trendOptions"
              [value]="trend()"
              (valueChange)="trend.set($event ?? 0.124)"
              aria-label="Trend"
          /></label>
          <label class="ctrl"
            >Good when
            <ruby-select
              [options]="goodWhenOptions"
              [value]="goodWhen()"
              (valueChange)="goodWhen.set($event ?? 'up')"
              aria-label="Good when"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-card class="demo">
            <app-stat
              label="Revenue"
              [value]="18420"
              [trend]="trend()"
              [goodWhen]="goodWhen()"
            />
          </ruby-card>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    DISP_STYLES,
    `
      .demo {
        max-width: 300px;
      }
    `,
  ],
})
export class DispStatPage {
  protected readonly trend = signal<number>(0.124);
  protected readonly goodWhen = signal<GoodWhen>('up');
  protected readonly eur: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  };
  protected readonly trendOptions = TRENDS.map((value) => ({
    value: value as number,
    label: `${value > 0 ? '+' : ''}${Math.round(value * 100)}%`,
  }));
  protected readonly goodWhenOptions = pickOptions<GoodWhen>(['up', 'down']);
}
