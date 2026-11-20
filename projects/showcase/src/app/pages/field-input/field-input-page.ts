import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { RuIconButton, RuKbd, RuFieldVariant, ruAtSign, ruCopy, ruFolder, ruLink, ruMail, ruX } from '@ruby/ui';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

/** An email control that is already touched and invalid, to show the error state. */
const badEmail = () => {
  const control = new FormControl('ada@', Validators.email);
  control.markAsTouched();
  return control;
};

@Component({
  selector: 'sc-field-input-page',
  imports: [FIELD_IMPORTS, RuIconButton, RuKbd],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Text input" lede="A −1 pill with a leading icon and a trailing slot.">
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
            <div class="state">
              <span class="cap">Empty</span>
              <ru-form-field>
                @if (v.variant === 'well') {
                  <label ruLabel class="sr">Name</label>
                }
                <ru-field [variant]="v.variant">
                  @if (v.variant === 'floating') {
                    <label ruLabel>Name</label>
                  }
                  <input ruInput placeholder="Ada Lovelace" />
                </ru-field>
              </ru-form-field>
            </div>
            <div class="state">
              <span class="cap">Filled</span>
              <ru-form-field>
                @if (v.variant === 'well') {
                  <label ruLabel class="sr">Name</label>
                }
                <ru-field [variant]="v.variant">
                  @if (v.variant === 'floating') {
                    <label ruLabel>Name</label>
                  }
                  <input ruInput value="Ada Lovelace" />
                </ru-field>
              </ru-form-field>
            </div>
            <div class="state">
              <span class="cap">Leading and trailing</span>
              <ru-form-field>
                @if (v.variant === 'well') {
                  <label ruLabel class="sr">Share link</label>
                }
                <ru-field [variant]="v.variant">
                  <ru-icon [icon]="ruLink" />
                  @if (v.variant === 'floating') {
                    <label ruLabel>Share link</label>
                  }
                  <input ruInput value="ruby.design/s/k3f9" readonly />
                  <button ruIconButton size="sm" round [icon]="ruCopy" aria-label="Copy link"></button>
                </ru-field>
              </ru-form-field>
            </div>
            <div class="state">
              <span class="cap">Trailing only</span>
              <ru-form-field>
                @if (v.variant === 'well') {
                  <label ruLabel class="sr">Tag</label>
                }
                <ru-field [variant]="v.variant">
                  @if (v.variant === 'floating') {
                    <label ruLabel>Tag</label>
                  }
                  <input ruInput placeholder="design-system" />
                  <button ruIconButton size="sm" round [icon]="ruX" aria-label="Clear tag"></button>
                </ru-field>
              </ru-form-field>
            </div>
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
            <div class="state">
              <span class="cap">Disabled</span>
              <ru-form-field>
                @if (v.variant === 'well') {
                  <label ruLabel class="sr">Workspace</label>
                }
                <ru-field [variant]="v.variant">
                  @if (v.variant === 'floating') {
                    <label ruLabel>Workspace</label>
                  }
                  <input ruInput value="ruby-labs" disabled />
                </ru-field>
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
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [FIELD_STYLES, `.unit { color: var(--fg-3); font-size: 13px; }`],
})
export class FieldInputPage {
  protected readonly variants: { title: string; variant: RuFieldVariant; error: FormControl<string | null> }[] = [
    { title: 'Recessed well: states', variant: 'well', error: badEmail() },
    { title: 'Floating label: states', variant: 'floating', error: badEmail() },
  ];
  protected readonly ruFolder = ruFolder;
  protected readonly ruMail = ruMail;
  protected readonly ruAtSign = ruAtSign;
  protected readonly ruLink = ruLink;
  protected readonly ruCopy = ruCopy;
  protected readonly ruX = ruX;
}
