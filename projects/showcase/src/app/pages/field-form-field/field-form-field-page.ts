import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FormField, email, form, minLength, required } from '@angular/forms/signals';
import { RuButton, RuFormFieldVariant, ruAtSign, ruUser } from '@ruby/ui';
import { FIELD_IMPORTS, FIELD_STYLES } from '../field-shared/field';

/** Sign-up fields in one layout, bound to a reactive form. */
@Component({
  selector: 'sc-signup-demo',
  imports: [FIELD_IMPORTS, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="col" [formGroup]="group" (ngSubmit)="group.markAllAsTouched()">
      <ru-form-field [variant]="variant()">
        <label ruLabel>Email</label>
        <ru-field>
          <ru-icon [icon]="ruAtSign" />
          <input ruInput type="email" formControlName="email" placeholder="you@company.com" />
        </ru-field>
        <p ruDescription>For sign-in only.</p>
        <p ruError="required">Enter your email.</p>
        <p ruError="email">Not an email address.</p>
      </ru-form-field>
      <ru-form-field [variant]="variant()">
        <label ruLabel>Username</label>
        <ru-field>
          <ru-icon [icon]="ruUser" />
          <input ruInput formControlName="username" />
        </ru-field>
        <p ruDescription>3 characters or more.</p>
        <p ruError="minlength">Too short.</p>
      </ru-form-field>
      <button ruButton variant="primary" type="submit">Continue</button>
    </form>
  `,
  styles: [FIELD_STYLES, `button { justify-self: start; }`],
})
export class SignupDemo {
  readonly variant = input<RuFormFieldVariant>('stack');
  protected readonly group = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    username: new FormControl('ad', Validators.minLength(3)),
  });
  protected readonly ruAtSign = ruAtSign;
  protected readonly ruUser = ruUser;

  constructor() {
    this.group.controls.username.markAsTouched();
  }
}

@Component({
  selector: 'sc-field-form-field-page',
  imports: [FIELD_IMPORTS, FormField, RuButton, SignupDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Form field" lede="Label, control, help and error, wired for screen readers.">
      <sc-versions>
        <sc-version name="A" label="Stacked messages">
          <sc-signup-demo />
        </sc-version>
        <sc-version name="B" label="Aside messages">
          <sc-signup-demo variant="aside" />
        </sc-version>
        <sc-version name="C" label="Inline label">
          <sc-signup-demo variant="inline" />
        </sc-version>
      </sc-versions>

      <sc-section title="Signal forms">
        <form class="col" (submit)="$event.preventDefault(); touchAll()">
          <ru-form-field>
            <label ruLabel>Work email</label>
            <ru-field>
              <ru-icon [icon]="ruAtSign" />
              <input ruInput type="email" [formField]="profile.email" placeholder="you@company.com" />
            </ru-field>
            <p ruDescription>Signal forms bind with [formField].</p>
            <p ruError="required">Enter your email.</p>
            <p ruError="email">Not an email address.</p>
          </ru-form-field>
          <ru-form-field>
            <label ruLabel>Display name</label>
            <ru-field><input ruInput [formField]="profile.name" /></ru-field>
            <p ruError="minLength">Use 2 characters or more.</p>
          </ru-form-field>
          <button ruButton type="submit">Check</button>
        </form>
      </sc-section>
    </sc-page>
  `,
  styles: [FIELD_STYLES, `form button { justify-self: start; }`],
})
export class FieldFormFieldPage {
  protected readonly model = signal({ email: '', name: '' });
  protected readonly profile = form(this.model, (p) => {
    required(p.email);
    email(p.email);
    minLength(p.name, 2);
  });
  protected readonly ruAtSign = ruAtSign;

  protected touchAll(): void {
    this.profile.email().markAsTouched();
    this.profile.name().markAsTouched();
  }
}
