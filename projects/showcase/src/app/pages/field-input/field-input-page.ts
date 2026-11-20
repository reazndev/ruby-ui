import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { RuIconButton, RuKbd, RuFieldVariant, ruAtSign, ruCopy, ruFolder, ruLink, ruMail } from '@ruby/ui';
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
        <sc-version name="A" label="Recessed well">
          <ru-form-field class="col">
            <label ruLabel>Project name</label>
            <ru-field>
              <ru-icon [icon]="ruFolder" />
              <input ruInput value="portfolio-v3" />
            </ru-field>
            <p ruDescription>Lowercase letters, numbers and dashes.</p>
          </ru-form-field>
        </sc-version>
        <sc-version name="B" label="Floating label">
          <ru-form-field class="col">
            <ru-field variant="floating">
              <ru-icon [icon]="ruMail" />
              <label ruLabel>Email</label>
              <input ruInput type="email" placeholder="you@company.com" />
            </ru-field>
          </ru-form-field>
        </sc-version>
        <sc-version name="C" label="Inline raise">
          <ru-form-field class="col">
            <label ruLabel class="sr">Issue title</label>
            <ru-field variant="inline" class="title">
              <input ruInput value="Sliding number skips on Safari" />
            </ru-field>
          </ru-form-field>
        </sc-version>
      </sc-versions>

      <sc-section title="States">
        <div class="states">
          @for (v of variants; track v.variant) {
            <div class="state">
              <span class="cap">{{ v.name }} · empty</span>
              <ru-form-field>
                @if (v.variant !== 'floating') {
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
              <span class="cap">{{ v.name }} · error</span>
              <ru-form-field>
                @if (v.variant !== 'floating') {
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
              <span class="cap">{{ v.name }} · disabled</span>
              <ru-field [variant]="v.variant">
                <input ruInput value="read only" disabled aria-label="Disabled" />
              </ru-field>
            </div>
          }
        </div>
      </sc-section>

      <sc-section title="Trailing slot">
        <div class="states">
          <ru-field>
            <input ruInput value="72" aria-label="Weight" inputmode="decimal" />
            <span class="unit">kg</span>
          </ru-field>
          <ru-field>
            <ru-icon [icon]="ruLink" />
            <input ruInput value="ruby.design/s/k3f9" aria-label="Share link" readonly />
            <button ruIconButton size="sm" round [icon]="ruCopy" aria-label="Copy link"></button>
          </ru-field>
          <ru-field>
            <input ruInput placeholder="Jump to…" aria-label="Jump to" />
            <ru-kbd keys="mod+j" />
          </ru-field>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [
    FIELD_STYLES,
    `
      .title .ru-input { font-size: 18px; font-weight: 600; letter-spacing: -0.01em; }
      .title { height: 44px; }
      .unit { color: var(--fg-3); font-size: 13px; }
    `,
  ],
})
export class FieldInputPage {
  protected readonly variants: { name: string; variant: RuFieldVariant; error: FormControl<string | null> }[] = [
    { name: 'A', variant: 'well', error: badEmail() },
    { name: 'B', variant: 'floating', error: badEmail() },
    { name: 'C', variant: 'inline', error: badEmail() },
  ];
  protected readonly ruFolder = ruFolder;
  protected readonly ruMail = ruMail;
  protected readonly ruAtSign = ruAtSign;
  protected readonly ruLink = ruLink;
  protected readonly ruCopy = ruCopy;
}
