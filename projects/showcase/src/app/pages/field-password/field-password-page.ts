import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyPassword, RubyPasswordInput, RubyPasswordStrength, RubyPasswordToggle } from '@reazndev/ruby-ui/fields';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

@Component({
  selector: 'sc-field-password-page',
  imports: [FIELD_IMPORTS, RubyPassword, RubyPasswordInput, RubyPasswordToggle, RubyPasswordStrength, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Password field" lede="The eye morphs into the crossed eye and back. The meter counts down to the minimum, then rates the password.">
      <sc-section>
        <div class="controls">
          <ruby-switch [(checked)]="meter">Strength meter</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ruby-form-field class="col">
          <label rubyLabel>New password</label>
          <ruby-field rubyPassword>
            <input
              rubyPasswordInput
              type="password"
              autocomplete="new-password"
              placeholder="12 characters or more"
              [value]="pw()"
              [disabled]="disabled()"
              (input)="pw.set($any($event.target).value)"
            />
            <button rubyPasswordToggle></button>
          </ruby-field>
          @if (meter()) {
            <ruby-password-strength [value]="pw()" />
          }
        </ruby-form-field>
      </sc-section>

      <sc-section title="Strength">
        <div class="states">
          @for (s of samples; track s) {
            <div class="state">
              <span class="cap">{{ s }}</span>
              <ruby-password-strength [value]="s" />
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
