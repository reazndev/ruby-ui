---
name: Color picker
group: Pickers
classes: [RuColorPicker]
selectors: [ru-color-picker]
showcase: /pick-color
summary: A saturation area, hue slider, swatches and hex field for picking any color; reach for it when the user chooses a color, not a named option
layer: −1 trigger or card, +1 popover
related: [select, field, button]
---

# Color picker

A color picker on the ng-primitives color: a saturation and brightness area, a hue slider, a hex field
and swatches. The value is a hex string.

## Use it when / not when

- Use it when the user picks an arbitrary color: a theme accent, a label color, a brand tint.
- A fixed set of named colors with no custom value: [select](select.md) with a color icon per option.
- A number in a range (opacity, size): [slider](slider.md).

## Quick start

```ts
import { RuColorPicker } from '@reazndev/ruby-ui';
// imports: [RuColorPicker]

tint = signal('#a50f18');
brand = ['#a50f18', '#0d9488', '#4f46e5'];
```

```html
<ru-color-picker [(value)]="tint" />
<ru-color-picker look="inline" [(value)]="tint" [swatches]="brand" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-color-picker` | `[(value)]: string = '#a50f18'`<br>`look: 'popover' \| 'inline' \| 'swatches' = 'popover'`<br>`swatches: readonly string[] = SWATCHES` |
<!-- api:end -->

## Options

| `look` | Looks like | Use it for |
|---|---|---|
| `popover` (default) | A swatch button with the hex code; opens the full picker | Forms, toolbars and rows of settings |
| `inline` | The full picker in a card | A settings page where the picker is the content |
| `swatches` | Swatches first; a plus swatch unfolds the area and hue for a custom color | Palettes where most picks are brand colors |

- `swatches` replaces the default ten swatches. Pass the brand palette as hex strings.

## Patterns

```html
<!-- Brand palette first, custom color on demand -->
<ru-color-picker look="swatches" [swatches]="brand" [(value)]="accent" />

<!-- Settings page -->
<ru-color-picker look="inline" [(value)]="accent" />
```

## Design advice

- Use `popover` in forms and toolbars; `inline` only where the picker is the whole panel.
- Pass your brand palette in `swatches`, so most users never need the area.
- The hex code on the trigger uses one width per character, so the trigger does not shift when the
  color changes.
- Do not offer both a fixed palette and a free picker in the same control. Choose one look.

## Accessibility and motion

- Area and hue slider take arrows (Shift for bigger steps) and drag. Swatches are one tab stop with
  arrow keys.
- The trigger is named "Color" plus its hex code, automatically. The hex field is "Hex color".
- The area, hue slider and swatch group have built-in names ("Saturation and brightness", "Hue",
  "Swatches"). The custom swatch button shows `aria-expanded`.
- Motion: the popover opens from the trigger; the `swatches` look unfolds the custom controls.
  Swatches push in on hover and press, like every other button.

## Gotchas

- There is no `aria-label` or `disabled` input. Name the picker with the label next to it.
- The value is always a hex string. Alpha is not emitted: the picker writes `#rrggbb`.
- An invalid hex from outside falls back to black (`#000000`) in the picker.
- Enter in the hex field commits the typed value; the field then redraws to the committed color.

