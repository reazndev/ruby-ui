---
name: Slider
group: Form controls
classes: [RubySlider, RubyRangeSlider]
selectors: [ruby-slider, ruby-range-slider]
showcase: /slider
summary: Pick a number or a range by dragging along a bar, with the value shown on the bar itself
layer: −1 (well), +1 (ruby fill)
related: [number-field, rating, compare-slider]
---

# Slider

A tall [−1](../terms.md#layers) [well](../terms.md#well) with a ruby fill and a grip; `ruby-slider` picks one number, `ruby-range-slider` picks
a low and a high.

With `dir="rtl"`, the scale starts at the right. The fill, grips and value tips follow the thumbs.

A disabled slider exposes its disabled state on each thumb, including both ends of a range.

## Use it when / not when

- Use it for a value along a known range where roughly is good enough: volume, brightness, an
  amount, a price span (range).
- The user must type an exact number: [number-field](number-field.md).
- A few discrete scores or steps: [rating](rating.md), or [segmented-control](segmented-control.md)
  for a few named options.
- Comparing two images by dragging a handle: [compare-slider](compare-slider.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubySliderImports } from '@reazndev/ruby-ui/slider';
// imports: [RubySliderImports]
protected readonly volume = signal(40);
protected readonly price = signal<[number, number]>([20, 70]);
```

```html
<ruby-slider [(value)]="volume" label="Volume" />
<ruby-range-slider [(value)]="price" min="0" max="500" step="10" label="Price" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-slider` (RubySlider) | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`(valueCommit): T`<br>`min: number = 0`<br>`max: number = 100`<br>`step: number = 1`<br>`label: string = –`<br>`valueText: (value: number) => string = –`<br>`[(value)]: number = 0` |
| `ruby-range-slider` (RubyRangeSlider) | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`(valueCommit): T`<br>`min: number = 0`<br>`max: number = 100`<br>`step: number = 1`<br>`label: string = –`<br>`valueText: (value: number) => string = –`<br>`[(value)]: [number, number] = [0, 100]` |
<!-- api:end -->

## Options

| Component | Value | Look |
|---|---|---|
| `ruby-slider` (default) | `number` | One bar. The fill ends in a grip. The number sits inside the bar, or beside the fill when the fill is too short to hold it. |
| `ruby-range-slider` | `[number, number]` | Two grips on one bar. Each grip shows its value in a tip while hovered, focused or dragged. When the grips are close, one tip shows both values. |

- `min`, `max`, `step`: the range and what a drag or key moves by.
- `valueText`: a function that gives screen readers the words for a value, such as "60 percent".
  Without it they hear the number.
- `disabled` locks the bar and dims it.
- `readonly` shows the value, and drags and keys leave it unchanged. The thumb stays focusable and
  announces read-only. It applies to both sliders.

## Patterns

```html
<!-- Spoken as words, not a bare number -->
<ruby-slider [(value)]="amount" [valueText]="percentText" label="Amount" />

<!-- Reactive form -->
<ruby-slider formControlName="level" min="0" max="10" label="Level" />
<ruby-range-slider formControlName="price" min="0" max="500" step="10" label="Price" />

<!-- Locked, for a value the user can see but not change -->
<ruby-slider [value]="40" disabled label="Locked" />
```

```ts
protected readonly percentText = (v: number) => `${v} percent`;
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-slider name="volume" [(ngModel)]="volume" label="Volume" />
<ruby-range-slider name="price" [(ngModel)]="price" label="Price" />
```

### Error state

Put the control in a [form field](form-field.md) to show a message once it has been touched or
changed. On submit, call `markAllAsTouched()` so untouched controls show theirs too.

```ts
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RubyFormFieldImports } from '@reazndev/ruby-ui/form-field';
import { RubySliderImports } from '@reazndev/ruby-ui/slider';
// imports: [ReactiveFormsModule, RubyFormFieldImports, RubySliderImports]

protected readonly seats = new FormControl(5, { nonNullable: true, validators: Validators.max(20) });
```

```html
<ruby-form-field>
  <ruby-slider [formControl]="seats" label="Seats" max="50" />
  <p rubyError="max">Your plan allows up to 20 seats.</p>
</ruby-form-field>
```

## Design advice

- Use `ruby-slider` for one value and `ruby-range-slider` for a span such as price or date range
  limits. Don't use two single sliders for a range.
- Pick a `step` that matches what the user cares about. A step of 1 on 0 to 1000 is fiddly to drag.
- Give it a real `min` and `max`. The bar is a fraction of that span, so an unbounded value does
  not belong here.
- If exact entry matters too, pair it with a [number-field](number-field.md) bound to the same
  value.
- Don't stack several sliders in one row unless each has its own label.

## Accessibility and motion

- Dragging, track presses, arrow keys and ARIA come from ng-primitives' slider.
- `label` becomes the accessible name. Range grips add "minimum" or "maximum" to it.
- `valueText` sets what screen readers announce for the current value.
- Pressing the bar anywhere starts a drag on the grip, so the pointer can keep going.
- Motion: a pressed grip grows taller. The value rolls digit by digit after a single press or key.
  While dragging, or holding a key, the number jumps, so it never trails the pointer.
- All timings follow the [global speed](../terms.md#speed-and-instant). At Instant, the number jumps.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-slider-height` | Height of the bar | 30px |
| `--ruby-slider-padding` | Space between the bar edge and the fill | 3px |
| `--ruby-slider-radius` | Corner radius of the bar and the fill | `--r` (pill) |
| `--ruby-slider-font-size` | Size of the value inside the bar | 13px |

Set them on one element, a container or `:root`. They apply to the range slider too. See
[Restyling](../restyling.md).

## Gotchas

- Listen to `(valueCommit)` to save once after a drag or a key release. `(valueChange)` still reports each step. Translate `sliderMinimum` and `sliderMaximum` through `provideRubyLabels` for the two range thumbs.

- Pass `label`. Without it the grips have no accessible name.
- `ruby-range-slider` defaults its value to `[0, 100]` whatever `min` and `max` are. Set `value`
  explicitly, inside your `min` and `max`.
- `value` for a range is a tuple: `[low, high]`, not an array of grips.
