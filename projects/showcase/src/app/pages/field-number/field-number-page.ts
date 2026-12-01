import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { RuNumberField, RuNumberFieldButtons, ruUsers } from '@reazndev/ruby-ui';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

@Component({
  selector: 'sc-field-number-page',
  imports: [FIELD_IMPORTS, RuNumberField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Number field" lede="Arrow keys step, Shift steps by ten. Digits roll.">
      <sc-versions>
        <sc-version name="split" label="Split ends, default">
          <ru-form-field class="col narrow">
            <label ruLabel>Quantity</label>
            <ru-number-field [(value)]="qty" [min]="0" [max]="99" />
          </ru-form-field>
        </sc-version>
        <sc-version name="start" label="Fused at the start">
          <ru-form-field class="col">
            <label ruLabel>Seats</label>
            <ru-number-field buttons="start" [(value)]="seats" [min]="1" [max]="250">
              <ru-icon [icon]="ruUsers" />
            </ru-number-field>
          </ru-form-field>
        </sc-version>
        <sc-version name="end" label="Fused at the end">
          <ru-form-field class="col">
            <label ruLabel>Opacity</label>
            <ru-number-field buttons="end" [(value)]="opacity" [min]="0" [max]="100">
              <span class="unit">%</span>
            </ru-number-field>
          </ru-form-field>
        </sc-version>
      </sc-versions>

      @for (b of placements; track b) {
        <sc-section [title]="'States, buttons=' + b">
          <div class="states">
            <div class="state">
              <span class="cap">Currency, step 0.5</span>
              <ru-number-field [buttons]="b" [value]="12.5" [step]="0.5" [min]="0" [format]="eur" aria-label="Price" />
            </div>
            <div class="state">
              <span class="cap">Empty</span>
              <ru-number-field [buttons]="b" placeholder="Any amount" aria-label="Amount" />
            </div>
            <div class="state">
              <span class="cap">At the minimum</span>
              <ru-number-field [buttons]="b" [value]="0" [min]="0" aria-label="Guests" />
            </div>
            <div class="state">
              <span class="cap">Error (form)</span>
              <ru-form-field>
                <label ruLabel class="sr">Days</label>
                <ru-number-field [buttons]="b" [formControl]="days" />
                <p ruError="max">Up to 30 days.</p>
              </ru-form-field>
            </div>
            <div class="state">
              <span class="cap">Disabled</span>
              <ru-number-field [buttons]="b" [value]="4" disabled aria-label="Disabled" />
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
  protected readonly placements: RuNumberFieldButtons[] = ['split', 'start', 'end'];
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
