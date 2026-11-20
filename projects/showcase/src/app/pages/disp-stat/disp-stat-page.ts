import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuCard, RuStat, ruShuffle } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-stat-page',
  imports: [LAY_IMPORTS, RuStat, RuCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Stat card" lede="A metric with its trend. Values roll.">
      <div class="controls">
        <button ruButton [icon]="ruShuffle" (click)="shuffle()">Shuffle</button>
      </div>
      <sc-versions>
        <sc-version name="raised" label="Raised card · default">
          <ru-card class="demo">
            <ru-stat label="Revenue" [value]="revenue()" [format]="eur" [trend]="trend()" />
          </ru-card>
        </sc-version>
        <sc-version name="goal" label="Ground with goal">
          <ru-card class="demo" layer="0">
            <ru-stat label="Signups" [value]="signups()" [trend]="trend()" [goal]="500" />
          </ru-card>
        </sc-version>
      </sc-versions>

      <sc-section title="Good when down">
        <ru-card class="demo">
          <ru-stat label="Spend" [value]="revenue() / 9" [format]="eur" [trend]="trend()" goodWhen="down" />
        </ru-card>
      </sc-section>
    </sc-page>
  `,
  styles: [LAY_STYLES, `.demo { max-width: 300px; }`],
})
export class DispStatPage {
  protected readonly revenue = signal(18420);
  protected readonly signups = signal(312);
  protected readonly trend = signal(0.124);
  protected readonly eur: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 };
  protected readonly ruShuffle = ruShuffle;

  protected shuffle(): void {
    const r = (n: number) => Math.round(n * (0.8 + Math.random() * 0.4));
    this.revenue.set(r(18420));
    this.signups.set(Math.min(500, r(312)));
    this.trend.set(Math.round((Math.random() * 0.5 - 0.2) * 1000) / 1000);
  }
}
