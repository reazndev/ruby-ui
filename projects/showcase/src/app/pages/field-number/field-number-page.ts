import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { RuNumberField, ruUsers } from '@ruby/ui';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

@Component({
  selector: 'sc-field-number-page',
  imports: [FIELD_IMPORTS, RuNumberField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Number field" lede="Arrow keys step, Shift steps by ten. Digits roll.">
      <sc-versions>
        <sc-version name="A" label="Stepper pocket">
          <ru-form-field class="col">
            <label ruLabel>Seats</label>
            <ru-number-field [(value)]="seats" [min]="1" [max]="250">
              <ru-icon [icon]="ruUsers" />
            </ru-number-field>
          </ru-form-field>
        </sc-version>
        <sc-version name="B" label="Split ends">
          <ru-form-field class="col narrow">
            <label ruLabel>Quantity</label>
            <ru-number-field variant="split" [(value)]="qty" [min]="0" [max]="99" />
          </ru-form-field>
        </sc-version>
        <sc-version name="C" label="Scrub handle">
          <ru-form-field class="col">
            <label ruLabel>Opacity</label>
            <ru-number-field variant="scrub" [(value)]="opacity" [min]="0" [max]="100" [step]="1">
              <span class="unit">%</span>
            </ru-number-field>
          </ru-form-field>
        </sc-version>
      </sc-versions>

      <sc-section title="States">
        <div class="states">
          <div class="state">
            <span class="cap">Currency, step 0.5</span>
            <ru-number-field [value]="12.5" [step]="0.5" [min]="0" [format]="eur" aria-label="Price" />
          </div>
          <div class="state">
            <span class="cap">Empty</span>
            <ru-number-field placeholder="Any amount" aria-label="Amount" />
          </div>
          <div class="state">
            <span class="cap">Error (form)</span>
            <ru-form-field>
              <label ruLabel class="sr">Days</label>
              <ru-number-field [formControl]="days" />
              <p ruError="max">Up to 30 days.</p>
            </ru-form-field>
          </div>
          <div class="state">
            <span class="cap">Disabled</span>
            <ru-number-field [value]="4" disabled aria-label="Disabled" />
          </div>
        </div>
      </sc-section>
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
  protected readonly seats = signal<number | null>(12);
  protected readonly qty = signal<number | null>(2);
  protected readonly opacity = signal<number | null>(64);
  protected readonly days = new FormControl<number | null>(45, Validators.max(30));
  protected readonly eur: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR' };
  protected readonly ruUsers = ruUsers;

  constructor() {
    this.days.markAsTouched();
  }
}
