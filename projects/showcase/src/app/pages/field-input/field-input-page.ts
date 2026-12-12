import { ChangeDetectionStrategy, Component, effect, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import {
  RuFieldVariant,
  RuIconButton,
  RuKbd,
  RuSegmented,
  RuSwitch,
  RuToggle,
  ruAtSign,
  ruCopy,
  ruFolder,
  ruLink,
  ruMail,
  ruX,
} from '@reazndev/ruby-ui';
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
  imports: [FIELD_IMPORTS, RuIconButton, RuKbd, RuSegmented, RuSwitch, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Text input" lede="A −1 pill with a leading icon and a trailing slot.">
      <sc-section title="Playground">
        <div class="controls">
          <ru-segmented [(value)]="variant" aria-label="Look">
            <button ruToggle="well">Well</button>
            <button ruToggle="floating">Floating</button>
          </ru-segmented>
          <ru-switch [(checked)]="icon">Icon</ru-switch>
          <ru-switch [(checked)]="trailing">Button</ru-switch>
          <ru-switch [(checked)]="invalid">Error</ru-switch>
          <ru-switch [(checked)]="disabled">Disabled</ru-switch>
        </div>
        <ru-form-field class="col">
          @if (variant() === 'well') {
            <label ruLabel>Email</label>
          }
          <ru-field [variant]="variant()">
            @if (icon()) {
              <ru-icon [icon]="ruMail" />
            }
            @if (variant() === 'floating') {
              <label ruLabel>Email</label>
            }
            <input ruInput type="email" placeholder="you@company.com" [formControl]="playground" />
            @if (trailing()) {
              <button ruIconButton size="sm" round variant="ghost" [icon]="ruX" aria-label="Clear email" (click)="playground.setValue('')"></button>
            }
          </ru-field>
          <p ruError>Not an email address.</p>
        </ru-form-field>
      </sc-section>

      <sc-versions>
        <sc-version name="well" label="Recessed well, default">
          <ru-form-field class="col">
            <label ruLabel>Project name</label>
            <ru-field>
              <ru-icon [icon]="ruFolder" />
              <input ruInput value="portfolio-v3" />
            </ru-field>
            <p ruDescription>Lowercase letters, numbers and dashes.</p>
          </ru-form-field>
        </sc-version>
        <sc-version name="floating" label="Floating label">
          <ru-form-field class="col">
            <ru-field variant="floating">
              <ru-icon [icon]="ruMail" />
              <label ruLabel>Email</label>
              <input ruInput type="email" placeholder="you@company.com" />
            </ru-field>
          </ru-form-field>
        </sc-version>
      </sc-versions>

      @for (v of variants; track v.variant) {
        <sc-section [title]="v.title">
          <div class="states">
            @for (s of states; track s.cap) {
              <div class="state">
                <span class="cap">{{ s.cap }}</span>
                <ru-form-field>
                  @if (v.variant === 'well') {
                    <label ruLabel class="sr">{{ s.label }}</label>
                  }
                  <ru-field [variant]="v.variant">
                    @if (s.icon) {
                      <ru-icon [icon]="s.icon" />
                    }
                    @if (v.variant === 'floating') {
                      <label ruLabel>{{ s.label }}</label>
                    }
                    <input ruInput [value]="s.value ?? ''" [placeholder]="s.placeholder ?? ''" [readOnly]="!!s.readonly" [disabled]="!!s.disabled" />
                    @if (s.button) {
                      <button ruIconButton size="sm" round variant="ghost" [icon]="s.button" [aria-label]="'Clear ' + s.label"></button>
                    }
                  </ru-field>
                </ru-form-field>
              </div>
            }
            <div class="state">
              <span class="cap">Error</span>
              <ru-form-field>
                @if (v.variant === 'well') {
                  <label ruLabel class="sr">Email</label>
                }
                <ru-field [variant]="v.variant">
                  <ru-icon [icon]="ruAtSign" />
                  @if (v.variant === 'floating') {
                    <label ruLabel>Email</label>
                  }
                  <input ruInput [formControl]="v.error" />
                </ru-field>
                <p ruError="email">Not an email address.</p>
              </ru-form-field>
            </div>
          </div>
        </sc-section>
      }

      <sc-section title="Trailing slot">
        <div class="states">
          <ru-field>
            <input ruInput value="72" aria-label="Weight" inputmode="decimal" />
            <span class="unit">kg</span>
          </ru-field>
          <ru-field>
            <input ruInput placeholder="Jump to…" aria-label="Jump to" />
            <ru-kbd keys="mod+j" />
          </ru-field>
          <ru-field>
            <ru-icon [icon]="ruLink" />
            <input ruInput value="ruby.design/s/k3f9" aria-label="Share link" readonly />
            <button ruIconButton size="sm" round [icon]="ruCopy" aria-label="Copy link"></button>
          </ru-field>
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
  protected readonly variant = signal<RuFieldVariant>('floating');
  protected readonly icon = signal(true);
  protected readonly trailing = signal(true);
  protected readonly invalid = signal(false);
  protected readonly disabled = signal(false);
  protected readonly playground = new FormControl('', () => (this.invalid() ? { email: true } : null));

  protected readonly variants: { title: string; variant: RuFieldVariant; error: FormControl<string | null> }[] = [
    { title: 'Recessed well: states', variant: 'well', error: badEmail() },
    { title: 'Floating label: states', variant: 'floating', error: badEmail() },
  ];
  protected readonly states = [
    { cap: 'Empty', label: 'Name', placeholder: OWNER.name },
    { cap: 'Filled', label: 'Name', value: OWNER.name },
    { cap: 'Leading and trailing', label: 'Share link', value: 'ruby.design/s/k3f9', icon: ruLink, button: ruCopy, readonly: true },
    { cap: 'Trailing only', label: 'Tag', placeholder: 'design-system', button: ruX },
    { cap: 'Long label', label: 'Billing contact email for invoices and receipts', placeholder: 'billing@company.com', icon: ruMail, button: ruX },
    { cap: 'Long value', label: 'Address', value: '1600 Amphitheatre Parkway, Mountain View, CA 94043, United States', button: ruX },
    { cap: 'Read only', label: 'Workspace ID', value: 'ws_9f3k2', readonly: true },
    { cap: 'Disabled', label: 'Workspace', value: 'ruby-labs', disabled: true },
  ];
  protected readonly ruFolder = ruFolder;
  protected readonly ruMail = ruMail;
  protected readonly ruAtSign = ruAtSign;
  protected readonly ruLink = ruLink;
  protected readonly ruCopy = ruCopy;
  protected readonly ruX = ruX;

  constructor() {
    effect(() => {
      this.invalid();
      this.playground.markAsTouched();
      this.playground.updateValueAndValidity();
    });
    effect(() => (this.disabled() ? this.playground.disable() : this.playground.enable()));
  }
}
