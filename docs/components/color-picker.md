---
name: Color picker
group: Pickers
classes: [RubyColorPicker]
selectors: [ruby-color-picker]
showcase: /color-picker
summary: A saturation area, hue slider, swatches and hex field for picking any color; reach for it when the user chooses a color, not a named option
layer: −1 trigger or card, +1 popover
related: [select, field, button]
---

# Color picker

A color picker on the ng-primitives color: a saturation and brightness area, a hue slider, a hex field
and swatches. The value is a hex string.

On short screens you can scroll from the spectrum to the last swatch inside the popover.

## Use it when / not when

- Use it when the user picks an arbitrary color: a theme accent, a label color, a brand tint.
- A fixed set of named colors with no custom value: [select](select.md) with a color icon per option.
- A number in a range (opacity, size): [slider](slider.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyColorPicker } from '@reazndev/ruby-ui/color-picker';
// imports: [RubyColorPicker]

tint = signal('#a50f18');
brand = ['#a50f18', '#0d9488', '#4f46e5'];
```

```html
<ruby-color-picker [(value)]="tint" />
<ruby-color-picker look="inline" [(value)]="tint" [swatches]="brand" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-color-picker` | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`[(value)]: string = '#a50f18'`<br>`look: 'popover' \| 'inline' \| 'swatches' = 'popover'`<br>`placement: NgpPlacement = 'bottom-start'`<br>`swatches: readonly string[] = SWATCHES` |
<!-- api:end -->

## Options

| `look` | Looks like | Use it for |
|---|---|---|
| `popover` (default) | A swatch button with the hex code; opens the full picker | Forms, toolbars and rows of settings |
| `inline` | The full picker in a card | A settings page where the picker is the content |
| `swatches` | Swatches first; a plus swatch unfolds the area and hue for a custom color | Palettes where most picks are brand colors |

- `swatches` replaces the default ten swatches. Pass the brand palette as hex strings.
- `readonly` shows the value and keeps it in the form, but drags, arrow keys, typing and swatch picks
  change nothing. Every part stays focusable, and the popover still opens.
- `placement` sets where the palette opens in the `popover` look: `top`, `bottom`, `left` or `right`, plus `-start` or `-end` to align it on that side (centred without). Default `bottom-start`.

## Patterns

```html
<!-- Brand palette first, custom color on demand -->
<ruby-color-picker look="swatches" [swatches]="brand" [(value)]="accent" />

<!-- Settings page -->
<ruby-color-picker look="inline" [(value)]="accent" />
```

### Validation in a form

```ts
import { type AbstractControl, FormControl, ReactiveFormsModule } from '@angular/forms';
// imports: [ReactiveFormsModule, RubyColorPicker]

readonly accent = new FormControl('#ffffff', {
  nonNullable: true,
  validators: (control: AbstractControl<string>) => (control.value === '#ffffff' ? { white: true } : null),
});
```

```html
<ruby-color-picker [formControl]="accent" />
@if (accent.invalid) {
  <p role="alert">Pick a color other than white.</p>
}
```

## Design advice

- Use `popover` in forms and toolbars; `inline` only where the picker is the whole panel.
- Pass your brand palette in `swatches`, so most users never need the area.
- The hex code lines up with the swatch. Fixed-width characters keep the trigger steady as the color changes.
- Do not offer both a fixed palette and a free picker in the same control. Choose one look.

## Accessibility and motion

- The trigger keeps its focus ring while the color panel is open.
- Area and hue slider take arrows (Shift for bigger steps) and drag. Swatches are one tab stop with
  arrow keys.
- While `readonly`, the thumbs and swatch group carry `aria-readonly` and the hex field is a native
  read-only input. Focus stays where it is.
- The trigger is named "Color" plus its hex code, automatically. The hex field is "Hex color".
- The area, hue slider and swatch group have built-in names ("Saturation and brightness", "Hue",
  "Swatches"). The custom swatch button shows `aria-expanded`.
- The hex code and color dot scale together on hover and press. The popover opens from the
  trigger. The `swatches` look unfolds the custom controls.
- Swatches push in on hover and press.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-color-picker-height` | Height of the trigger | `--h-md` (34px) |
| `--ruby-color-picker-padding` | Left and right padding of the trigger | 8px left, 14px right |
| `--ruby-color-picker-gap` | Space between the trigger's icon, value and chevron | 8px |
| `--ruby-color-picker-radius` | Corner radius of the trigger; the [G2 shape](../terms.md#g2-corners) follows it | `--r` (pill) |
| `--ruby-color-picker-font-size` | Size of the trigger's text | 14px |
| `--ruby-color-picker-width` | Panel width, including the mixer when text is enlarged | 232px |

Set them on one element, a container or `:root`. The panel opens in an overlay in the popover look,
so set `--ruby-color-picker-width` on `:root` there. See [Restyling](../restyling.md).

## Gotchas

- Import `ReactiveFormsModule` from `@angular/forms` for `[formControl]` or `formControlName`.
  The form receives a hex string. Invalid color values display as black.
- The picker converts swatches to hex before painting them. Each swatch keeps its own position, even if colors repeat.

- There is no `aria-label` input. Name the picker with the label next to it.
- The value is always a hex string. Alpha is not emitted: the picker writes `#rrggbb`.
- An invalid hex from outside falls back to black (`#000000`) in the picker.
- Enter in the hex field commits the typed value; the field then redraws to the committed color.

