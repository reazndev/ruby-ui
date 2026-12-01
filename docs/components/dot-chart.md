---
name: Dot chart
group: Dot matrix
classes: [RuDotChart]
selectors: [ru-dot-chart]
showcase: /dot-chart
summary: A spark column chart in dots that fills the width of its container, with hover and keyboard reading of each column; use it for a short trend in a card, not for a full chart
layer: −2 well
related: [bar-chart, line-chart, sparkline, area-chart, dot-matrix]
---

# Dot chart

A column chart drawn as dots, one column per value, that builds in on first show and reads column
by column with the pointer or the arrow keys.

## Use it when / not when

- Use it for a short trend in a card or a stat tile: one series, read at a glance. The showcase uses 24 values.
- A chart with axes, labels, several series or exact reading: [bar-chart](bar-chart.md),
  [line-chart](line-chart.md) or [area-chart](area-chart.md).
- A tiny inline trend next to a number, with no column reading: [sparkline](sparkline.md).
- A share of a whole: [donut-chart](donut-chart.md).
- A single value out of a total: [dot-progress](dot-progress.md).

## Quick start

```ts
import { RuDotChart } from '@reazndev/ruby-ui';
// imports: [RuDotChart]
```

```html
<div class="card-chart">
  <ru-dot-chart [values]="requests()" aria-label="Requests per hour" />
</div>
```

The host is `width: 100%`, so the chart takes the width of the element around it. Give that element
a width.

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-dot-chart` | `values: readonly number[] = required`<br>`rows: number = 6`<br>`max: number \| undefined = undefined`<br>`dot: number = 12`<br>`gap: number \| undefined = undefined`<br>`aria-label: string \| undefined = undefined`<br>`shape: 'round' \| 'square' = 'round'`<br>`color: number = 1`<br>`accent: number \| null = null`<br>`[(active)]: number \| null = null` |
<!-- api:end -->

## Options

| Input | Default | What it does |
|---|---|---|
| `rows` | 6 | Height of the chart in dots. More rows, more resolution; the showcase uses 3 to 10 |
| `max` | Largest value | The value of a full column. Set it to a fixed scale to compare charts |
| `dot` | 12 | The largest dot size in px. Dots shrink so every column fits the width |
| `color` | 1 (teal) | Palette index of the columns. 0 ruby, 2 orange, 3 ink |
| `accent` | `null` | One column index drawn in orange, such as today |
| `active` | `null` | The hovered or focused column index. Two-way bind it to read the hover |
| `aria-label` | Values joined | The chart's name for screen readers. Always set it |

## Patterns

```html
<!-- Highlight today, and read the hovered column outside the chart -->
<ru-dot-chart [values]="week()" [accent]="week().length - 1" [(active)]="hovered" aria-label="Sales this week" />
<span>{{ hovered() ?? '' }}</span>

<!-- A narrow tile: a fixed width and fewer rows -->
<div style="width: 220px">
  <ru-dot-chart [values]="days()" [rows]="5" [dot]="10" aria-label="Requests per hour" />
</div>

<!-- A fixed scale, so two charts compare -->
<ru-dot-chart [values]="thisYear()" [max]="40" aria-label="This year" />
```

## Design advice

- Use one series per chart. Two series in dots are hard to read; use a line or bar chart.
- Use the accent for one column that matters, not several.
- Keep the default teal for the series; use ruby (0) when the trend is an alert.
- Label the chart around it: a title, the unit and the period. The chart has no axes.
- Keep the values' order as time order, left to right.

## Accessibility and motion

- The host is `role="group"` with `aria-roledescription="chart"`, focusable with `tabindex="0"`.
  Set `aria-label` to the name ("Requests per hour"); without it the label is every value.
- The values are the description. Screen readers hear the column's position and value on focus or
  when the arrow keys move.
- Keys: Left and Down go back a column; Right and Up go forward; Home and End go to the first and
  last.
- The focus ring follows `--focus`. Focus starts on the accent column, or the last one.
- On first show the columns build in bottom up, left to right. A hover ripples out from the hovered
  column; leaving ripples from the last one. The other columns dim while one is hovered.
- Touch: the chart pans vertically and reads a column on tap.

## Gotchas

- The chart only has the width of its container. Put it in a sized element or it takes the full
  width of its parent.
- Negative values draw as zero.
- The arrow keys Up and Down also move between columns, not rows.
- Without `aria-label`, the label is the list of values; set a name.
- The `active` model is cleared when the pointer leaves, unless the chart has keyboard focus.
- `max` is not fixed by default. Each chart scales to its own largest value, so two charts with
  different data don't share a scale unless you set `max`.
