import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyFieldset, RubyNumberField } from '@reazndev/ruby-ui/fields';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { FIELD_IMPORTS, FIELD_STYLES } from '@showcase/pages/field-shared/field';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

/** Three billing fields under one legend. */
@Component({
  selector: 'sc-fieldset-demo',
  imports: [FIELD_IMPORTS, RubyFieldset, RubyNumberField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-fieldset
      legend="Billing"
      [hint]="hint() ? 'Shown on every invoice.' : undefined"
      [disabled]="disabled()"
    >
      <ruby-form-field>
        <label rubyLabel>Company</label>
        <ruby-field
          ><input
            rubyInput
            value="Ruby Labs"
        /></ruby-field>
      </ruby-form-field>
      <ruby-form-field>
        <label rubyLabel>VAT number</label>
        <ruby-field
          ><input
            rubyInput
            placeholder="CH-123.456.789"
        /></ruby-field>
      </ruby-form-field>
      <ruby-form-field>
        <label rubyLabel>Seats</label>
        <ruby-number-field
          [value]="12"
          [min]="1"
        />
      </ruby-form-field>
    </ruby-fieldset>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }
  `,
})
export class FieldsetDemo {
  readonly disabled = input(false);
  readonly hint = input(true);
}

@Component({
  selector: 'sc-field-fieldset-page',
  imports: [FIELD_IMPORTS, FieldsetDemo, RubyFieldset, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    FIELD_STYLES,
    `
      .ctrl {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        color: var(--fg-2);
      }
    `,
  ],
  template: `
    <sc-page
      title="Fieldset"
      lede="Groups fields with spacing and type. No border."
    >
      <sc-section title="With hint">
        <div class="col"><sc-fieldset-demo /></div>
      </sc-section>
      <sc-section title="Without hint">
        <ng-container *rubyLazy>
          <div class="col"><sc-fieldset-demo [hint]="false" /></div>
        </ng-container>
      </sc-section>
      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <div class="col"><sc-fieldset-demo [disabled]="true" /></div>
        </ng-container>
      </sc-section>
      <sc-section
        title="Playground"
        [values]="{ legend: legend(), disabled: disabled() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Legend
            <ruby-select
              [options]="legendOptions"
              [value]="legend()"
              (valueChange)="legend.set($event ?? 'Billing')"
              aria-label="Legend"
          /></label>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-fieldset
              [legend]="legend()"
              [disabled]="disabled()"
            >
              <ruby-form-field>
                <label rubyLabel>Company</label>
                <ruby-field
                  ><input
                    rubyInput
                    value="Ruby Labs"
                /></ruby-field>
              </ruby-form-field>
              <ruby-form-field>
                <label rubyLabel>VAT number</label>
                <ruby-field
                  ><input
                    rubyInput
                    placeholder="CH-123.456.789"
                /></ruby-field>
              </ruby-form-field>
            </ruby-fieldset>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
})
export class FieldFieldsetPage {
  protected readonly legend = signal('Billing');
  protected readonly legendOptions = pickOptions(['Billing', 'Shipping', 'Contact']);
  protected readonly disabled = signal(false);
}
