import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
import { rubyShuffle } from '@reazndev/ruby-ui/icons';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { ScStat } from '../blocks/stat';
import { DISP_IMPORTS, DISP_STYLES, demoLoad } from '../disp-shared/disp';

interface Metric {
  label: string;
  value: number;
  trend: number;
}

const METRICS: Metric[] = [
  { label: 'Visitors', value: 48210, trend: 0.082 },
  { label: 'Conversion', value: 3.4, trend: -0.012 },
  { label: 'Orders', value: 1640, trend: 0.21 },
];

@Component({
  selector: 'sc-disp-stat-page',
  imports: [DISP_IMPORTS, ScStat, RubyCard, RubyAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Stat card" lede="A metric with its trend. Values roll.">
      <sc-versions>
        <sc-version name="card" label="Card · default">
          <ruby-card class="demo">
            <app-stat label="Revenue" [value]="revenue()" [format]="eur" [trend]="trend()" [goodWhen]="goodWhen()" />
          </ruby-card>
        </sc-version>
        <sc-version name="goal" label="Ground with goal">
          <ruby-card class="demo" layer="0">
            <app-stat label="Signups" [value]="signups()" [trend]="trend()" [goodWhen]="goodWhen()" [goal]="500" />
          </ruby-card>
        </sc-version>
      </sc-versions>

      <sc-section title="Settings">
        <div class="controls">
          <button rubyButton [icon]="rubyShuffle" (click)="shuffle()">Shuffle</button>
          <label class="ctrl">
            <span>Good when</span>
            <ruby-segmented [value]="goodWhen()" (valueChange)="goodWhen.set($event ?? 'up')" aria-label="Good when">
              <button rubyToggle="up">up</button>
              <button rubyToggle="down">down</button>
            </ruby-segmented>
          </label>
          <ruby-switch [checked]="load.loading()" (checkedChange)="load.loading.set($event)">Loading</ruby-switch>
        </div>
        <div class="stack">
          <div class="cards">
            @for (m of load.items(); track $index) {
              <ruby-card [rubySkeleton]="load.loading()">
                <app-stat [label]="m.label" [value]="m.value" [trend]="m.trend" [goodWhen]="goodWhen()" />
              </ruby-card>
            }
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [
    DISP_STYLES,
    `
      .demo { max-width: 300px; }
      .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 16px; width: 100%; }
    `,
  ],
})
export class DispStatPage {
  protected readonly revenue = signal(18420);
  protected readonly signups = signal(312);
  protected readonly trend = signal(0.124);
  protected readonly goodWhen = signal<'up' | 'down'>('up');
  protected readonly eur: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 };
  protected readonly rubyShuffle = rubyShuffle;
  protected readonly load = demoLoad(METRICS, { label: 'Metric', value: 12345, trend: 0.1 });

  protected shuffle(): void {
    const r = (n: number) => Math.round(n * (0.8 + Math.random() * 0.4));
    this.revenue.set(r(18420));
    this.signups.set(Math.min(500, r(312)));
    this.trend.set(Math.round((Math.random() * 0.5 - 0.2) * 1000) / 1000);
  }
}
