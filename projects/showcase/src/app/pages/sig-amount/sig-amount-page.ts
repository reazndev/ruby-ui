import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SC_KIT } from '@showcase/kit/kit';
import { ScCurrencyConversion } from '@showcase/pages/blocks/currency-conversion';

@Component({
  selector: 'sc-sig-amount-page',
  imports: [SC_KIT, ScCurrencyConversion],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Currency conversion"
      lede="Enter an amount or swap currencies. This example uses a fixed exchange rate."
    >
      <sc-section>
        <sc-currency-conversion />
      </sc-section>
    </sc-page>
  `,
})
export class SigAmountPage {}
