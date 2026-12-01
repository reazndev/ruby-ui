---
name: Password field
group: Form controls
classes: [RuPassword, RuPasswordInput, RuPasswordToggle, RuPasswordStrength]
selectors: [ru-field[ruPassword], input[ruPasswordInput], button[ruPasswordToggle], ru-password-strength]
showcase: /field-password
summary: A masked password input with a show/hide toggle and an optional strength meter for new passwords
layer: −1
related: [field, form-field, otp-input, auth-form]
---

# Password field

A `ru-field` turned into an ng-primitives password field: a masked input, an eye toggle that morphs
to a crossed eye, and an optional four-segment strength meter.

## Use it when / not when

- Sign-in and sign-up passwords. Add the strength meter only when the user is creating a password.
- A one-time code: [otp-input](otp-input.md).
- Text that is not secret: [field](field.md).

## Quick start

```ts
import { RuPassword, RuPasswordInput, RuPasswordToggle } from '@reazndev/ruby-ui';
// imports: [RuPassword, RuPasswordInput, RuPasswordToggle]
```

```html
<ru-form-field>
  <label ruLabel>Password</label>
  <ru-field ruPassword>
    <input ruPasswordInput type="password" autocomplete="current-password" formControlName="password" />
    <button ruPasswordToggle></button>
  </ru-field>
</ru-form-field>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-field[ruPassword]` (RuPassword) | from primitive: visible, defaultVisible<br>outputs from primitive: (visibleChange) |
| `input[ruPasswordInput]` (RuPasswordInput) | from primitive: id, disabled |
| `button[ruPasswordToggle]` (RuPasswordToggle) | – |
| `ru-password-strength` (RuPasswordStrength) | `value: string \| null \| undefined = ''` |
<!-- api:end -->

## Options

| Part | What it does |
|---|---|
| `ru-field[ruPassword]` `visible` / `defaultVisible` | Shown or masked. `defaultVisible` starts shown; `[(visible)]` controls it from outside. |
| `input[ruPasswordInput]` | The masked input. Keep `type="password"` in the markup. |
| `button[ruPasswordToggle]` | The show/hide button. Its label is set by ng-primitives. |
| `ru-password-strength` `value` | Scores the given text 0–4 and shows Weak, Fair, Good or Strong. Empty shows no words. |

The score is rough: length first (8 or more, 14 or more), then how many of lower case, upper case,
digits and symbols appear. It is a hint, not a policy check; enforce rules with validators.

## Patterns

```html
<!-- Sign-up with a live strength meter; pw is a signal updated on input -->
<ru-form-field>
  <label ruLabel>New password</label>
  <ru-field ruPassword>
    <input ruPasswordInput type="password" autocomplete="new-password" placeholder="12 characters or more"
      [value]="pw()" (input)="pw.set($any($event.target).value)" />
    <button ruPasswordToggle></button>
  </ru-field>
  <ru-password-strength [value]="pw()" />
</ru-form-field>

<!-- Visibility controlled from outside -->
<ru-field ruPassword [(visible)]="showPassword">
  <input ruPasswordInput type="password" formControlName="password" />
  <button ruPasswordToggle></button>
</ru-field>
```

## Design advice

- Show the meter under the field, not in place of an error message.
- Use `autocomplete="new-password"` for a new password and `current-password` for sign-in, so
  password managers fill correctly.
- Don't add a second reveal control; the toggle is the one.
- Show the meter only where it helps the user choose a password. At sign-in it reads as a warning.

## Accessibility and motion

- The toggle's label and announcements come from ng-primitives.
- The meter is a `meter` role with `aria-valuenow` 0–4 and the word as `aria-valuetext`.
- Visibility resets to hidden when the form submits.
- The eye morphs into the crossed eye and back. The meter segments fill from the left, one after another.

## Gotchas

- Keep `type="password"` in the markup. The input renders masked from the first paint, before the
  directive runs.
- The meter's accessible name is fixed to "Password strength", and its words are English. Neither
  is an input; change them in the library to translate.
- The meter reads `value` only. It does not read the input; pass the text in yourself.
