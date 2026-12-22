---
name: OTP input
group: Form controls
classes: [RubyOtp]
selectors: [ruby-otp]
showcase: /otp-input
summary: Separate cells for a short one-time or verification code, with paste and SMS autofill
layer: −1 (the cells); the sliding thumb is +1
related: [field, form-field, password-field]
---

# OTP input

A one-time code input on ng-primitives input-otp: one hidden native input does the typing and
pasting, and separate recessed cells show each character.

## Use it when / not when

- A code from email, SMS or an authenticator app, or another short fixed-length code (room codes).
- A password or a long token: [password-field](password-field.md) or [field](field.md).
- A code of unknown length: a plain [field](field.md) with `inputmode` set.

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyOtp } from '@reazndev/ruby-ui/otp';
// imports: [RubyOtp]
protected readonly code = signal('');
protected readonly sent = signal('');
```

```html
<ruby-otp [(value)]="code" (complete)="sent.set($event)" aria-label="Verification code" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-otp` | `[(value)]: string = ''`<br>`length: number = 6`<br>`group: number \| undefined = undefined`<br>`pattern: string = '[0-9]'`<br>`inputMode: NgpInputOtpInputMode = –`<br>`placeholder: string = ''`<br>`disabled: boolean = false`<br>`invalid: boolean = false`<br>`busy: boolean = false`<br>`readonly: boolean = false`<br>`aria-label: string = 'One-time code'`<br>`(complete): string` |
<!-- api:end -->

## Options

| Input | Default | Use |
|---|---|---|
| `length` | 6 | Number of cells |
| `group` | auto | Characters per group, with a separator between groups. `0` for one unbroken row. Left out, the code splits in half when each half has at least three cells (6 → 3 + 3, 8 → 4 + 4) and stays one row otherwise (4, 5) |
| `pattern` | `[0-9]` | A regex that one character must match. Numeric pattern gives a numeric keypad; any other gives text |
| `placeholder` | empty | Shown in the empty cells |
| `invalid` | false | Shows the cells in the danger colour for a rejected code |
| `busy` | false | The code is being checked: the cells close into one bar with a sweeping light and take no input |
| `disabled` | false | Locks the cells |
| `readonly` | false | Shows the code and keeps it in the form, but typing and pasting do nothing. The input stays focusable, so the code can be selected and copied |

## Patterns

```html
<!-- Check on complete: busy while the server checks, then invalid if it was rejected -->
<ruby-otp
  [(value)]="code"
  [busy]="checking()"
  [invalid]="rejected()"
  (valueChange)="rejected.set(false)"
  (complete)="verify($event)"
  aria-label="Verification code"
/>
@if (rejected()) {
  <p role="alert">That code did not match. Try again.</p>
}

<!-- Letters, four cells, no groups -->
<ruby-otp [length]="4" pattern="[A-Za-z0-9]" placeholder="·" aria-label="Room code" />
```

### In a form

`ruby-otp` works with `[formControl]`, `formControlName` and `ngModel`. It does not turn red on its
own, so bind `invalid`. A form field shows the message once focus has left the code.

```ts
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RubyFormFieldImports } from '@reazndev/ruby-ui/form-field';
// imports: [ReactiveFormsModule, RubyFormFieldImports, RubyOtp]

protected readonly otp = new FormControl('', {
  nonNullable: true,
  validators: [Validators.required, Validators.minLength(6)],
});
```

```html
<ruby-form-field>
  <ruby-otp [formControl]="otp" [invalid]="otp.touched && otp.invalid" aria-label="Verification code" />
  <p rubyError="required">Enter the code.</p>
  <p rubyError="minlength">Enter all six digits.</p>
</ruby-form-field>
```

## Design advice

- Each cell centres one digit. Leave `group` out for the usual split: six digits read as 3 + 3, four digits as one row.
- Pair `invalid` with a message: colour alone does not say what went wrong.
- Set `busy` and `invalid` in the same change when a check fails, so the bar opens back into
  cells in the danger colour.
- After a rejected code, clear `value` so the user types the next attempt from the first cell.

## Accessibility and motion

- Typing, paste, backspace and caret movement come from ng-primitives input-otp.
- The hidden input has `autocomplete="one-time-code"`, so paste and SMS autofill work.
- `aria-label` defaults to "One-time code"; give a specific name when the form has more than one.
- `aria-invalid` is set while `invalid` is true.
- `readonly` sets the native `readonly` attribute, so screen readers announce it, and the host
  gets `data-readonly`. The input keeps focus and the thumb's focus ring; a form can still write
  the value.
- The quiet thumb slides to the next cell and returns to the first when you clear the code. A filled cell grows to full size.
- While `busy`, the cells slide toward the middle until they touch and one [well](../terms.md#well) replaces theirs,
  with the skeleton's light sweep across it. Transforms only, so nothing around the cells moves.
  The hidden input turns `readonly`, so it keeps focus and the next try can start at once, and
  the host sets `aria-busy`. The thumb returns once the cells are back in place.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-otp-input-width` | Preferred width of each cell | 42px |
| `--ruby-otp-input-height` | Height of each cell | 48px |
| `--ruby-otp-input-radius` | Corner radius of each cell; the thumb stays concentric | 12px |
| `--ruby-otp-input-gap` | Space between cells | 8px |
| `--ruby-otp-input-font-size` | Character size | 20px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `busy` blocks edits and paste during verification. Pressing the separator focuses the code.
- Set `inputMode` for the mobile keyboard. The default digit pattern and `\d` request the numeric keyboard.
  The pattern applies to each character. The native input checks the whole code.

- `(complete)` fires once every cell is filled, including after a paste of the whole code.
- `pattern` tests one character at a time, not the whole string.
- `invalid` only changes the colour. It does not mark a form control invalid; use a form field's
  `rubyError` for that.
- `group="0"` draws no separators; any other value draws one before every that many cells, for example `group="2"` for a 2 + 2 code.
