import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuPassword, RuPasswordInput, RuPasswordStrength, RuPasswordToggle, RuSwitch } from '@reazndev/ruby-ui';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

@Component({
  selector: 'sc-field-password-page',
  imports: [FIELD_IMPORTS, RuPassword, RuPasswordInput, RuPasswordToggle, RuPasswordStrength, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Password field" lede="The eye morphs into the crossed eye and back. The meter counts down to the minimum, then rates the password.">
      <sc-section>
        <div class="controls">
          <ru-switch [(checked)]="meter">Strength meter</ru-switch>
          <ru-switch [(checked)]="disabled">Disabled</ru-switch>
        </div>
        <ru-form-field class="col">
          <label ruLabel>New password</label>
          <ru-field ruPassword>
            <input
              ruPasswordInput
              type="password"
              autocomplete="new-password"
              placeholder="12 characters or more"
              [value]="pw()"
              [disabled]="disabled()"
              (input)="pw.set($any($event.target).value)"
            />
            <button ruPasswordToggle></button>
          </ru-field>
          @if (meter()) {
            <ru-password-strength [value]="pw()" />
          }
        </ru-form-field>
      </sc-section>

      <sc-section title="Strength">
        <div class="states">
          @for (s of samples; track s) {
            <div class="state">
              <span class="cap">{{ s }}</span>
              <ru-password-strength [value]="s" />
            </div>
          }
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [FIELD_STYLES, `.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; width: 100%; }`],
})
export class FieldPasswordPage {
  protected readonly pw = signal('Ruby2026');
  protected readonly meter = signal(true);
  protected readonly disabled = signal(false);
  protected readonly samples = ['rubyrose', 'rubyrosegarden', 'Ruby-2026-ab', 'Ruby-2026-night!'];
}
