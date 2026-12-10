---
name: Password field
group: Form controls
classes: [RuPassword, RuPasswordInput, RuPasswordToggle, RuPasswordStrength]
selectors: [ru-field[ruPassword], input[ruPasswordInput], button[ruPasswordToggle], ru-password-strength]
showcase: /field-password
summary: A masked password input with a Show/Hide toggle and an optional strength meter that counts down to the minimum length, then rates the password
layer: −1
related: [field, form-field, otp-input, auth-form]
---

# Password field

A `ru-field` turned into an ng-primitives password field: a masked input, a Show/Hide toggle whose
eye morphs to a crossed eye, and an optional three-bar strength meter.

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
| `ru-password-strength` (RuPasswordStrength) | `value: string \| null \| undefined = ''`<br>`minLength: number = 12` |
<!-- api:end -->

## Options

| Part | What it does |
|---|---|
| `ru-field[ruPassword]` `visible` / `defaultVisible` | Shown or masked. `defaultVisible` starts shown; `[(visible)]` controls it from outside. |
| `input[ruPasswordInput]` | The masked input. Keep `type="password"` in the markup. |
| `button[ruPasswordToggle]` | The show/hide button: the eye plus a Show or Hide word. It fades in once the input has text. Its accessible label is set by ng-primitives. |
| `ru-password-strength` `value` | The text to rate. The meter does not read the input; pass it in. |
| `ru-password-strength` `minLength` | The shortest password the form accepts. Pass the same value as its `minlength` validator. |

The first bar fills one step per character up to `minLength`, while the hint counts down "At least
4 more characters." Once the minimum is met the bars turn ruby and the other two show extra
strength: a digit and a symbol fill half of them, and length up to 16 characters fills the other
half. The hint then reads "Seems fairly, pretty or very secure." It is a hint, not a policy check; enforce rules with validators.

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
  <ru-password-strength [value]="pw()" [minLength]="12" />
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

- The toggle's label and announcements come from ng-primitives. The visible Show/Hide word is
  hidden from screen readers. While the input is empty the toggle is hidden and out of the tab order.
- The bars are hidden from screen readers. The hint is a `ruDescription`, so inside a
  `ru-form-field` it describes the input and gives way to an error, like any help text. It is not
  announced while the user types.
- Visibility resets to hidden when the form submits.
- The eye morphs into the crossed eye and back, and the word cross-fades between Show and Hide. The toggle
  keeps its space while hidden, so the field never shifts when the first character lands.
- The bars fill as one level, one after another, so a paste sweeps through them like one progress
  bar. The count rolls with [sliding-number](sliding-number.md) and the rating word rolls up or down.

## Gotchas

- Keep `type="password"` in the markup. The input renders masked from the first paint, before the
  directive runs.
- The hint and the Show/Hide words are English and are not inputs; change them in the library to
  translate.
- The meter reads `value` only. It does not read the input; pass the text in yourself.
