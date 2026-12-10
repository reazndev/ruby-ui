---
name: OTP input
group: Form controls
classes: [RuOtp]
selectors: [ru-otp]
showcase: /field-otp
summary: Separate cells for a short one-time or verification code, with paste and SMS autofill
layer: −1 (the cells); the sliding thumb is +1
related: [field, form-field, password-field, auth-form]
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
import { RuOtp } from '@reazndev/ruby-ui';
// imports: [RuOtp]
```

```html
<ru-otp [(value)]="code" (complete)="verify($event)" aria-label="Verification code" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-otp` | `[(value)]: string = ''`<br>`length: number = 6`<br>`group: number = 3`<br>`pattern: string = '[0-9]'`<br>`placeholder: string = ''`<br>`disabled: boolean = false`<br>`invalid: boolean = false`<br>`busy: boolean = false`<br>`aria-label: string = 'One-time code'`<br>`(complete): string` |
<!-- api:end -->

## Options

| Input | Default | Use |
|---|---|---|
| `length` | 6 | Number of cells |
| `group` | 3 | Characters per group, with a gap between groups. `0` for one unbroken row |
| `pattern` | `[0-9]` | A regex that one character must match. Numeric pattern gives a numeric keypad; any other gives text |
| `placeholder` | empty | Shown in the empty cells |
| `invalid` | false | Shows the cells in the danger colour and shakes them once, for a rejected code |
| `busy` | false | The code is being checked: the cells close into one bar with a sweeping light and take no input |
| `disabled` | false | Locks the cells |

## Patterns

```html
<!-- Check on complete: busy while the server checks, then invalid if it was rejected -->
<ru-otp
  [(value)]="code"
  [busy]="checking()"
  [invalid]="rejected()"
  (valueChange)="rejected.set(false)"
  (complete)="verify($event)"
  aria-label="Verification code"
/>
<p class="hint">That code did not match. Try again.</p>

<!-- Letters, four cells, no groups -->
<ru-otp [length]="4" [group]="0" pattern="[A-Za-z0-9]" placeholder="·" aria-label="Room code" />
```

## Design advice

- Use the default 6 cells in groups of 3 for a 6-digit code, so it reads as one code.
- Pair `invalid` with a message: colour alone does not say what went wrong.
- Set `busy` and `invalid` in the same change when a check fails, so the bar opens back into
  cells as they shake.
- After a rejected code, clear `value` so the user types the next attempt from the first cell.

## Accessibility and motion

- Typing, paste, backspace and caret movement come from ng-primitives input-otp.
- The hidden input has `autocomplete="one-time-code"`, so paste and SMS autofill work.
- `aria-label` defaults to "One-time code"; give a specific name when the form has more than one.
- `aria-invalid` is set while `invalid` is true.
- The raised thumb slides to the cell the next character goes in, with a spring. A filled cell
  pops in with a spring.
- While `busy`, the cells slide toward the middle until they touch and one well replaces theirs,
  with the skeleton's light sweep across it. Transforms only, so nothing around the cells moves.
  The hidden input turns `readonly`, so it keeps focus and the next try can start at once, and
  the host sets `aria-busy`. The thumb returns once the cells are back in place.

## Gotchas

- `(complete)` fires once every cell is filled, including after a paste of the whole code.
- `pattern` tests one character at a time, not the whole string.
- `invalid` only changes the colour and shakes the cells. It does not mark a form control invalid; use a form field's
  `ruError` for that.
- `group="0"` draws no gaps; any other value draws a gap before every that many cells.
