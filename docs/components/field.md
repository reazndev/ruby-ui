---
name: Field (text input, textarea)
group: Form controls
classes: [RuField, RuInput, RuTextarea]
selectors: [ru-field, input[ruInput], textarea[ruTextarea]]
showcase: /field-input
summary: The recessed text input or textarea for any free text entry, wrapped in a form field for its label and errors
layer: −1
related: [form-field, search-field, password-field, number-field, otp-input, fieldset]
---

# Field (text input, textarea)

A `ru-field` pill that holds a native input or textarea, drawn as a recessed −1 well with a focus
ring that follows the shape.

## Use it when / not when

- Use it for free text: names, emails, URLs, a message body (`textarea[ruTextarea]`).
- Put it inside [form-field](form-field.md) for the label, help text and errors.
- Search: [search-field](search-field.md). Passwords: [password-field](password-field.md). Numbers:
  [number-field](number-field.md). One-time codes: [otp-input](otp-input.md).
- One value from a list: [select](select.md) or [combobox](combobox.md), not a text field.

## Quick start

```ts
import { RuField, RuInput } from '@reazndev/ruby-ui';
// imports: [RuField, RuInput]
```

```html
<ru-field>
  <input ruInput type="email" formControlName="email" placeholder="you@company.com" />
</ru-field>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-field` (RuField) | `variant: 'well' \| 'floating' = 'well'` |
| `input[ruInput]` (RuInput) | from primitive: id, disabled |
| `textarea[ruTextarea]` (RuTextarea) | from primitive: id, disabled |
<!-- api:end -->

## Options

| Variant | Looks like | Use it for |
|---|---|---|
| `well` (default) | Recessed pill, label sits above it (`<label ruLabel>` before `ru-field`) | Forms with several fields, most places |
| `floating` | Taller pill, label inside before the control, floats up when focused or filled | A single field in a card, where the label should sit inside |

- A `textarea[ruTextarea]` grows with its text. `rows` sets the minimum height; a CSS `max-height`
  caps it, then it scrolls.
- Leading content: `ru-icon`. Trailing content: a button, a `ru-kbd` hint or a unit.

## Patterns

```html
<!-- Leading icon, trailing clear button -->
<ru-field>
  <ru-icon [icon]="ruMail" />
  <input ruInput type="email" [formControl]="email" />
  <button ruIconButton size="sm" round variant="ghost" [icon]="ruX" aria-label="Clear email" (click)="email.setValue('')"></button>
</ru-field>

<!-- Floating label -->
<ru-field variant="floating">
  <ru-icon [icon]="ruMail" />
  <label ruLabel>Email</label>
  <input ruInput type="email" />
</ru-field>

<!-- Multi-line -->
<ru-field>
  <textarea ruTextarea aria-label="Message"></textarea>
</ru-field>
```

## Design advice

- Default to `well`. Use `floating` only where a single field needs its label inside.
- Use a visible label, not a placeholder alone. The placeholder shows an example value.
- Keep the field full width of its column; it is a −1 well, so it reads on ground and in cards.
- Put one icon at the start and at most one trailing control at the end.

## Accessibility and motion

- The native input or textarea provides typing, keyboard and form behaviour; nothing to add.
- A click anywhere on the pill focuses the control.
- An invalid, touched control turns its ring red. Pair it with a message so the reason is in text.
- The focus ring follows the pill's shape. The textarea's height animates at the move speed as it
  grows. The floating label moves inside the field on focus or when filled. A label too long for
  the field fades out at the end.

## Gotchas

- In `floating`, the `<label ruLabel>` must be inside `ru-field`, before the control.
- In `well`, the label goes outside `ru-field`, inside `ru-form-field`.
- Give a bare input without a visible label an `aria-label`.
