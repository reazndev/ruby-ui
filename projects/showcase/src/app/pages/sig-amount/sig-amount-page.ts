import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyAmountCurrency, RubyAmountField } from '@reazndev/ruby-ui';
import { SIG_IMPORTS, SIG_STYLES } from '../sig-shared/sig';

const EUR: RubyAmountCurrency = { code: 'EUR', symbol: '€', rate: 1.08, balance: 2480, hue: 'indigo' };
const USD: RubyAmountCurrency = { code: 'USD', symbol: '$', rate: 1, balance: 920, hue: 'green' };
const JPY: RubyAmountCurrency = { code: 'JPY', symbol: '¥', rate: 0.0066, hue: 'ruby' };

@Component({
  selector: 'sc-sig-amount-page',
  imports: [SIG_IMPORTS, RubyAmountField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Amount field" lede="Converts as you type; swap sends the values across.">
      <div class="sig-controls">
        <ruby-segmented [value]="locale()" (valueChange)="locale.set($event ?? 'en-US')" aria-label="Locale">
          <button rubyToggle="en-US">1,234.5</button>
          <button rubyToggle="de-DE">1.234,5</button>
        </ruby-segmented>
        <ruby-segmented [value]="decimals()" (valueChange)="decimals.set($event ?? 2)" aria-label="Decimals">
          <button [rubyToggle]="0">0 decimals</button>
          <button [rubyToggle]="2">2 decimals</button>
        </ruby-segmented>
      </div>
      <sc-versions>
        <sc-version name="Single well" label="variant=well, default">
          <ruby-amount-field id="amount-b" [(pair)]="well" [(amount)]="wellAmount" [locale]="locale()" [decimals]="decimals()" />
        </sc-version>
        <sc-version name="Notched cards" label="variant=cards">
          <ruby-amount-field id="amount-a" variant="cards" [(pair)]="cards" [(amount)]="cardsAmount" [locale]="locale()" [decimals]="decimals()" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [SIG_STYLES],
})
export class SigAmountPage {
  protected readonly cards = signal<readonly [RubyAmountCurrency, RubyAmountCurrency]>([EUR, USD]);
  protected readonly cardsAmount = signal<number | null>(1280);
  protected readonly well = signal<readonly [RubyAmountCurrency, RubyAmountCurrency]>([USD, JPY]);
  protected readonly wellAmount = signal<number | null>(42.5);
  protected readonly locale = signal('en-US');
  protected readonly decimals = signal(2);
}
