# Forms

Ruby's value controls work with reactive forms, template-driven forms and signal forms. This guide
uses reactive forms. Import `ReactiveFormsModule` from `@angular/forms` in your component.

## Text inputs

Wrap each control in `ruby-form-field`. It connects the label, the help text and the error messages
to the control. Put a text input inside `ruby-field`.

```html
<form [formGroup]="form">
  <ruby-form-field>
    <label rubyLabel>Email</label>
    <ruby-field><input rubyInput type="email" formControlName="email" /></ruby-field>
    <p rubyDescription>For sign-in only.</p>
    <p rubyError="required">Enter an email.</p>
    <p rubyError="email">Enter a valid email address.</p>
  </ruby-form-field>
</form>
```

## Select and date picker

They take `formControlName` themselves and need no `ruby-field`. An empty value is `undefined`.

```html
<ruby-form-field>
  <label rubyLabel>Role</label>
  <ruby-select [options]="roles" formControlName="role" placeholder="Pick a role" />
  <p rubyError="required">Pick a role.</p>
</ruby-form-field>
<ruby-form-field>
  <label rubyLabel>Start date</label>
  <ruby-date-picker look="field" formControlName="start" />
  <p rubyError="required">Pick a start date.</p>
</ruby-form-field>
```

## When errors appear

A message shows once its control is invalid and either touched or dirty, so a new form shows none.
`rubyError="required"` shows for that validator only. A bare `rubyError` shows for any error. The
error replaces the help text.

A submit button does not touch the controls. Call `form.markAllAsTouched()` on submit so every
invalid field shows its message.

## Server errors

Set the error on the control, with a `message`, and add an empty `<p rubyError="server">`. The
element shows the message as text.

```ts
this.form.controls.email.setErrors({ server: { message: 'Someone already uses this email.' } });
```

```html
<p rubyError="server"></p>
```

Angular clears the error the next time the value changes.

## A form in a dialog

This dialog saves a person, shows the server's answer on the email field, closes on success and
shows a toast. `PeopleStore.create` stands for your request. It returns a promise and rejects with
an `Error` when the server refuses.

Add the toaster to the app:

```ts
import { provideRuby } from '@reazndev/ruby-ui';
import { withRubyToaster } from '@reazndev/ruby-ui/feedback';

providers: [provideRuby({}, withRubyToaster())];
```

```ts
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
import { RubyDatePicker } from '@reazndev/ruby-ui/date-picker';
import { RubyDialogImports } from '@reazndev/ruby-ui/dialog';
import { RubyToaster } from '@reazndev/ruby-ui/feedback';
import { RubyFieldImports } from '@reazndev/ruby-ui/field';
import { RubyFormFieldImports } from '@reazndev/ruby-ui/form-field';
import { RubyPickOption } from '@reazndev/ruby-ui/pickers';
import { RubySelect } from '@reazndev/ruby-ui/select';
import { PeopleStore } from './people.store';

@Component({
  selector: 'app-create-person',
  imports: [
    ReactiveFormsModule,
    RubyButtonImports,
    RubyDatePicker,
    RubyDialogImports,
    RubyFieldImports,
    RubyFormFieldImports,
    RubySelect,
  ],
  template: `
    <button rubyButton variant="primary" [rubyDialogTrigger]="create" (click)="form.reset()">
      Add person
    </button>

    <ng-template #create let-close="close">
      <ruby-dialog>
        <h2 rubyDialogTitle>Add person</h2>
        <form id="create-person" class="fields" [formGroup]="form" (ngSubmit)="submit(close)">
          <ruby-form-field>
            <label rubyLabel>Email</label>
            <ruby-field><input rubyInput type="email" formControlName="email" /></ruby-field>
            <p rubyError="required">Enter an email.</p>
            <p rubyError="email">Enter a valid email address.</p>
            <p rubyError="server"></p>
          </ruby-form-field>
          <ruby-form-field>
            <label rubyLabel>Role</label>
            <ruby-select [options]="roles" formControlName="role" placeholder="Pick a role" />
            <p rubyError="required">Pick a role.</p>
          </ruby-form-field>
          <ruby-form-field>
            <label rubyLabel>Start date</label>
            <ruby-date-picker look="field" formControlName="start" />
            <p rubyError="required">Pick a start date.</p>
          </ruby-form-field>
        </form>
        <div rubyDialogActions>
          <button rubyButton variant="ghost" rubyDialogClose>Cancel</button>
          <button rubyButton variant="primary" type="submit" form="create-person" [loading]="saving()">
            Add person
          </button>
        </div>
      </ruby-dialog>
    </ng-template>
  `,
  styles: '.fields { display: flex; flex-direction: column; gap: 14px; }',
})
export class CreatePerson {
  private readonly store = inject(PeopleStore);
  private readonly toaster = inject(RubyToaster);
  protected readonly saving = signal(false);
  protected readonly roles: RubyPickOption<string>[] = [
    { value: 'engineer', label: 'Engineer' },
    { value: 'designer', label: 'Designer' },
  ];
  protected readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    role: new FormControl<string | undefined>(undefined, {
      nonNullable: true,
      validators: Validators.required,
    }),
    start: new FormControl<Date | undefined>(undefined, {
      nonNullable: true,
      validators: Validators.required,
    }),
  });

  protected async submit(close: () => void): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;
    const { email, role, start } = this.form.getRawValue();
    this.saving.set(true);
    try {
      await this.store.create({ email, role: role!, start: start! });
      close();
      this.toaster.show({ title: `${email} added`, status: 'success' });
    } catch (error) {
      this.form.controls.email.setErrors({ server: { message: (error as Error).message } });
    } finally {
      this.saving.set(false);
    }
  }
}
```

The trigger resets the form, so a dialog closed with Cancel or Escape opens empty the next time.

See the [form field](components/form-field.md), [select](components/select.md),
[date picker](components/date-picker.md), [dialog](components/dialog-and-alert-dialog.md) and
[toast](components/toast-card.md) guides for the rest.
