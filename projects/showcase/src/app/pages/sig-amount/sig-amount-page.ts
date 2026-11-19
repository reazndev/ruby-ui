import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAmountCurrency, RuAmountField } from '@ruby/ui';
import { SIG_IMPORTS } from '../sig-shared/sig';

const EUR: RuAmountCurrency = { code: 'EUR', symbol: '€', rate: 1.08, balance: 2480, hue: 'indigo' };
const USD: RuAmountCurrency = { code: 'USD', symbol: '$', rate: 1, balance: 920, hue: 'green' };
const JPY: RuAmountCurrency = { code: 'JPY', symbol: '¥', rate: 0.0066, hue: 'ruby' };

@Component({
  selector: 'sc-sig-amount-page',
  imports: [SIG_IMPORTS, RuAmountField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Amount field" lede="Converts as you type; swap sends the values across.">
      <sc-versions>
        <sc-version name="A" label="Notched cards">
          <ru-amount-field id="amount-a" variant="cards" [(pair)]="cards" [(amount)]="cardsAmount" />
        </sc-version>
        <sc-version name="B" label="Single well">
          <ru-amount-field id="amount-b" variant="well" [(pair)]="well" [(amount)]="wellAmount" />
        </sc-version>
        <sc-version name="C" label="Keypad">
          <ru-amount-field id="amount-c" variant="keypad" [(pair)]="keypad" [(amount)]="keypadAmount" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
})
export class SigAmountPage {
  protected readonly cards = signal<readonly [RuAmountCurrency, RuAmountCurrency]>([EUR, USD]);
  protected readonly cardsAmount = signal<number | null>(1280);
  protected readonly well = signal<readonly [RuAmountCurrency, RuAmountCurrency]>([USD, JPY]);
  protected readonly wellAmount = signal<number | null>(42.5);
  protected readonly keypad = signal<readonly [RuAmountCurrency, RuAmountCurrency]>([EUR, JPY]);
  protected readonly keypadAmount = signal<number | null>(null);
}
