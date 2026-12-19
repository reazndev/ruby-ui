---
name: Meter
group: Data display
classes: [RubyMeter]
selectors: [ruby-meter]
showcase: /meter
summary: A gauge for a known range, such as quota used, that turns warning and danger at set thresholds; reach for it when the value is a level, not work in progress
layer: −1 well (bar track)
related: [progress, status-dot, badge]
---

# Meter

## Example structure

```text
div
  div
    span
    span
  ruby-meter
ruby-meter
```

A gauge for a known range, such as storage used out of a quota. The fill turns warning at `warn` and
danger at `danger`.

## Use it when / not when

- A value inside a known range: storage used of 20 GB, budget spent, a score out of 100.
- Work that finishes: [progress](progress.md).
- A single metric with its change: [sliding number](sliding-number.md) inside a [card](card-and-notch-card.md).
- A state marker with no range: [status-dot](status-dot.md) or [badge](badge.md).

## Quick start

```ts
import { RubyMeter } from '@reazndev/ruby-ui/display';
// imports: [RubyMeter]
```

```html
<ruby-meter [value]="used()" [max]="20" [warn]="15" [danger]="18" aria-label="Storage" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-meter` | `value: number = 0`<br>`min: number = 0`<br>`max: number = 100`<br>`warn: number \| undefined = undefined`<br>`danger: number \| undefined = undefined`<br>`variant: 'bar' \| 'gauge' = 'bar'`<br>`showValue: boolean = true` |
<!-- api:end -->

## Options

| Variant | Looks like | Use it for |
|---|---|---|
| `bar` (default) | Well track with tick marks at `warn` and `danger` | Lists, forms, cards |
| `gauge` | Half-circle dial, value in the middle when `showValue` | One hero value on a panel |

- `warn` and `danger`: thresholds in the same units as `value`. Leave one out and no colour change
  happens for it. `danger` wins when both are passed.
- `min` (0) and `max` (100): the range. Values are clamped into it.
- `showValue` (default true): shows the percent of the range in the gauge. The bar never shows text.
- `--gauge-w` (CSS variable, 120px default): gauge width.

## Patterns

```html
<!-- Quota: the raw numbers in text, the meter for the shape -->
<div class="row"><span>Storage</span><span>{{ used() }} of 20 GB</span></div>
<ruby-meter [value]="used()" [max]="20" [warn]="15" [danger]="18" aria-label="Storage" />

<!-- Half gauge -->
<ruby-meter variant="gauge" [value]="used()" [max]="20" [warn]="15" [danger]="18" aria-label="Storage" />

<!-- No thresholds: the fill stays ruby -->
<ruby-meter [value]="fill()" aria-label="Disk" />
```

## Design advice

- Place `warn` and `danger` where the decision changes. The showcase uses 75% and 90% of the range.
- Show the raw numbers as text beside the bar; the bar shows only the level.
- Use `danger` for "act now", not as a decoration on a normal state.
- Leave thresholds off when a high value is good. Warn and danger colours read as bad.
- Use the gauge for one hero value; use bars in lists.

## Accessibility and motion

- At the minimum value the bar and gauge show only the track. The first positive fraction reveals the fill.
- ARIA comes from ng-primitives (`role="meter"` with value, min and max). Give each instance an
  `aria-label`; the showcase does.
- Colour is not the only cue: tick marks show the thresholds and the text says the value. Add a
  word when the level is at danger.
- The gauge's percent text is hidden from screen readers; the meter still exposes its value.
- Motion: the fill slides to the new value and the colour eases between the levels. The global speed
  applies.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-meter-height` | Bar thickness | 8px |
| `--ruby-meter-radius` | Bar corner radius | `--r` (pill) |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `showValue` only affects the gauge. The bar never prints the value.
- On the gauge, `showValue` prints the percent of the range, not `value`.
- `warn` and `danger` are values, not percents: with `max` of 20, `warn` of 15 means 75%.
- The default `value` is 0, so a meter with no binding shows empty.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyMeter } from '@reazndev/ruby-ui/display';

@Component({
  selector: 'app-example',
  imports: [RubyMeter],
  templateUrl: './example.html',
})
export class Example {
  protected readonly showValue = signal(true);
}
```

```html
<div class="demo quota">
  <div class="row between"
    ><span class="m">Storage</span><span class="s">12 of 20 GB</span></div
  >
  <ruby-meter
    [value]="12"
    [max]="20"
    [warn]="15"
    [danger]="18"
    aria-label="Storage"
  />
</div>

<ruby-meter
  variant="gauge"
  [value]="12"
  [max]="20"
  [warn]="15"
  [danger]="18"
  [showValue]="showValue()"
  aria-label="Storage"
/>
```
