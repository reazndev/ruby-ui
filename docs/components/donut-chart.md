---
name: Donut chart
group: Charts
classes: [RuDonutChart]
selectors: [ru-donut-chart]
showcase: /chart-donut
summary: A thin ring for a whole split into a few parts, with the total in the centre and a legend that lists each share; use it for six or fewer parts
layer: none
related: [bar-chart, line-chart, progress, meter, stat, chart-frame]
---

# Donut chart

A thin ring of round-ended slices with air between them. The centre shows the total, or the hovered
slice while the others fade back. The legend beside it lists each share and toggles slices.

## Use it when / not when

- A whole split into a few parts, six at most. More than that is hard to read as a ring.
- Many categories or exact comparisons: [bar-chart](bar-chart.md).
- Change over time: [line-chart](line-chart.md) or [area-chart](area-chart.md).
- One value against a target, such as 70 of 100: [progress](progress.md) or [meter](meter.md).

## Quick start

```ts
import { RuCard, RuDonutChart } from '@reazndev/ruby-ui';
// imports: [RuCard, RuDonutChart]

slices = [
  { name: 'Model A', value: 420 },
  { name: 'Model B', value: 260 },
  { name: 'Model C', value: 90 },
];
```

```html
<ru-card>
  <ru-donut-chart [slices]="slices" label="Tokens" [format]="{ notation: 'compact' }" aria-label="Tokens by model" />
</ru-card>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-donut-chart` | `aria-label: string \| undefined = undefined`<br>`state: 'ready' \| 'loading' \| 'empty' \| 'error' = 'ready'`<br>`mini: boolean = false`<br>`format: Intl.NumberFormatOptions = –`<br>`[(active)]: number \| null = null`<br>`slices: readonly RuChartSlice[] = required`<br>`label: string = 'Total'` |
<!-- api:end -->

## Options

- `slices` (required): `{ name, value, slot? }` objects. Colors follow the position unless `slot` is
  set (1–8).
- `label`: the words under the centre total. "Total" by default; name what it counts, such as "Tokens".
- `mini`: a small ring with no centre text.
- `active` (two-way): the index of the slice under the pointer or focus. The centre then shows that
  slice's value and name.
- `format`, `state`, `aria-label`: as in [line-chart](line-chart.md).

The legend sits beside the ring, not above it.

## Patterns

```html
<!-- Total with a legend -->
<ru-donut-chart [slices]="slices" label="Spend" [format]="{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }" aria-label="Spend by team" />

<!-- Highlight one slice from outside -->
<ru-donut-chart [slices]="slices" [active]="2" aria-label="Tokens by model" />

<!-- Small ring next to a figure -->
<ru-donut-chart mini [slices]="slices" aria-label="Tokens by model" />
```

## Design advice

- Keep to six slices or fewer. Group the rest into "Other" yourself, before you pass them in.
- Sort the slices largest first, so the biggest share takes ruby (slot 1) and reads first.
- Name the total in `label`. "Total" alone tells the user nothing about what it counts.
- Don't use a donut when the parts do not add up to a whole. Use bars.
- Set the total's unit with `format` (for example a currency), so the centre reads in the same unit as the legend.

## Accessibility and motion

- Screen readers get the summary and a data table with each slice's value.
- Pointer or arrow focus moves the active slice; the centre and the other slices update.
- On first view the arcs grow in on the calm spring; the centre number slides when it changes. At
  Instant everything appears at once.

## Gotchas

- Slices with a value of 0 draw nothing. If no slice is above 0, the chart shows "No data".
- Mini rings hide the centre text, so they need a label outside the chart if the total matters.
- The legend is beside the ring. It is not placed above the chart as on other charts.
