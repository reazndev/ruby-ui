---
name: Password field
group: Form controls
classes: [RubyPassword, RubyPasswordInput, RubyPasswordToggle, RubyPasswordStrength]
selectors: [ruby-field[rubyPassword], input[rubyPasswordInput], button[rubyPasswordToggle], ruby-password-strength]
showcase: /password-field
summary: A masked password input with a Show/Hide toggle and an optional strength meter that counts down to the minimum length, then rates the password
layer: −1
related: [field, form-field, otp-input]
---

# Password field

A `ruby-field` turned into an ng-primitives password field: a masked input, a Show/Hide toggle whose
eye morphs to a crossed eye, and an optional three-bar strength meter.

## Use it when / not when

- Sign-in and sign-up passwords. Add the strength meter only when the user is creating a password.
- A one-time code: [otp-input](otp-input.md).
- Text that is not secret: [field](field.md).

## Quick start

```ts
import { RubyPasswordImports } from '@reazndev/ruby-ui/password';
// imports: [RubyPasswordImports]
```

```html
<ruby-field rubyPassword>
  <input rubyPasswordInput type="password" autocomplete="current-password" aria-label="Password" />
  <button rubyPasswordToggle></button>
</ruby-field>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-field[rubyPassword]` (RubyPassword) | from primitive: visible, defaultVisible<br>`(visibleChange): boolean` |
| `input[rubyPasswordInput]` (RubyPasswordInput) | from primitive: id, disabled |
| `button[rubyPasswordToggle]` (RubyPasswordToggle) | – |
| `ruby-password-strength` (RubyPasswordStrength) | `value: string \| null \| undefined = ''`<br>`minLength: number = 12`<br>`scorer: RubyPasswordScorer = passwordBars` |
<!-- api:end -->

## Options

| Part | What it does |
|---|---|
| `ruby-field[rubyPassword]` `visible` / `defaultVisible` | Shown or masked. `defaultVisible` starts shown; `[(visible)]` controls it from outside. |
| `input[rubyPasswordInput]` | The masked input. Keep `type="password"` in the markup. |
| `button[rubyPasswordToggle]` | The show/hide button: the eye plus a Show or Hide word. It fades in once the input has text. Its accessible label is set by ng-primitives. |
| `ruby-password-strength` `value` | The text to rate. The meter does not read the input; pass it in. |
| `ruby-password-strength` `minLength` | The shortest password the form accepts. Pass the same value as its `minlength` validator. |
| `ruby-password-strength` `scorer` | Your own rating, such as a dictionary check. A function `(password, minLength) => [required, extra, extra]` that returns each bar's fill from 0 to 1. Defaults to `passwordBars`. |

The first bar fills one step per character up to `minLength`, while the hint counts down "At least
4 more characters." Once the minimum is met the bars turn [ruby](../terms.md#base-and-ruby) and the other two show extra
strength: a digit and a symbol fill half of them, and length up to the larger of 16 or `minLength + 4` fills the other
half. The hint then reads "Seems fairly, pretty or very secure." It is a hint, not a policy check; enforce rules with validators.

A `scorer` changes the bars and the rating: one full extra bar reads "pretty", two read "very".
The countdown still counts characters to `minLength`.

```ts
import { passwordBars, type RubyPasswordScorer } from '@reazndev/ruby-ui/fields';

const common = new Set(['password123', 'qwertyuiop']);

// A common password never rates above the minimum.
protected readonly score: RubyPasswordScorer = (password, minLength) =>
  common.has(password.toLowerCase()) ? [1, 0, 0] : passwordBars(password, minLength);
```

## Patterns

```ts
import { signal } from '@angular/core';
import { RubyFormFieldImports } from '@reazndev/ruby-ui/form-field';
// imports: [RubyFormFieldImports]

// In the component
readonly pw = signal('');
readonly showPassword = signal(false);
```

```html
<!-- Sign-up with a live strength meter; pw is a signal updated on input -->
<ruby-form-field>
  <label rubyLabel>New password</label>
  <ruby-field rubyPassword>
    <input rubyPasswordInput type="password" autocomplete="new-password" placeholder="12 characters or more"
      [value]="pw()" (input)="pw.set($any($event.target).value)" />
    <button rubyPasswordToggle></button>
  </ruby-field>
  <ruby-password-strength [value]="pw()" [minLength]="12" />
</ruby-form-field>

<!-- Visibility controlled from outside -->
<ruby-field rubyPassword [(visible)]="showPassword">
  <input rubyPasswordInput type="password" formControlName="password" />
  <button rubyPasswordToggle></button>
</ruby-field>
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-field rubyPassword>
  <input rubyPasswordInput name="password" [(ngModel)]="password" type="password" aria-label="Password" />
  <button rubyPasswordToggle></button>
</ruby-field>
```

### Show an error

```ts
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RubyFormFieldImports } from '@reazndev/ruby-ui/form-field';
// imports: [ReactiveFormsModule, RubyFormFieldImports, RubyPasswordImports]

protected readonly password = new FormControl('', {
  nonNullable: true,
  validators: [Validators.required, Validators.minLength(12)],
});
```

```html
<ruby-form-field>
  <label rubyLabel>New password</label>
  <ruby-field rubyPassword>
    <input rubyPasswordInput type="password" autocomplete="new-password" [formControl]="password" />
    <button rubyPasswordToggle></button>
  </ruby-field>
  <p rubyError="required">Enter a password.</p>
  <p rubyError="minlength">Use at least 12 characters.</p>
</ruby-form-field>
```

## Design advice

- Show the meter under the field, not in place of an error message.
- Use `autocomplete="new-password"` for a new password and `current-password` for sign-in, so
  password managers fill correctly.
- Don't add a second reveal control; the toggle is the one.
- Show the meter only where it helps the user choose a password. At sign-in it reads as a warning.

## Accessibility and motion

- The eye uses the same spacing as a leading icon in a small [button](button.md).
- The toggle's label and announcements come from ng-primitives. The visible Show/Hide word is
  hidden from screen readers. While the input is empty the toggle is hidden and out of the tab order.
- The bars are hidden from screen readers. The hint is a `rubyDescription`, so inside a
  `ruby-form-field` it describes the input and gives way to an error, like any help text. It is not
  announced while the user types.
- Visibility resets to hidden when the form submits.
- The eye morphs into the crossed eye and back, and the word cross-fades between Show and Hide. The toggle
  keeps its space while hidden, so the field never shifts when the first character lands.
- The bars fill as one level, one after another, so a paste sweeps through them like one progress
  bar. The count rolls with [sliding-number](sliding-number.md) and the rating word rolls up or down.

## Gotchas

- Keep `type="password"` in the markup. The input renders masked from the first paint, before the
  directive runs.
- The hint and the Show/Hide words are not inputs. Translate them with `provideRubyLabels`
  (the `password…` keys, see [labels.md](../labels.md)).
- The meter reads `value` only. It does not read the input; pass the text in yourself.
