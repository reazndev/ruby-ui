import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyFieldset, RubyNumberField } from '@reazndev/ruby-ui/fields';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

/** Three billing fields under one legend. */
@Component({
  selector: 'sc-fieldset-demo',
  imports: [FIELD_IMPORTS, RubyFieldset, RubyNumberField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-fieldset legend="Billing" [hint]="hint() ? 'Shown on every invoice.' : undefined" [disabled]="disabled()">
      <ruby-form-field>
        <label rubyLabel>Company</label>
        <ruby-field><input rubyInput value="Ruby Labs" /></ruby-field>
      </ruby-form-field>
      <ruby-form-field>
        <label rubyLabel>VAT number</label>
        <ruby-field><input rubyInput placeholder="CH-123.456.789" /></ruby-field>
      </ruby-form-field>
      <ruby-form-field>
        <label rubyLabel>Seats</label>
        <ruby-number-field [value]="12" [min]="1" />
      </ruby-form-field>
    </ruby-fieldset>
  `,
  styles: `:host { display: block; width: 100%; }`,
})
export class FieldsetDemo {
  readonly disabled = input(false);
  readonly hint = input(true);
}

@Component({
  selector: 'sc-field-fieldset-page',
  imports: [FIELD_IMPORTS, FieldsetDemo, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [FIELD_STYLES, `.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; width: 100%; }`],
  template: `
    <sc-page title="Fieldset" lede="Groups fields with spacing and type. No border.">
      <sc-section>
        <div class="controls">
          <ruby-switch [(checked)]="hint">Hint</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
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
