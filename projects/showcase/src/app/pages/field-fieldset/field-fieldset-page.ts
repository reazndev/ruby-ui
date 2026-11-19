import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RuFieldset, RuFieldsetVariant, RuNumberField } from '@ruby/ui';
import { FIELD_IMPORTS } from '../field-shared/field';

/** The same three fields in one fieldset layout. */
@Component({
  selector: 'sc-fieldset-demo',
  imports: [FIELD_IMPORTS, RuFieldset, RuNumberField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-fieldset legend="Billing" hint="Shown on every invoice." [variant]="variant()">
      <ru-form-field>
        <label ruLabel>Company</label>
        <ru-field><input ruInput value="Ruby Labs" /></ru-field>
      </ru-form-field>
      <ru-form-field>
        <label ruLabel>VAT number</label>
        <ru-field><input ruInput placeholder="CH-123.456.789" /></ru-field>
      </ru-form-field>
      <ru-form-field>
        <label ruLabel>Seats</label>
        <ru-number-field [value]="12" [min]="1" />
      </ru-form-field>
    </ru-fieldset>
  `,
  styles: `:host { display: block; width: 100%; }`,
})
export class FieldsetDemo {
  readonly variant = input<RuFieldsetVariant>('stack');
}

@Component({
  selector: 'sc-field-fieldset-page',
  imports: [FIELD_IMPORTS, FieldsetDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Fieldset" lede="Groups fields with spacing and type. No border.">
      <sc-versions>
        <sc-version name="A" label="Stacked">
          <sc-fieldset-demo variant="stack" />
        </sc-version>
        <sc-version name="B" label="Side column">
          <sc-fieldset-demo variant="columns" />
        </sc-version>
        <sc-version name="C" label="Field grid">
          <sc-fieldset-demo variant="grid" />
        </sc-version>
      </sc-versions>
      <sc-section title="Settings page (B, full width)">
        <sc-fieldset-demo variant="columns" />
      </sc-section>
    </sc-page>
  `,
})
export class FieldFieldsetPage {}
