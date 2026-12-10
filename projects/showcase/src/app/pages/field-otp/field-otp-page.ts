import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuOtp, RuSegmented, RuSwitch, RuToggle } from '@reazndev/ruby-ui';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

@Component({
  selector: 'sc-field-otp-page',
  imports: [FIELD_IMPORTS, RuOtp, RuSegmented, RuSwitch, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="OTP input" lede="Type or paste a code. A full code runs a mock check that rejects it.">
      <sc-section title="Playground">
        <div class="controls">
          <ru-segmented [(value)]="length" aria-label="Length">
            <button [ruToggle]="4">4</button>
            <button [ruToggle]="6">6</button>
            <button [ruToggle]="8">8</button>
          </ru-segmented>
          <ru-switch [(checked)]="grouped">Groups</ru-switch>
          <ru-switch [(checked)]="invalid">Error</ru-switch>
          <ru-switch [(checked)]="disabled">Disabled</ru-switch>
        </div>
        <ru-otp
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
            <ru-otp value="482913" [invalid]="true" aria-label="Rejected code" />
          </div>
          <div class="state">
            <span class="cap">Checking</span>
            <ru-otp value="482913" busy aria-label="Code being checked" />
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
