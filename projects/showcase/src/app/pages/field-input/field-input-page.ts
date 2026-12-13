import { ChangeDetectionStrategy, Component, effect, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { RubyIconButton } from '@reazndev/ruby-ui/actions';
import { RubySegmented, RubySwitch, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyFieldVariant, RubyKbd } from '@reazndev/ruby-ui/fields';
import {
  rubyAtSign,
  rubyCopy,
  rubyFolder,
  rubyLink,
  rubyMail,
  rubyX,
} from '@reazndev/ruby-ui/icons';
import { OWNER } from '../demo-people';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

/** An email control that is already touched and invalid, to show the error state. */
const badEmail = () => {
  const control = new FormControl(OWNER.id + '@', Validators.email);
  control.markAsTouched();
  return control;
};

@Component({
  selector: 'sc-field-input-page',
  imports: [FIELD_IMPORTS, RubyIconButton, RubyKbd, RubySegmented, RubySwitch, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Text input" lede="A −1 pill with a leading icon and a trailing slot.">
      <sc-section title="Playground">
        <div class="controls">
          <ruby-segmented [(value)]="variant" aria-label="Look">
            <button rubyToggle="well">Well</button>
            <button rubyToggle="floating">Floating</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="icon">Icon</ruby-switch>
          <ruby-switch [(checked)]="trailing">Button</ruby-switch>
          <ruby-switch [(checked)]="invalid">Error</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ruby-form-field class="col">
          @if (variant() === 'well') {
            <label rubyLabel>Email</label>
          }
          <ruby-field [variant]="variant()">
            @if (icon()) {
              <ruby-icon [icon]="rubyMail" />
            }
            @if (variant() === 'floating') {
              <label rubyLabel>Email</label>
            }
            <input rubyInput type="email" placeholder="you@company.com" [formControl]="playground" />
            @if (trailing()) {
              <button rubyIconButton size="sm" round variant="ghost" [icon]="rubyX" aria-label="Clear email" (click)="playground.setValue('')"></button>
            }
          </ruby-field>
          <p rubyError>Not an email address.</p>
        </ruby-form-field>
      </sc-section>

      <sc-versions>
        <sc-version name="well" label="Recessed well, default">
          <ruby-form-field class="col">
            <label rubyLabel>Project name</label>
            <ruby-field>
              <ruby-icon [icon]="rubyFolder" />
              <input rubyInput value="portfolio-v3" />
            </ruby-field>
            <p rubyDescription>Lowercase letters, numbers and dashes.</p>
          </ruby-form-field>
        </sc-version>
        <sc-version name="floating" label="Floating label">
          <ruby-form-field class="col">
            <ruby-field variant="floating">
              <ruby-icon [icon]="rubyMail" />
              <label rubyLabel>Email</label>
              <input rubyInput type="email" placeholder="you@company.com" />
            </ruby-field>
          </ruby-form-field>
        </sc-version>
      </sc-versions>

      @for (v of variants; track v.variant) {
        <sc-section [title]="v.title">
          <div class="states">
            @for (s of states; track s.cap) {
              <div class="state">
                <span class="cap">{{ s.cap }}</span>
                <ruby-form-field>
                  @if (v.variant === 'well') {
                    <label rubyLabel class="sr">{{ s.label }}</label>
                  }
                  <ruby-field [variant]="v.variant">
                    @if (s.icon) {
                      <ruby-icon [icon]="s.icon" />
                    }
                    @if (v.variant === 'floating') {
                      <label rubyLabel>{{ s.label }}</label>
                    }
                    <input rubyInput [value]="s.value ?? ''" [placeholder]="s.placeholder ?? ''" [readOnly]="!!s.readonly" [disabled]="!!s.disabled" />
                    @if (s.button) {
                      <button rubyIconButton size="sm" round variant="ghost" [icon]="s.button" [aria-label]="'Clear ' + s.label"></button>
                    }
                  </ruby-field>
                </ruby-form-field>
              </div>
            }
            <div class="state">
              <span class="cap">Error</span>
              <ruby-form-field>
                @if (v.variant === 'well') {
                  <label rubyLabel class="sr">Email</label>
                }
                <ruby-field [variant]="v.variant">
                  <ruby-icon [icon]="rubyAtSign" />
                  @if (v.variant === 'floating') {
                    <label rubyLabel>Email</label>
                  }
                  <input rubyInput [formControl]="v.error" />
                </ruby-field>
                <p rubyError="email">Not an email address.</p>
              </ruby-form-field>
            </div>
          </div>
        </sc-section>
      }

      <sc-section title="Trailing slot">
        <div class="states">
          <ruby-field>
            <input rubyInput value="72" aria-label="Weight" inputmode="decimal" />
            <span class="unit">kg</span>
          </ruby-field>
          <ruby-field>
            <input rubyInput placeholder="Jump to…" aria-label="Jump to" />
            <ruby-kbd keys="mod+j" />
          </ruby-field>
          <ruby-field>
            <ruby-icon [icon]="rubyLink" />
            <input rubyInput value="ruby.design/s/k3f9" aria-label="Share link" readonly />
            <button rubyIconButton size="sm" round [icon]="rubyCopy" aria-label="Copy link"></button>
          </ruby-field>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [
    FIELD_STYLES,
    `
      .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; width: 100%; }
      .unit { color: var(--fg-3); font-size: 13px; }
    `,
  ],
})
export class FieldInputPage {
  protected readonly variant = signal<RubyFieldVariant>('floating');
  protected readonly icon = signal(true);
  protected readonly trailing = signal(true);
  protected readonly invalid = signal(false);
  protected readonly disabled = signal(false);
  protected readonly playground = new FormControl('', () => (this.invalid() ? { email: true } : null));

  protected readonly variants: { title: string; variant: RubyFieldVariant; error: FormControl<string | null> }[] = [
    { title: 'Recessed well: states', variant: 'well', error: badEmail() },
    { title: 'Floating label: states', variant: 'floating', error: badEmail() },
  ];
  protected readonly states = [
    { cap: 'Empty', label: 'Name', placeholder: OWNER.name },
    { cap: 'Filled', label: 'Name', value: OWNER.name },
    { cap: 'Leading and trailing', label: 'Share link', value: 'ruby.design/s/k3f9', icon: rubyLink, button: rubyCopy, readonly: true },
    { cap: 'Trailing only', label: 'Tag', placeholder: 'design-system', button: rubyX },
    { cap: 'Long label', label: 'Billing contact email for invoices and receipts', placeholder: 'billing@company.com', icon: rubyMail, button: rubyX },
    { cap: 'Long value', label: 'Address', value: '1600 Amphitheatre Parkway, Mountain View, CA 94043, United States', button: rubyX },
    { cap: 'Read only', label: 'Workspace ID', value: 'ws_9f3k2', readonly: true },
    { cap: 'Disabled', label: 'Workspace', value: 'ruby-labs', disabled: true },
  ];
  protected readonly rubyFolder = rubyFolder;
  protected readonly rubyMail = rubyMail;
  protected readonly rubyAtSign = rubyAtSign;
  protected readonly rubyLink = rubyLink;
  protected readonly rubyCopy = rubyCopy;
  protected readonly rubyX = rubyX;

  constructor() {
    effect(() => {
      this.invalid();
      this.playground.markAsTouched();
      this.playground.updateValueAndValidity();
    });
    effect(() => (this.disabled() ? this.playground.disable() : this.playground.enable()));
  }
}
