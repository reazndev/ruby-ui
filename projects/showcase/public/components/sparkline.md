---
name: Sparkline
group: Data display
classes: [RubySparkline]
selectors: [ruby-sparkline]
showcase: /sparkline
summary: A tiny smooth trend line with a soft fill and an end dot; reach for it next to a number to show its direction over time
layer: none
related: [line-chart, bar-chart, area-chart]
---

# Sparkline

## Example structure

```text
div
  div
    span
    span
    ruby-sparkline
```

A small inline trend line with a soft fill that fades out and a dot on the latest value. It draws
itself in and takes its size and color from CSS.

## Use it when / not when

- Use it beside a number that has a trend: tokens per day, latency, sessions.
- Use [Line chart](line-chart.md) for axes, or its `mini` mode for named series. Sparkline takes one array and uses the text color for the line and end dot.
- Parts of a whole: [donut-chart](donut-chart.md) or [bar-chart](bar-chart.md).
- A single number with no history: [sliding number](sliding-number.md) inside a [card](card-and-notch-card.md).

## Quick start

```ts
import { RubySparkline } from '@reazndev/ruby-ui/data';
// imports: [RubySparkline]
```

```html
<ruby-sparkline [values]="daily" aria-label="Tokens per day, up 12%" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-sparkline` | `values: ReadonlyArray<number \| null> = required`<br>`tone: 'accent' \| 'neutral' = 'accent'` |
<!-- api:end -->

## Options

Use `tone="neutral"` when a rise or fall has no positive or negative meaning. Missing samples break the line.

There are no variants. Size and color are set in CSS on the host:

| Setting | Default | How |
|---|---|---|
| Size | 96 × 28px | `width` and `height` on `ruby-sparkline` |
| Color | The accent text color | `color` on `ruby-sparkline`; a dimmer color for a bad trend |

The line is `currentColor`; the fill fades from the same color to transparent.

## Patterns

```html
<!-- A stat row: label, value and the trend -->
<div class="stat">
  <span class="label">Tokens</span>
  <span class="value">1.4M</span>
  <ruby-sparkline [values]="tokens" aria-label="Tokens trend, up 12%" />
</div>

<!-- A small trend next to text -->
<ruby-sparkline class="small" [values]="latency" aria-label="Latency, small" />

<!-- A worse direction dimmed -->
<ruby-sparkline [class.down]="latencyDown" [values]="latency" aria-label="Latency trend, down" />
```

```css
ruby-sparkline.small { width: 64px; height: 18px; }
ruby-sparkline.down { color: var(--fg-3); }
```

## Design advice

- Do pair it with its number. A sparkline has no axes or labels, so the value must say what it is.
- Do keep one series per sparkline and the same size for every one in a row.
- Don't put a border or a well around it. The soft fill is its whole frame.
- Don't read exact values from it. Each line scales to its own range, so a small change can fill
  the height.
- Don't use it for a bad-trend color alone. Dim it and say "down" in the label as well.

## Accessibility and motion

- The host has `role="img"`; the SVG inside is hidden from screen readers. Pass an `aria-label` that
  states the trend and its direction, because the image has no name without one.
- Motion: the line draws in from left to right on first render. When `values` changes, the line
  eases into its new shape and the end dot moves with it. Safari, and a change in the number of
  values, show the new shape at once. The draw takes twice the morph duration and scales with the
  global speed. At Instant the chart shows finished at once.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-sparkline-width` | Width | 96px |
| `--ruby-sparkline-height` | Height | 28px |
| `--ruby-sparkline-color` | Line, area and end dot color | `--accent-fg` |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `values` is required. A single value draws only the end dot; an empty array draws nothing.
- Changing the numbers morphs the line; it never draws in again. Keep the same number of values
  between updates (a rolling window) so the shape can morph.
- The fill and dot use the same color as the line; there is no separate fill color input.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubySparkline } from '@reazndev/ruby-ui/data';

const SERIES = [
  [12, 14, 13, 17, 16, 21, 19, 24, 23, 27, 26, 31],
  [40, 38, 41, 36, 33, 35, 30, 28, 29, 25, 24, 22],
  [8, 9, 14, 12, 18, 16, 15, 22, 20, 26, 24, 25],
];

@Component({
  selector: 'app-example',
  imports: [RubySparkline],
  templateUrl: './example.html',
})
export class Example {
  protected readonly stats = [
    { label: 'Tokens', value: '1.4M', values: SERIES[0], down: false },
    { label: 'Latency', value: '220ms', values: SERIES[1], down: true },
    { label: 'Sessions', value: '106', values: SERIES[2], down: false },
  ];
}
```

```html
<div class="stats">
  @for (s of stats; track s.label) {
    <div class="stat">
      <span class="label">{{ s.label }}</span>
      <span class="value">{{ s.value }}</span>
      <ruby-sparkline
        [values]="s.values"
        [class.down]="s.down"
        [attr.aria-label]="s.label + ' trend'"
      />
    </div>
  }
</div>
```
