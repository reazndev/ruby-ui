import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { RubyNumberField, RubyNumberFieldButtons } from '@reazndev/ruby-ui/fields';
import { rubyUsers } from '@reazndev/ruby-ui/icons';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

@Component({
  selector: 'sc-field-number-page',
  imports: [FIELD_IMPORTS, RubyNumberField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Number field" lede="Arrow keys step, Shift steps by ten. Digits roll.">
      <sc-versions>
        <sc-version name="split" label="Split ends, default">
          <ruby-form-field class="col narrow">
            <label rubyLabel>Quantity</label>
            <ruby-number-field [(value)]="qty" [min]="0" [max]="99" />
          </ruby-form-field>
        </sc-version>
        <sc-version name="start" label="Fused at the start">
          <ruby-form-field class="col">
            <label rubyLabel>Seats</label>
            <ruby-number-field buttons="start" [(value)]="seats" [min]="1" [max]="250">
              <ruby-icon [icon]="rubyUsers" />
            </ruby-number-field>
          </ruby-form-field>
        </sc-version>
        <sc-version name="end" label="Fused at the end">
          <ruby-form-field class="col">
            <label rubyLabel>Opacity</label>
            <ruby-number-field buttons="end" [(value)]="opacity" [min]="0" [max]="100">
              <span class="unit">%</span>
            </ruby-number-field>
          </ruby-form-field>
        </sc-version>
      </sc-versions>

      @for (b of placements; track b) {
        <sc-section [title]="'States, buttons=' + b">
          <div class="states">
            <div class="state">
              <span class="cap">Currency, step 0.5</span>
              <ruby-number-field [buttons]="b" [value]="12.5" [step]="0.5" [min]="0" [format]="eur" aria-label="Price" />
            </div>
            <div class="state">
              <span class="cap">Empty</span>
              <ruby-number-field [buttons]="b" placeholder="Any amount" aria-label="Amount" />
            </div>
            <div class="state">
              <span class="cap">At the minimum</span>
              <ruby-number-field [buttons]="b" [value]="0" [min]="0" aria-label="Guests" />
            </div>
            <div class="state">
              <span class="cap">Error (form)</span>
              <ruby-form-field>
                <label rubyLabel class="sr">Days</label>
                <ruby-number-field [buttons]="b" [formControl]="days" />
                <p rubyError="max">Up to 30 days.</p>
              </ruby-form-field>
            </div>
            <div class="state">
              <span class="cap">Disabled</span>
              <ruby-number-field [buttons]="b" [value]="4" disabled aria-label="Disabled" />
            </div>
          </div>
        </sc-section>
      }
    </sc-page>
  `,
  styles: [
    FIELD_STYLES,
    `
      .narrow { max-width: 180px; }
      .unit { color: var(--fg-3); font-size: 13px; }
    `,
  ],
})
export class FieldNumberPage {
  protected readonly placements: RubyNumberFieldButtons[] = ['split', 'start', 'end'];
  protected readonly seats = signal<number | null>(12);
  protected readonly qty = signal<number | null>(2);
  protected readonly opacity = signal<number | null>(64);
  protected readonly days = new FormControl<number | null>(45, Validators.max(30));
  protected readonly eur: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR' };
  protected readonly rubyUsers = rubyUsers;

  constructor() {
    this.days.markAsTouched();
  }
}
