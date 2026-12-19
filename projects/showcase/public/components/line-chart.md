---
name: Line chart
group: Charts
classes: [RubyLineChart]
selectors: [ruby-line-chart]
showcase: /line-chart
summary: A line chart for values over time or across ordered categories, with a faint fill under the first series; use it for trends, and mini for a sparkline in a stat
layer: none
related: [area-chart, bar-chart, donut-chart, sparkline, chart-frame, auto-skeleton]
---

# Line chart

## Example structure

```text
ruby-card
  span
  ruby-line-chart
```

A chart of smooth 2 px lines, each ending in a dot, over an x/y plot. Hover or arrow keys move a
crosshair that snaps to the nearest point, and the legend toggles series.

## Use it when / not when

- Trends over time (days, weeks) or ordered categories: requests, latency, revenue.
- Several series that should be compared as lines: a few at a time.
- Volume that overlaps across series, where the wash matters more: [area-chart](area-chart.md).
- Counts per category: [bar-chart](bar-chart.md).
- Parts of one whole: [donut-chart](donut-chart.md).
- Use `mini` to keep named series and chart colors in a small space. For one array in a table cell, use [Sparkline](sparkline.md).

## Quick start

```ts
import { RubyLineChart } from '@reazndev/ruby-ui/charts';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
// imports: [RubyCardImports, RubyLineChart]

labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
requests = [120, 180, 150, 210, 190];
```

```html
<ruby-card>
  <span>Requests</span>
  <ruby-line-chart [labels]="labels" [series]="[{ name: 'Requests', values: requests }]" aria-label="Requests per day" />
</ruby-card>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-line-chart` | `aria-label: string \| undefined = undefined`<br>`state: 'ready' \| 'loading' \| 'empty' \| 'error' = 'ready'`<br>`mini: boolean = false`<br>`format: Intl.NumberFormatOptions = –`<br>`legend: 'auto' \| 'none' = 'auto'`<br>`[(active)]: number \| null = null`<br>`labels: readonly RubyChartLabel[] = required`<br>`series: readonly RubyChartSeries[] = required`<br>`tickFormat: (value: number) => string = –`<br>`tipFormat: (value: number) => string = –` |
<!-- api:end -->

## Options

Each series needs a unique `name` because the legend tracks visibility by name. Use `legend="none"` to hide it. Supply `tickFormat` and `tipFormat` functions to format axis and tooltip numbers separately. For a custom tooltip, import `RubyChartTip` from `@reazndev/ruby-ui/charts` and project `<ng-template rubyChartTip let-tip>{{ tip.title }}</ng-template>`. The context includes `tip.rows`. See [legend and tooltip templates](chart-frame.md#customize-legend-labels-and-tooltip-content) for both examples.

- `labels` (required): `string | number | Date` values. Dates make a time axis, spaced by time and
  morphing when the range changes. Strings and numbers are evenly spaced categories.
- `series` (required): `{ name, values, slot? }` objects. Colors follow the position unless you set
  `slot` (1–8). Set `slot` when series can be hidden, so each keeps its color.
- `mini`: sparkline size, 120 × 32 px by default. No axes, legend or grid.
- `format` sets `Intl.NumberFormatOptions` for the axis, tooltip and table. For example,
  `{ notation: 'compact', maximumFractionDigits: 1 }` shows 4700 as 4.7K in English.
  Without it the axis chooses its own precision. A `tickFormat` or `tipFormat` callback takes priority on that surface.
- `state`: `ready`, `loading`, `empty` or `error` (see [chart-frame](chart-frame.md)).
- `active` (two-way): index of the point under the pointer or focus.
- `aria-label`: the name of the chart.

Only the first visible series gets the faint fill. Lines stay bare so they don't muddy each other.

## Patterns

```html
<!-- Dates make a time axis; a new range morphs it -->
<ruby-line-chart [labels]="dates()" [series]="series()" aria-label="Requests per day" />

<!-- Compact numbers on the axis and in the tooltip -->
<ruby-line-chart [labels]="labels" [series]="series" [format]="{ notation: 'compact' }" aria-label="Tokens per day" />

<!-- Sparkline inside a stat -->
<ruby-line-chart mini [labels]="labels" [series]="[{ name: 'Latency', values: latency }]" aria-label="Latency trend" />
```

## Design advice

- The card carries the title. The chart has none, and a legend appears only with two or more series.
- One chart per question. Two or three series read best; more lines turn into noise.
- Use `mini` only where there is no room for axes. A full chart needs its 240 px default.
- The value axis always starts at zero for full charts. Use bars when a truncated axis would mislead.
- Use the legend for hiding series, not as a substitute for picking fewer series.

## Accessibility and motion

- The plot is focusable while interactive. Arrow keys move the crosshair; Home and End jump to the
  ends; Escape clears it.
- Screen readers get a summary sentence and a data table with every value.
- Lines reveal from left to right on first view, a little faster than a full morph. Data changes and legend toggles morph the points with
  ease-out. At Instant the chart appears at once.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-line-chart-height` | Plot height, also in `mini`; wins over `--chart-h` | `--chart-h`, else 240px (32px in `mini`) |
| `--ruby-line-chart-gap` | Space between the legend and the plot | 8px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Use `null` for a gap. Missing or nonfinite values also break the line.
- The chart is empty when `labels` is empty or every series is empty, whatever `state` says.
- The last visible series cannot be hidden from the legend.
- The legend does not appear in `mini`, and neither do axes.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
import { RubyLineChart, type RubyChartSeries } from '@reazndev/ruby-ui/charts';

const END = new Date(2026, 10, 19);

function dayLabels(n: number): Date[] {
  return Array.from(
    { length: n },
    (_, i) => new Date(END.getFullYear(), END.getMonth(), END.getDate() - (n - 1 - i)),
  );
}

function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function daily(n: number, base: number, trend: number, seed: number): number[] {
  const rnd = seeded(seed);
  return Array.from({ length: n }, (_, i) => {
    const week = 1 - 0.28 * +[5, 6].includes(i % 7);
    return Math.round(base * week * (1 + (trend * i) / n) * (0.86 + rnd() * 0.28));
  });
}

function requests(n: number): RubyChartSeries[] {
  return [
    { name: 'This period', values: daily(n, 4200, 0.35, 7) },
    { name: 'Last period', values: daily(n, 3600, 0.1, 19), slot: 2 },
  ];
}

@Component({
  selector: 'app-example',
  imports: [RubyCardImports, RubyLineChart],
  templateUrl: './example.html',
})
export class Example {
  protected readonly labels = dayLabels(30);
  protected readonly series = requests(30);
}
```

```html
<ruby-card class="card wide">
  <span class="title">Requests</span>
  <ruby-line-chart
    [labels]="labels"
    [series]="series"
    aria-label="Requests per day"
  />
</ruby-card>
```
