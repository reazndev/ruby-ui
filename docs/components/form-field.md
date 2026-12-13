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
// imports: [RubyFormFieldImports, RubyFieldImports]
```

```html
<ruby-form-field>
  <label rubyLabel>Email</label>
  <ruby-field><input rubyInput type="email" formControlName="email" /></ruby-field>
  <p rubyDescription>For sign-in only.</p>
  <p rubyError="required">Enter your email.</p>
  <p rubyError="email">Not an email address.</p>
</ruby-form-field>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-form-field` (RubyFormField) | – |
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

Several `rubyError` lines can sit in one field; each shows only for its own validator.

## Patterns

```html
<!-- Errors show after the user has touched the form, so submit marks every field touched -->
<form [formGroup]="group" (ngSubmit)="group.markAllAsTouched()">
  <ruby-form-field>
    <label rubyLabel>Username</label>
    <ruby-field><input rubyInput formControlName="username" /></ruby-field>
    <p rubyDescription>3 characters or more.</p>
    <p rubyError="minlength">Too short.</p>
  </ruby-form-field>
  <button rubyButton variant="primary" type="submit">Continue</button>
</form>
```

```ts
// Signal forms: bind with [formField] and declare the rules once
import { form, email, required } from '@angular/forms/signals';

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

## Design advice

- Put the label above the control. A placeholder is an example, not a label.
- Help text says what the user needs to know before typing. Errors say what to do next
  ("Enter your email.", not "Invalid input").
- Keep errors to one short line each. Don't repeat them in the help text.
- Keep a group of fields in one column with the same gap, so the labels line up.

## Accessibility and motion

- ng-primitives sets the ids, `for`, `aria-labelledby` and `aria-describedby`; nothing to add.
- Errors appear once the control is touched or dirty, so a fresh form stays quiet.
- The message area is `aria-live="polite"`, so a new error is announced.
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
