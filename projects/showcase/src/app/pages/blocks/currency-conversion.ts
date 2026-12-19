import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySlidingNumber } from '@reazndev/ruby-ui/effects';
import { RubyNumberField } from '@reazndev/ruby-ui/fields';
import { rubyArrowUpDown } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'sc-currency-conversion',
  imports: [RubyNumberField, RubyIconButton, RubySlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-number-field
      [aria-label]="'Amount in ' + from()"
      [(value)]="amount"
      [min]="0"
      [step]="0.01"
      [format]="sourceFormat()"
      buttons="end"
    />
    <div>
      <button
        rubyIconButton
        [icon]="swapIcon"
        aria-label="Swap currencies"
        (click)="swap()"
      ></button>
      <output [attr.aria-label]="'Amount in ' + to()">
        @if (converted() !== null) {
          <ruby-sliding-number
            [value]="converted()!"
            [format]="targetFormat()"
          />
        } @else {
          —
        }
      </output>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      gap: 12px;
      width: min(260px, 100%);
    }
    div {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    output {
      font-size: 20px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class ScCurrencyConversion {
  protected readonly swapIcon = rubyArrowUpDown;
  protected readonly amount = signal<number | null>(250);
  protected readonly from = signal('EUR');
  protected readonly to = computed(() => (this.from() === 'EUR' ? 'USD' : 'EUR'));
  protected readonly sourceFormat = computed(() => this.currency(this.from()));
  protected readonly targetFormat = computed(() => this.currency(this.to()));
  protected readonly converted = computed(() => {
    const amount = this.amount();
    if (amount === null) {
      return null;
    }
    const rate = this.from() === 'EUR' ? 1.08 : 1 / 1.08;
    return Math.round(amount * rate * 100) / 100;
  });

  protected swap(): void {
    this.amount.set(this.converted());
    this.from.set(this.to());
  }

  private currency(currency: string): Intl.NumberFormatOptions {
    return { style: 'currency', currency, currencyDisplay: 'code' };
  }
}
