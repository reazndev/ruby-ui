import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuPassword, RuPasswordInput, RuPasswordStrength, RuPasswordToggle, ruKey, ruLock } from '@ruby/ui';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

@Component({
  selector: 'sc-field-password-page',
  imports: [FIELD_IMPORTS, RuPassword, RuPasswordInput, RuPasswordToggle, RuPasswordStrength],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Password field" lede="The eye morphs into the crossed eye and back.">
      <sc-versions>
        <sc-version name="A" label="Eye toggle">
          <ru-form-field class="col">
            <label ruLabel>Password</label>
            <ru-field ruPassword>
              <ru-icon [icon]="ruLock" />
              <input ruPasswordInput type="password" value="correct horse" autocomplete="current-password" />
              <button ruPasswordToggle></button>
            </ru-field>
          </ru-form-field>
        </sc-version>
        <sc-version name="B" label="Strength meter">
          <ru-form-field class="col">
            <label ruLabel>New password</label>
            <ru-field ruPassword>
              <input ruPasswordInput type="password" autocomplete="new-password" placeholder="12 characters or more" [value]="pw()" (input)="pw.set($any($event.target).value)" />
              <button ruPasswordToggle></button>
            </ru-field>
            <ru-password-strength [value]="pw()" />
          </ru-form-field>
        </sc-version>
        <sc-version name="C" label="Hold to peek">
          <ru-form-field class="col">
            <label ruLabel>API key</label>
            <ru-field ruPassword>
              <ru-icon [icon]="ruKey" />
              <input ruPasswordInput type="password" value="sk_live_51Hq8f2" autocomplete="off" />
              <button ruPasswordToggle hold></button>
            </ru-field>
            <p ruDescription>Hold the eye to show it.</p>
          </ru-form-field>
        </sc-version>
      </sc-versions>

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
  styles: [FIELD_STYLES],
})
export class FieldPasswordPage {
  protected readonly pw = signal('Ruby2026');
  protected readonly samples = ['abc', 'rubyrose', 'Ruby2026', 'Ruby-2026-night!'];
  protected readonly ruLock = ruLock;
  protected readonly ruKey = ruKey;
}
