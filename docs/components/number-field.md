---
name: Number field
group: Form controls
classes: [RubyNumberField]
selectors: [ruby-number-field]
showcase: /number-field
summary: A numeric input with step buttons and keyboard stepping, for bounded quantities, counts and prices
layer: −1
related: [field, form-field, slider, sliding-number]
---

# Number field

A numeric input on ng-primitives number-field: step buttons on the ends, arrow keys to step, and
digits that roll to each new value when the user is not typing.

## Use it when / not when

- A count, quantity, seats, days or a price, where the exact number matters.
- An approximate choice on a range, where dragging reads better: [slider](slider.md).
- Free text, even if it holds digits: [field](field.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyFormFieldImports } from '@reazndev/ruby-ui/form-field';
import { RubyNumberField } from '@reazndev/ruby-ui/number-field';
// imports: [RubyFormFieldImports, RubyNumberField]
protected readonly qty = signal<number | null>(1);
```

```html
<ruby-form-field>
  <label rubyLabel>Quantity</label>
  <ruby-number-field [(value)]="qty" [min]="0" [max]="99" />
</ruby-form-field>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-number-field` | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`id = uniqueId('ruby-number-field')`<br>`[(value)]: number \| null = null`<br>`min: number = -Infinity`<br>`max: number = Infinity`<br>`step: number = 1`<br>`largeStep: number = 10`<br>`format: Intl.NumberFormatOptions = –`<br>`buttons: 'split' \| 'start' \| 'end' = 'split'`<br>`placeholder: string = ''`<br>`aria-label: string \| null = null`<br>`decreaseLabel: string = 'Decrease'`<br>`increaseLabel: string = 'Increase'` |
<!-- api:end -->

## Options

| `buttons` | Looks like | Use it for |
|---|---|---|
| `split` (default) | − at the start, + at the end, each its own raised button, value centred | A standalone quantity |
| `start` | − and + [fused](../terms.md#fused-shapes) together at the start, one raised pill | A count with a leading icon |
| `end` | − and + fused together at the end | A value with a unit, such as a percentage |

- `min`, `max`, `step` (1), `largeStep` (10): bounds and step sizes. Shift and Page keys step by
  `largeStep`; Home and End jump to the bounds.
- `format`: `Intl.NumberFormatOptions` for the display, e.g. `{ style: 'currency', currency: 'EUR' }`.
  Defaults to the plain number with no grouping.
- Project a `ruby-icon` to lead the value and any other content (a unit) to follow it.
- `readonly`: the value stays selectable and copyable, and keys, the wheel and the step buttons
  leave it unchanged. `disabled` locks the field and dims it; a form that disables the control
  disables it too.
- `(touch)` emits once focus leaves the field, not when it moves to a step button. Reactive and
  signal forms mark the control touched then, and an invalid value turns the edge red.
- `placeholder`, `aria-label`, `decreaseLabel` and `increaseLabel` for the text. The step labels
  default to the app's labels (see [labels.md](../labels.md)).

Set an app-wide default with `provideRuby({ defaults: { numberField: { largeStep: 5 } } })`, or with `provideRubyDefaults` for one part of the app. An input on the element wins. See [component defaults](../configuration.md#component-defaults).

## Patterns

```ts
import { RubyIcon, rubyUsers } from '@reazndev/ruby-ui/icons';
// imports: [RubyIcon]

// In the component
readonly rubyUsers = rubyUsers;
readonly seats = signal<number | null>(12);
```

```html
<!-- Currency with half steps -->
<ruby-number-field [value]="12.5" [step]="0.5" [min]="0" [format]="{ style: 'currency', currency: 'EUR' }" aria-label="Price" />

<!-- Fused at the start with an icon; fused at the end with a unit -->
<ruby-number-field buttons="start" [(value)]="seats" [min]="1" [max]="250">
  <ruby-icon [icon]="rubyUsers" />
</ruby-number-field>
<ruby-number-field buttons="end" [(value)]="opacity" [min]="0" [max]="100">
  <span class="unit">%</span>
</ruby-number-field>

<!-- The field clamps the value to 30 on commit. -->
<ruby-number-field [formControl]="days" [max]="30" aria-label="Days" />
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-number-field name="days" [(ngModel)]="days" aria-label="Days" />
```

### Show an error

```ts
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
// imports: [ReactiveFormsModule, RubyFormFieldImports, RubyNumberField]

protected readonly seats = new FormControl<number | null>(null, Validators.required);
```

```html
<ruby-form-field>
  <label rubyLabel>Seats</label>
  <ruby-number-field [formControl]="seats" />
  <p rubyError="required">Enter the number of seats.</p>
</ruby-form-field>
```

## Design advice

- Use `split` for a standalone quantity, `end` when a unit follows the number, `start` for a count
  with an icon.
- Set `min` and `max` to bound the stepping, and `step` to the precision the value needs (0.5 for
  halves).
- Label the unit next to the value, not in the label, so the number stays the thing being read.
- Keep one placement per form; mixing split and fused fields in a column looks uneven.

## Accessibility and motion

- Focus anywhere inside the field highlights the whole control. An invalid value keeps its error border on hover.
- Arrow keys step; Shift and Page keys take large steps; Home and End go to the bounds
  (ng-primitives).
- Pass `aria-label` when there is no `rubyLabel`.
- When the user is not typing, the digits roll to each new value (sliding number). At [Instant](../terms.md#speed-and-instant) they change at once.
- The field centres both the typed number and the rolling digits between the controls. While the
  input has focus the field shows the plain number, so the caret matches the digits. Formatting
  returns when focus leaves.
- A held step button or arrow key repeats fast. The digits then change at once instead of rolling,
  so they never trail the value.
- With `buttons="start"` or `"end"`, pressing a step button sinks the shared pill; the buttons
  themselves do not move.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-number-field-height` | Height; the step buttons follow it | `--h-md` (34px) |
| `--ruby-number-field-padding` | Space beside the value when both buttons sit at one end | 12px |
| `--ruby-number-field-gap` | Space between the value and the buttons | 8px |
| `--ruby-number-field-radius` | Corner radius of the [well](../terms.md#well); the [G2](../terms.md#g2-corners) shape follows it | `--r` (pill) |
| `--ruby-number-field-font-size` | Value size | 14px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- The field clamps typed values to `min` and `max` before the form receives them. A validator
  with those same bounds cannot report a range error. For a message instead of clamping,
  leave the field bounds unset and put `Validators.min` or `Validators.max` on the form control.
- Typing and pasting use the decimal and grouping separators of Angular's `LOCALE_ID`.
  With a fractional step, `1,234` means 1.234 in German and 1234 in US English.
  The field shows a decimal point while you edit.
- `id` belongs to the inner input. Call `focus()` on the component to focus it from an error summary.

- The value commits on blur, Enter or a step. A step starts from the number you just typed, even before you leave the field.
- The default `format` has no grouping, so 1234 shows as "1234". Set `format` for thousands.
- `format` applies while the input has no focus. A focused input shows the plain number, unless the
  field is read-only.
- The step button labels come from `provideRubyLabels` (`decrease`, `increase`); English by default.
