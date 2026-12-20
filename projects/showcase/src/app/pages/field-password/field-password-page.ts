import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  RubyPassword,
  RubyPasswordInput,
  RubyPasswordStrength,
  RubyPasswordToggle,
} from '@reazndev/ruby-ui/fields';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { FIELD_IMPORTS, FIELD_STYLES } from '@showcase/pages/field-shared/field';

@Component({
  selector: 'sc-field-password-page',
  imports: [
    FIELD_IMPORTS,
    RubyPassword,
    RubyPasswordInput,
    RubyPasswordToggle,
    RubyPasswordStrength,
    RubySelect,
    RubySwitch,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Password field"
      lede="The eye morphs into the crossed eye and back. The meter counts down to the minimum, then rates the password."
    >
      <sc-section title="Default">
        <ruby-form-field class="col">
          <label rubyLabel>Password</label>
          <ruby-field rubyPassword>
            <input
              rubyPasswordInput
              type="password"
              autocomplete="current-password"
            />
            <button rubyPasswordToggle></button>
          </ruby-field>
        </ruby-form-field>
      </sc-section>

      <sc-section title="Disabled">
        <ng-container *rubyLazy>
          <ruby-form-field class="col">
            <label rubyLabel>Password</label>
            <ruby-field rubyPassword>
              <input
                rubyPasswordInput
                type="password"
                value="Ruby2026"
                disabled
              />
              <button rubyPasswordToggle></button>
            </ruby-field>
          </ruby-form-field>
        </ng-container>
      </sc-section>

      <sc-section title="Strength meter">
        <ng-container *rubyLazy>
          <ruby-form-field class="col">
            <label rubyLabel>New password</label>
            <ruby-field rubyPassword>
              <input
                rubyPasswordInput
                type="password"
                autocomplete="new-password"
                placeholder="12 characters or more"
                [value]="example()"
                (input)="example.set($any($event.target).value)"
              />
              <button rubyPasswordToggle></button>
            </ruby-field>
            <ruby-password-strength [value]="example()" />
          </ruby-form-field>
        </ng-container>
      </sc-section>

      <sc-section title="Strength">
        <ng-container *rubyLazy>
          <div class="states">
            @for (s of samples; track s) {
              <div class="state">
                <span class="cap">{{ s }}</span>
                <ruby-password-strength [value]="s" />
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ minLength: minLength(), readonly: readonly(), disabled: disabled() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Minimum length
            <ruby-select
              [options]="lengthOptions"
              [value]="minLength()"
              (valueChange)="minLength.set($event ?? 12)"
              aria-label="Minimum length"
          /></label>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-form-field class="col">
            <label rubyLabel>New password</label>
            <ruby-field rubyPassword>
              <input
                rubyPasswordInput
                type="password"
                autocomplete="new-password"
                [value]="pw()"
                [readonly]="readonly()"
                [disabled]="disabled()"
                (input)="pw.set($any($event.target).value)"
              />
              <button rubyPasswordToggle></button>
            </ruby-field>
            <ruby-password-strength
              [value]="pw()"
              [minLength]="minLength()"
            />
          </ruby-form-field>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    FIELD_STYLES,
    `
      .states {
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 128px), 1fr));
      }
      .ctrl {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        color: var(--fg-2);
      }
    `,
  ],
})
export class FieldPasswordPage {
  protected readonly pw = signal('Ruby2026');
  protected readonly example = signal('Ruby2026');
  protected readonly minLength = signal(12);
  protected readonly lengthOptions: Array<RubyPickOption<number>> = [8, 12, 16].map((value) => ({
    value,
    label: String(value),
  }));
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);
  protected readonly samples = ['rubyrose', 'rubyrosegarden', 'Ruby-2026-ab', 'Ruby-2026-night!'];
}
