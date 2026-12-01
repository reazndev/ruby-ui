---
name: Dot progress
group: Dot matrix
classes: [RuDotBar, RuDotRing]
selectors: [ru-dot-bar, ru-dot-ring]
showcase: /dot-progress
summary: A bar or a ring of dots that fills to a known value, for an upload, a download or a step count; use it where the dot style is the look, and plain progress elsewhere
layer: −2 well
related: [progress, meter, dot-loader, dot-chart, dot-matrix]
---

# Dot progress

A linear bar or a ring made of dots that fills as the value rises, and grows each change from the
old edge.

## Use it when / not when

- Use it for a known amount of work in a dot-styled view: an upload, a download, steps done of a
  total.
- A progress bar in the standard style, or a value that is a measurement (a battery, a quota):
  [progress](progress.md) or [meter](meter.md).
- The end is unknown: [dot-loader](dot-loader.md), or [spinner](spinner.md) for an inline control.
- Values over time: [dot-chart](dot-chart.md).

## Quick start

```ts
import { RuDotBar, RuDotRing } from '@reazndev/ruby-ui';
// imports: [RuDotBar, RuDotRing]
```

```html
<ru-dot-bar label="Upload" [value]="uploaded()" />
<ru-dot-ring label="Upload" [value]="uploaded()" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-dot-bar` (RuDotBar) | `cols: number = 24`<br>`rows: number = 2`<br>`dot: number = 6`<br>`shape: 'round' \| 'square' = 'round'`<br>`color: number = 0`<br>from primitive: value, min, max |
| `ru-dot-ring` (RuDotRing) | `size: number = 15`<br>`dot: number = 6`<br>`shape: 'round' \| 'square' = 'round'`<br>`color: number = 0`<br>`text: string \| undefined = undefined`<br>from primitive: value, min, max |
<!-- api:end -->

## Options

| Component | Look | Use it for |
|---|---|---|
| `ru-dot-bar` (default) | A row of dots, 24 × 2 by default; the edge dot is part lit | Upload and download bars, step counts in a card or row |
| `ru-dot-ring` | A ring of dots filling clockwise from 12 o'clock, the percentage in 3×5 digits inside | A compact indicator in a card or a tile |

- `cols` and `rows` set the bar's grid. A 1-row bar is a thin line; a 3-row bar with bigger `dot`
  is a chunky one.
- `size` sets the ring's grid in dots (15 by default). The ring is the largest circle that fits it.
- `text` on the ring replaces the percentage. Pass `""` for no text.
- `value`, `min` and `max` are the progress inputs from ng-primitives: `min` 0 and `max` 100 by
  default.

## Patterns

```html
<!-- Upload row: label, bar and the value in one line -->
<div class="row">
  <span>Uploading report.pdf</span>
  <ru-dot-bar label="Upload" [value]="percent()" [cols]="28" />
</div>

<!-- Ring with the value inside, in a card -->
<ru-dot-ring label="Storage used" [value]="used()" [size]="11" [dot]="4" />

<!-- Ring with no text, in a small tile -->
<ru-dot-ring label="Done" [value]="done()" [size]="9" [dot]="3" text="" />
```

## Design advice

- Use one kind per view: the bar for a row, the ring for a compact tile. Don't mix them in one list.
- Keep the label on the bar when it is the only thing saying what is happening.
- Color 0 (ruby) is the default. Give a second bar in the same view teal (1) or ink (3), so the two
  do not compete.
- Don't put a dot ring and a percentage text next to each other: the ring already shows the value.
  Use `text=""` in that case.

## Accessibility and motion

- Both host a `role="progressbar"` from ng-primitives, with `aria-valuenow`, min and max, so screen
  readers read the value. Set `label` to name the work ("Upload"); it becomes `aria-label`.
- The value is the 0 to 100 scale of `min` and `max`, not a fraction.
- Changes grow from the old edge with a short stagger; the bar's stagger and the ring's are fixed
  and not inputs.
- At Instant the fill snaps. Off screen, the matrix stops drawing.

## Gotchas

- `value` set to `null` is indeterminate. The bar then draws an empty row and does not animate.
  Use [dot-loader](dot-loader.md) for an unknown end.
- The text inside the ring is a percentage of `min` to `max`, not the raw `value`.
- The ring's digits need room inside it. The showcase uses `text=""` at `size` 9.
- The bar's `cols` sets its width; the host has no CSS width to set. Change `cols` and `dot` to resize.
