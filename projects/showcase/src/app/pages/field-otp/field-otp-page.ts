import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyOtp } from '@reazndev/ruby-ui/fields';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { FIELD_IMPORTS, FIELD_STYLES } from '@showcase/pages/field-shared/field';

const numberOptions = (values: number[]): Array<RubyPickOption<number>> =>
  values.map((value) => ({ value, label: String(value) }));

@Component({
  selector: 'sc-field-otp-page',
  imports: [FIELD_IMPORTS, RubyOtp, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="OTP input"
      lede="Type or paste a code. A full code runs a mock check that rejects it."
    >
      <sc-section title="States">
        <div class="states">
          <div class="state">
            <span class="cap">Rejected code</span>
            <ruby-otp
              value="482913"
              [invalid]="true"
              aria-label="Rejected code"
            />
          </div>
          <div class="state">
            <span class="cap">Checking</span>
            <ruby-otp
              value="482913"
              busy
              aria-label="Code being checked"
            />
          </div>
        </div>
      </sc-section>

      <sc-section title="Four letters">
        <ng-container *rubyLazy>
          <ruby-otp
            [length]="4"
            pattern="[A-Za-z0-9]"
            placeholder="·"
            aria-label="Room code"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <ruby-otp
            value="12"
            disabled
            aria-label="Disabled code"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          length: length(),
          group: group(),
          invalid: invalid(),
          busy: busy(),
          disabled: disabled(),
          readonly: readonly(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Length
            <ruby-select
              [options]="lengthOptions"
              [value]="length()"
              (valueChange)="length.set($event ?? 6)"
              aria-label="Length"
          /></label>
          <label class="ctrl"
            >Group
            <ruby-select
              [options]="groupOptions"
              [value]="group()"
              (valueChange)="group.set($event ?? 3)"
              aria-label="Group"
          /></label>
          <ruby-switch [(checked)]="invalid">Invalid</ruby-switch>
          <ruby-switch [(checked)]="busy">Busy</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-otp
            [(value)]="code"
            [length]="length()"
            [group]="group()"
            [invalid]="invalid()"
            [busy]="busy()"
            [disabled]="disabled()"
            [readonly]="readonly()"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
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
    // A column holds a full six-cell code.
    `
      .states {
        grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
      }
    `,
  ],
})
export class FieldOtpPage {
  protected readonly code = signal('');
  protected readonly length = signal(6);
  protected readonly group = signal(3);
  protected readonly invalid = signal(false);
  protected readonly busy = signal(false);
  protected readonly disabled = signal(false);
  protected readonly readonly = signal(false);
  protected readonly lengthOptions = numberOptions([4, 6, 8]);
  protected readonly groupOptions = numberOptions([0, 2, 3, 4]);
}
