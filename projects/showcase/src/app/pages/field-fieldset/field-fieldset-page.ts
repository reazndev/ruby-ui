import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { RuFieldset, RuNumberField, RuSwitch } from '@reazndev/ruby-ui';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

/** Three billing fields under one legend. */
@Component({
  selector: 'sc-fieldset-demo',
  imports: [FIELD_IMPORTS, RuFieldset, RuNumberField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-fieldset legend="Billing" [hint]="hint() ? 'Shown on every invoice.' : undefined" [disabled]="disabled()">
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
  readonly disabled = input(false);
  readonly hint = input(true);
}

@Component({
  selector: 'sc-field-fieldset-page',
  imports: [FIELD_IMPORTS, FieldsetDemo, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [FIELD_STYLES, `.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; width: 100%; }`],
  template: `
    <sc-page title="Fieldset" lede="Groups fields with spacing and type. No border.">
      <sc-section>
        <div class="controls">
          <ru-switch [(checked)]="hint">Hint</ru-switch>
          <ru-switch [(checked)]="disabled">Disabled</ru-switch>
        </div>
        <div class="col"><sc-fieldset-demo [hint]="hint()" [disabled]="disabled()" /></div>
      </sc-section>
      <sc-section title="Disabled">
        <div class="col"><sc-fieldset-demo [disabled]="true" /></div>
      </sc-section>
    </sc-page>
  `,
})
export class FieldFieldsetPage {
  protected readonly hint = signal(true);
  protected readonly disabled = signal(false);
}
