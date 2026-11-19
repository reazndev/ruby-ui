import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuCard, RuCardAction, RuProgress, RuStat, ruArrowUpRight, ruShuffle } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-stat-page',
  imports: [LAY_IMPORTS, RuStat, RuCard, RuCardAction, RuProgress],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Stat card" lede="A metric with its trend. Values roll.">
      <div class="controls">
        <button ruButton [icon]="ruShuffle" (click)="shuffle()">Shuffle</button>
      </div>
      <sc-versions>
        <sc-version name="A" label="Raised card">
          <ru-card class="demo">
            <ru-stat label="Revenue" [value]="revenue()" [format]="eur" [trend]="trend()" />
          </ru-card>
        </sc-version>
        <sc-version name="B" label="Notched action">
          <ru-card class="demo">
            <div ruCardHeader>Active users</div>
            <ru-stat [value]="users()" [trend]="-trend() / 2" />
            <button ruCardAction ruIconButton round variant="secondary" size="lg" [icon]="ruArrowUpRight" aria-label="Open report"></button>
          </ru-card>
        </sc-version>
        <sc-version name="C" label="Ground with goal">
          <ru-card class="demo" layer="0">
            <ru-stat label="Signups" [value]="signups()" [trend]="trend()">
              <ru-progress class="goal" [value]="signups()" [max]="500" aria-label="Goal" />
            </ru-stat>
            <span class="s">Goal 500</span>
          </ru-card>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [LAY_STYLES, `.goal { justify-self: stretch; margin-top: 12px; } .demo { max-width: 300px; }`],
})
export class DispStatPage {
  protected readonly revenue = signal(18420);
  protected readonly users = signal(2481);
  protected readonly signups = signal(312);
  protected readonly trend = signal(0.124);
  protected readonly eur: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 };
  protected readonly ruArrowUpRight = ruArrowUpRight;
  protected readonly ruShuffle = ruShuffle;

  protected shuffle(): void {
    const r = (n: number) => Math.round(n * (0.8 + Math.random() * 0.4));
    this.revenue.set(r(18420));
    this.users.set(r(2481));
    this.signups.set(Math.min(500, r(312)));
    this.trend.set(Math.round((Math.random() * 0.5 - 0.2) * 1000) / 1000);
  }
}
