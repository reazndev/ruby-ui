import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { email, form, FormField, minLength, required } from '@angular/forms/signals';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { rubyAtSign, rubyUser } from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { FIELD_IMPORTS, FIELD_STYLES } from '@showcase/pages/field-shared/field';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

type Orientation = 'vertical' | 'horizontal';

/** Sign-up fields bound to a reactive form. */
@Component({
  selector: 'sc-signup-demo',
  imports: [FIELD_IMPORTS, RubyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form
      class="col"
      [formGroup]="group"
      (ngSubmit)="group.markAllAsTouched()"
    >
      <ruby-form-field>
        <label rubyLabel>Email</label>
        <ruby-field>
          <ruby-icon [icon]="rubyAtSign" />
          <input
            rubyInput
            type="email"
            formControlName="email"
            placeholder="you@company.com"
          />
        </ruby-field>
        <p rubyDescription>For sign-in only.</p>
        <p rubyError="required">Enter your email.</p>
        <p rubyError="email">Not an email address.</p>
      </ruby-form-field>
      <ruby-form-field>
        <label rubyLabel>Username</label>
        <ruby-field>
          <ruby-icon [icon]="rubyUser" />
          <input
            rubyInput
            formControlName="username"
          />
        </ruby-field>
        <p rubyDescription>3 characters or more.</p>
        <p rubyError="minlength">Too short.</p>
      </ruby-form-field>
      <button
        rubyButton
        variant="primary"
        type="submit"
        >Continue</button
      >
    </form>
  `,
  styles: [
    FIELD_STYLES,
    `
      button {
        justify-self: start;
      }
    `,
  ],
})
class SignupDemo {
  protected readonly group = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    username: new FormControl('ad', Validators.minLength(3)),
  });
  protected readonly rubyAtSign = rubyAtSign;
  protected readonly rubyUser = rubyUser;

  constructor() {
    this.group.controls.username.markAsTouched();
  }
}

@Component({
  selector: 'sc-field-form-field-page',
  imports: [FIELD_IMPORTS, FormField, RubyButton, RubySelect, SignupDemo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Form field"
      lede="Label, control, help and error, wired for screen readers."
    >
      <sc-section title="Reactive forms">
        <sc-signup-demo />
      </sc-section>

      <sc-section title="Signal forms">
        <ng-container *rubyLazy>
          <form
            class="col"
            (submit)="$event.preventDefault(); touchAll()"
          >
            <ruby-form-field>
              <label rubyLabel>Work email</label>
              <ruby-field>
                <ruby-icon [icon]="rubyAtSign" />
                <input
                  rubyInput
                  type="email"
                  [formField]="profile.email"
                  placeholder="you@company.com"
                />
              </ruby-field>
              <p rubyDescription>Signal forms bind with [formField].</p>
              <p rubyError="required">Enter your email.</p>
              <p rubyError="email">Not an email address.</p>
            </ruby-form-field>
            <ruby-form-field>
              <label rubyLabel>Display name</label>
              <ruby-field
                ><input
                  rubyInput
                  [formField]="profile.name"
              /></ruby-field>
              <p rubyError="minLength">Use 2 characters or more.</p>
            </ruby-form-field>
            <button
              rubyButton
              type="submit"
              >Check</button
            >
          </form>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ orientation: orientation() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Orientation
            <ruby-select
              [options]="orientationOptions"
              [value]="orientation()"
              (valueChange)="orientation.set($event ?? 'vertical')"
              aria-label="Orientation"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-form-field [orientation]="orientation()">
            <label rubyLabel>Email</label>
            <ruby-field>
              <ruby-icon [icon]="rubyAtSign" />
              <input
                rubyInput
                type="email"
                placeholder="you@company.com"
              />
            </ruby-field>
            <p rubyDescription>For sign-in only.</p>
          </ruby-form-field>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    FIELD_STYLES,
    `
      form button {
        justify-self: start;
      }
    `,
  ],
})
export class FieldFormFieldPage {
  protected readonly model = signal({ email: '', name: '' });
  protected readonly profile = form(this.model, (p) => {
    required(p.email);
    email(p.email);
    minLength(p.name, 2);
  });
  protected readonly rubyAtSign = rubyAtSign;
  protected readonly orientation = signal<Orientation>('vertical');
  protected readonly orientationOptions = pickOptions<Orientation>(['vertical', 'horizontal']);

  protected touchAll(): void {
    this.profile.email().markAsTouched();
    this.profile.name().markAsTouched();
  }
}
