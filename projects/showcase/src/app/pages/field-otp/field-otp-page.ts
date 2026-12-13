import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyOtp } from '@reazndev/ruby-ui/fields';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

@Component({
  selector: 'sc-field-otp-page',
  imports: [FIELD_IMPORTS, RubyOtp, RubySegmented, RubySwitch, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="OTP input" lede="Type or paste a code. A full code runs a mock check that rejects it.">
      <sc-section title="Playground">
        <div class="controls">
          <ruby-segmented [(value)]="length" aria-label="Length">
            <button [rubyToggle]="4">4</button>
            <button [rubyToggle]="6">6</button>
            <button [rubyToggle]="8">8</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="grouped">Groups</ruby-switch>
          <ruby-switch [(checked)]="invalid">Error</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ruby-otp
          [(value)]="code"
          [length]="length()"
          [group]="grouped() ? length() / 2 : 0"
          [invalid]="invalid()"
          [busy]="checking()"
          [disabled]="disabled()"
          (valueChange)="invalid.set(false)"
          (complete)="check()"
        />
      </sc-section>

      <sc-section title="States">
        <div class="states">
          <div class="state">
            <span class="cap">Rejected code</span>
            <ruby-otp value="482913" [invalid]="true" aria-label="Rejected code" />
          </div>
          <div class="state">
            <span class="cap">Checking</span>
            <ruby-otp value="482913" busy aria-label="Code being checked" />
          </div>
          <div class="state">
            <span class="cap">Four letters</span>
            <ruby-otp [length]="4" [group]="0" pattern="[A-Za-z0-9]" placeholder="·" aria-label="Room code" />
          </div>
          <div class="state">
            <span class="cap">Disabled</span>
            <ruby-otp value="12" disabled aria-label="Disabled code" />
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [
    FIELD_STYLES,
    `.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; width: 100%; }`,
    // A column holds a full six-cell code.
    `.states { grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }`,
  ],
})
export class FieldOtpPage {
  protected readonly code = signal('48');
  protected readonly length = signal(6);
  protected readonly grouped = signal(true);
  protected readonly invalid = signal(false);
  protected readonly disabled = signal(false);
  protected readonly checking = signal(false);

  protected check(): void {
    this.checking.set(true);
    setTimeout(() => {
      this.checking.set(false);
      this.invalid.set(true);
    }, 1400);
  }
}
