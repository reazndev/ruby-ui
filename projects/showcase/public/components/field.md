---
name: Field (text input, textarea)
group: Form controls
classes: [RubyField, RubyInput, RubyTextarea, RubyNativeSelect]
selectors: [ruby-field, input[rubyInput], textarea[rubyTextarea], select[rubyNativeSelect]]
showcase: /input
summary: The recessed text input or textarea for any free text entry, wrapped in a form field for its label and errors
layer: −1
related: [form-field, search-field, password-field, number-field, otp-input, fieldset]
---

# Field (text input, textarea)

## Example structure

```text
ruby-form-field
  label rubyLabel
  ruby-field
    ruby-icon
    input rubyInput
  p rubyDescription
ruby-form-field
  ruby-field
    ruby-icon
    label rubyLabel
    input rubyInput
```

A `ruby-field` holds a native input or textarea in a recessed well.

## Use it when / not when

- Use it for free text: names, emails, URLs, a message body (`textarea[rubyTextarea]`).
- Put it inside [form-field](form-field.md) for the label, help text and errors.
- Search: [search-field](search-field.md). Passwords: [password-field](password-field.md). Numbers:
  [number-field](number-field.md). One-time codes: [otp-input](otp-input.md).
- Free text with optional suggestions: [autocomplete](autocomplete.md).
- One value from a list: [select](select.md) or [combobox](combobox.md), not a text field.

## Quick start

```ts
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RubyFieldImports } from '@reazndev/ruby-ui/fields';
// imports: [ReactiveFormsModule, RubyFieldImports]
readonly email = new FormControl('', { nonNullable: true });
```

```html
<ruby-field>
  <input rubyInput type="email" [formControl]="email" aria-label="Email" placeholder="you@company.com" />
</ruby-field>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-field` (RubyField) | `variant: 'well' \| 'floating' = 'well'` |
| `input[rubyInput]` (RubyInput) | from primitive: id, disabled |
| `textarea[rubyTextarea]` (RubyTextarea) | from primitive: id, disabled |
| `select[rubyNativeSelect]` (RubyNativeSelect) | from primitive: id |
<!-- api:end -->

## Options

| Variant | Looks like | Use it for |
|---|---|---|
| `well` (default) | Recessed pill, label sits above it (`<label rubyLabel>` before `ruby-field`) | Forms with several fields, most places |
| `floating` | Taller pill, label inside before the control, floats up when focused or filled | A single field in a card, where the label should sit inside |

- A `textarea[rubyTextarea]` grows with its text. `rows` sets the minimum height; a CSS `max-height`
  caps it, then it scrolls.
- Leading content: `ruby-icon`. Trailing content: a button, a `ruby-kbd` hint or a unit.

## Patterns

For a native menu, use `RubyNativeSelect` inside `RubyField`. Both are in `RubyFieldImports`.

```html
<ruby-field>
  <select rubyNativeSelect aria-label="Status">
    <option value="todo">To do</option>
    <option value="done">Done</option>
  </select>
</ruby-field>
```

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyLabel } from '@reazndev/ruby-ui/fields';
import { RubyIcon, rubyMail, rubyX } from '@reazndev/ruby-ui/icons';
// imports: [RubyButtonImports, RubyLabel, RubyIcon]

readonly rubyMail = rubyMail;
readonly rubyX = rubyX;
```

```html
<!-- Leading icon, trailing clear button -->
<ruby-field>
  <ruby-icon [icon]="rubyMail" />
  <input rubyInput type="email" [formControl]="email" />
  <button rubyIconButton size="sm" round variant="ghost" [icon]="rubyX" aria-label="Clear email" (click)="email.setValue('')"></button>
</ruby-field>

<!-- Floating label -->
<ruby-field variant="floating">
  <ruby-icon [icon]="rubyMail" />
  <label rubyLabel>Email</label>
  <input rubyInput type="email" />
</ruby-field>

<!-- Multi-line -->
<ruby-field>
  <textarea rubyTextarea aria-label="Message"></textarea>
</ruby-field>
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-field><input rubyInput name="email" [(ngModel)]="email" type="email" aria-label="Email" /></ruby-field>
```

## Design advice

- Default to `well`. Use `floating` only where a single field needs its label inside.
- Use a visible label, not a placeholder alone. The placeholder shows an example value.
- Keep the field full width of its column; it is a −1 well, so it reads on ground and in cards.
- Put one icon at the start and at most one trailing control at the end. The field centres single-line text and placeholders beside them.

## Accessibility and motion

- In forced colors a system outline marks the edge of the field.
- A floating label keeps its position when it finishes returning to an empty field.
- The caret shows focus in text and number fields. With increased contrast, the field also gets an outline.
  Tabbing to a button inside the field gives that button its own outline.
- The native input or textarea provides typing, keyboard and form behaviour; nothing to add.
- A click anywhere on the pill focuses the control.
- An invalid, touched control keeps a red edge on focus and hover. Add a message that explains the error.
- The textarea grows at the move speed. The floating label moves inside the field on focus or when filled. A label too long for
  the field fades out at the end.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-field-height` | Height of a single-line field, floating too | `--h-md` (34px), floating 48px |
| `--ruby-field-padding` | Left and right padding | 12px, floating 18px, textarea 14px |
| `--ruby-field-gap` | Space between icons, text and buttons | 8px |
| `--ruby-field-radius` | CSS radius of the field and focus ring | `--r` (pill), textarea `--r-card` (20px) |
| `--ruby-field-font-size` | Size of the value, placeholder and floating label | 14px |

Set them on one element, a container or `:root`. Fields inside a combobox, multi-select or tag input
read them too. See [Restyling](../restyling.md).

## Gotchas

- In `floating`, the `<label rubyLabel>` must be inside `ruby-field`, before the control.
- In `well`, the label goes outside `ruby-field`, inside `ruby-form-field`.
- Give a bare input without a visible label an `aria-label`.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyFormFieldImports, RubyFieldImports } from '@reazndev/ruby-ui/fields';
import { RubyIcon, rubyFolder, rubyMail } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyFormFieldImports, RubyFieldImports, RubyIcon],
  templateUrl: './example.html',
})
export class Example {
  protected readonly rubyFolder = rubyFolder;
  protected readonly rubyMail = rubyMail;
}
```

```html
<ruby-form-field class="col">
  <label rubyLabel>Project name</label>
  <ruby-field>
    <ruby-icon [icon]="rubyFolder" />
    <input
      rubyInput
      value="portfolio-v3"
    />
  </ruby-field>
  <p rubyDescription>Lowercase letters, numbers and dashes.</p>
</ruby-form-field>

<ruby-form-field class="col">
  <ruby-field variant="floating">
    <ruby-icon [icon]="rubyMail" />
    <label rubyLabel>Email</label>
    <input
      rubyInput
      type="email"
      placeholder="you@company.com"
    />
  </ruby-field>
</ruby-form-field>
```
