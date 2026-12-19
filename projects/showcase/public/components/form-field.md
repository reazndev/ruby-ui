---
name: Form field
group: Form controls
classes: [RubyFormField, RubyLabel, RubyDescription, RubyError]
selectors: [ruby-form-field, [rubyLabel], [rubyDescription], [rubyError]]
showcase: /form-field
summary: The wrapper that ties a label, a control, help text and error messages together for any form control
layer: none
related: [field, search-field, password-field, number-field, otp-input, checkbox, radio-group, switch, fieldset]
---

# Form field

## Example structure

```text
form
  ruby-form-field
    label rubyLabel
    ruby-field
      ruby-icon
      input rubyInput
    p rubyDescription
    p rubyError
    p rubyError
  ruby-form-field
    label rubyLabel
    ruby-field
      ruby-icon
      input rubyInput
    p rubyDescription
    p rubyError
  button rubyButton
```

A wrapper on ng-primitives form-field that gives a control its label, help text and error
messages, with the ids and ARIA links wired for screen readers.

## Use it when / not when

- Use it around any text-like control that needs a name, a hint or validation.
- A group of checkboxes or radios: [fieldset](fieldset.md) with a legend.
- Checkbox and switch carry their own text as the label; don't wrap them in a form field.
- Standalone controls that need no message (a toolbar search) can skip it.

## Quick start

```ts
import { RubyFormFieldImports, RubyFieldImports } from '@reazndev/ruby-ui/fields';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
// imports: [ReactiveFormsModule, RubyFormFieldImports, RubyFieldImports]

readonly group = new FormGroup({
  email: new FormControl('', [Validators.required, Validators.email]),
});
```

```html
<form [formGroup]="group">
  <ruby-form-field>
    <label rubyLabel>Email</label>
    <ruby-field><input rubyInput type="email" formControlName="email" /></ruby-field>
    <p rubyDescription>For sign-in only.</p>
    <p rubyError="required">Enter your email.</p>
    <p rubyError="email">Enter a valid email address.</p>
  </ruby-form-field>
</form>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-form-field` (RubyFormField) | `orientation: 'vertical' \| 'horizontal' = 'vertical'` |
| `[rubyLabel]` (RubyLabel) | from primitive: id |
| `[rubyDescription]` (RubyDescription) | from primitive: id |
| `[rubyError]` (RubyError) | from primitive: id, rubyError |
<!-- api:end -->

## Options

| Part | Use |
|---|---|
| `<label rubyLabel>` | The name of the control. Gets `for` pointing at the control. |
| `<p rubyDescription>` | Help text. Hidden while an error shows. |
| `<p rubyError>` | A message for any error. `rubyError="required"` shows only for that validator's error. |
| `[formControl]`, `formControlName` | Reactive forms. |
| `[formField]` | Signal forms. |
| `[(ngModel)]` with `name` | Template-driven forms. |

Several `rubyError` lines can sit in one field; each shows only for its own validator.

## Patterns

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
// imports: [RubyButtonImports]
```

### Validation and error summaries

Set `orientation="horizontal"` for a settings row with the label beside the control.
The host exposes `data-invalid` and `data-disabled` for styling. Angular's required validator
sets `aria-required`. State the convention above the form and mark exceptions in the label,
for example "Website (optional)". Use `Validators.requiredTrue` for a mandatory checkbox.

To display a server error, leave `<p rubyError="server"></p>` empty inside the field.
Pass a user-facing string in `message`. The field renders plain text, and any content you
write inside the paragraph takes priority.

```ts
showEmailError(message: string) {
  const email = this.group.controls.email;
  email.setErrors({ ...email.errors, server: { message } });
  email.markAsTouched();
}
```

An error summary can link to the input's `id`. On a number field or combobox, assign
`id="quantity"` to the component and call `focus()` on its template reference from the
summary button. The component forwards the ID and focus to the editable input.

For signal forms use `null` for empty selections and dates in the model. A property typed
with `undefined` can make its field optional.

### Wrap a control

Import `RubyFormControl` and `provideValueAccessor` from `@reazndev/ruby-ui/choice`.
Extend `RubyFormControl<T>`, set `protected readonly control = this.value` for your
`value = model<T>(initial)`, and set `protected readonly empty` to the reset value.
Register `providers: [provideValueAccessor(() => MyControl)]`. Bind `isDisabled()` on the
interactive element and call `this.commit(value)` for user edits. The base reports touch on blur.

```html
<!-- Errors show after the user has touched the form, so submit marks every field touched -->
<form [formGroup]="group" (ngSubmit)="group.markAllAsTouched()">
  <ruby-form-field>
    <label rubyLabel>Email</label>
    <ruby-field><input rubyInput type="email" formControlName="email" /></ruby-field>
    <p rubyError="required">Enter your email.</p>
    <p rubyError="email">Enter a valid email address.</p>
  </ruby-form-field>
  <button rubyButton type="submit">Continue</button>
</form>
```

```ts
// Signal forms: bind with [formField] and declare the rules once
import { signal } from '@angular/core';
import { FormField, form, email, required } from '@angular/forms/signals';
// imports: [FormField, RubyFormFieldImports, RubyFieldImports]

readonly model = signal({ email: '' });

profile = form(this.model, (p) => {
  required(p.email);
  email(p.email);
});
```

```html
<ruby-form-field>
  <label rubyLabel>Work email</label>
  <ruby-field><input rubyInput [formField]="profile.email" /></ruby-field>
  <p rubyError="required">Enter your email.</p>
  <p rubyError="email">Not an email address.</p>
</ruby-form-field>
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-form-field>
  <label rubyLabel>Email</label>
  <ruby-field><input rubyInput name="email" [(ngModel)]="address" type="email" required /></ruby-field>
  <p rubyError="required">Enter your email.</p>
</ruby-form-field>
```

## Design advice

- Put the label above the control. A placeholder is an example, not a label.
- Help text says what the user needs to know before typing. Errors say what to do next
  ("Enter your email.", not "Invalid input").
- Keep errors to one short line each. Don't repeat them in the help text.
- Keep a group of fields in one column with the same gap, so the labels line up.

## Accessibility and motion

- ng-primitives sets the ids, `for`, `aria-labelledby` and `aria-describedby`; nothing to add.
- The control references each error in `aria-describedby` only while it shows. Errors appear after touch or editing.
- Errors describe their fields on focus. Submitting a form does not queue a separate live announcement for every error.
- The message area animates its height. An error drops in from the field above with a short blur,
  and the help text or error it replaces fades out in place.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-form-field-gap` | Space between label, control and message | 6px |
| `--ruby-form-field-label-font-size` | Label size | 13px |
| `--ruby-form-field-message-font-size` | Help text and error size | 12px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Errors are hidden until the control is touched or dirty. A form that is invalid on load shows no
  message until the user leaves a field or submits (use `markAllAsTouched()` on submit).
- Help text is hidden while an error shows; a field never shows both.
- Keep the label, control, help and errors inside the same `ruby-form-field`, or the links are lost.

## Custom value controls

`RubyFormControl<T>` from `@reazndev/ruby-ui/choice` is the base class for Ruby
value controls. It connects a model to Angular's ControlValueAccessor, combines
the form's disabled state with the input and reports focus leaving the control.
Use `commit()` for user changes so the form receives them. A programmatic
`writeValue()` must update the model without reporting another user change.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyFormFieldImports, RubyFieldImports } from '@reazndev/ruby-ui/fields';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyIcon, rubyAtSign, rubyUser } from '@reazndev/ruby-ui/icons';
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';

const FIELD_STYLES = `
  .col { display: grid; gap: 16px; width: 100%; max-width: 320px; }
  .states { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px 16px; width: 100%; }
  .state { display: grid; gap: 8px; align-content: start; min-width: 0; }
  .cap { font-size: 12px; color: var(--fg-3); }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
`;

@Component({
  selector: 'sc-signup-demo',
  imports: [
    RubyFormFieldImports,
    RubyFieldImports,
    RubyButtonImports,
    RubyIcon,
    ReactiveFormsModule,
  ],
  styles: [
    FIELD_STYLES,
    `
      button {
        justify-self: start;
      }
    `,
  ],
  templateUrl: './example.html',
})
export class SignupDemo {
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
  selector: 'app-example',
  imports: [SignupDemo],
  template: '<sc-signup-demo />',
})
export class Example {}
```

```html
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
```
