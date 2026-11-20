import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuOtp } from '@ruby/ui';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

@Component({
  selector: 'sc-field-otp-page',
  imports: [FIELD_IMPORTS, RuOtp],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="OTP input" lede="Type or paste a code. A raised thumb slides to the next cell.">
      <sc-section>
        <ru-otp class="demo" [(value)]="code" />
      </sc-section>

      <sc-section title="States">
        <div class="states">
          <div class="state">
            <span class="cap">Rejected code</span>
            <ru-otp value="482913" [invalid]="true" aria-label="Rejected code" />
          </div>
          <div class="state">
            <span class="cap">Four letters</span>
            <ru-otp [length]="4" [group]="0" pattern="[A-Za-z0-9]" placeholder="·" aria-label="Room code" />
          </div>
          <div class="state">
            <span class="cap">Disabled</span>
            <ru-otp value="12" disabled aria-label="Disabled code" />
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [FIELD_STYLES],
})
export class FieldOtpPage {
  protected readonly code = signal('48');
}
