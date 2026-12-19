---
name: Bar chart
group: Charts
classes: [RubyBarChart]
selectors: [ruby-bar-chart]
showcase: /bar-chart
summary: A column or horizontal bar chart for comparing categories or a few periods, with the focused bar in color and the rest in gray; use line-chart for many points over time
layer: none
related: [line-chart, area-chart, donut-chart, chart-frame, table]
---

# Bar chart

## Example structure

```text
ruby-card
  span
  ruby-bar-chart
```

Columns or horizontal bars for comparing values across categories. The focused bar takes its color and
its value, and the others stay quiet gray. Several series can sit side by side or stack.

## Use it when / not when

- Comparing categories: sessions per weekday, spend per model.
- A ranking: horizontal bars with the category names beside them.
- A split inside each category: `layout="stacked"` with two or more series.
- Many points along time: [line-chart](line-chart.md), or [area-chart](area-chart.md) for overlapping volume.
- Parts of one whole: [donut-chart](donut-chart.md).

## Quick start

```ts
import { RubyBarChart } from '@reazndev/ruby-ui/charts';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
// imports: [RubyBarChart, RubyCardImports]

weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
sessions = [420, 510, 480, 530, 390];
```

```html
<ruby-card>
  <span>Sessions</span>
  <ruby-bar-chart [labels]="weekdays" [series]="[{ name: 'Sessions', values: sessions }]" aria-label="Sessions per weekday" />
</ruby-card>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-bar-chart` | `aria-label: string \| undefined = undefined`<br>`state: 'ready' \| 'loading' \| 'empty' \| 'error' = 'ready'`<br>`mini: boolean = false`<br>`format: Intl.NumberFormatOptions = –`<br>`legend: 'auto' \| 'none' = 'auto'`<br>`[(active)]: number \| null = null`<br>`labels: readonly RubyChartLabel[] = required`<br>`series: readonly RubyChartSeries[] = required`<br>`tickFormat: (value: number) => string = –`<br>`tipFormat: (value: number) => string = –`<br>`orientation: 'vertical' \| 'horizontal' = 'vertical'`<br>`layout: 'grouped' \| 'stacked' = 'grouped'`<br>`focus: number = –` |
<!-- api:end -->

## Options

Stacked segments keep their series colors in every category. Use unique series names so each legend button controls one series.

- `orientation`: `vertical` (default) for columns; `horizontal` for bars with category names at the
  left. Horizontal bars label every value at the bar end.
- `layout`: `grouped` (default) side by side; `stacked` puts the series on top of each other. Stacked
  needs two or more series to stack. Hidden series fall to zero, so the rest close the gap.
- `focus`: the index of the category that keeps its color and value when nothing is hovered. Default:
  the last column, or the largest total on horizontal bars.
- `mini`: sparkline-sized bars, with no axes or labels.
- Also: `labels`, `series` (`{ name, values, slot? }`), `state`, `format`, `active` and `aria-label`,
  as in [line-chart](line-chart.md).

## Patterns

```html
<!-- Ranked: horizontal, the third model highlighted -->
<ruby-bar-chart orientation="horizontal" [labels]="models" [series]="[{ name: 'Spend', values: spend }]" [focus]="2" [format]="{ style: 'currency', currency: 'EUR' }" aria-label="Spend by model" />

<!-- Split by client: stacked -->
<ruby-bar-chart layout="stacked" [labels]="weekdays" [series]="byClient()" aria-label="Sessions per weekday by client" />

<!-- Horizontal bars need a height that fits the category list -->
<ruby-bar-chart orientation="horizontal" style="--chart-h: 200px" [labels]="models" [series]="[{ name: 'Spend', values: spend }]" aria-label="Spend by model" />
```

## Design advice

- Start the reading at zero. The axis includes zero for full charts, so bars never exaggerate a gap.
- Use horizontal bars when the category names are long or the list is a ranking.
- Highlight one category with `focus` to point at the answer. Don't highlight several.
- Keep the category labels short. Long labels push the plot narrower.
- Use stacked bars for a split of one total, not for unrelated series.

## Accessibility and motion

- Same as the other charts: a focusable plot, arrow keys to move the focus between categories, a
  summary sentence and a data table.
- Bars grow in sequence from the baseline on first view, then morph when the data changes. At Instant
  they appear at once.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-bar-chart-height` | Plot height, also in `mini`; wins over `--chart-h` | `--chart-h`, else 240px (32px in `mini`) |
| `--ruby-bar-chart-gap` | Space between the legend and the plot | 8px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Date labels on bars are category labels. Bars are not spaced by time.
- Values print at the bar ends only for a single horizontal series and for stacked bars. Otherwise the
  focused bar shows its value.
- `layout="stacked"` with one series looks grouped, because there is nothing to stack.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
import { RubyBarChart, type RubyChartSeries } from '@reazndev/ruby-ui/charts';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const SESSIONS = [312, 348, 371, 402, 356, 188, 142];

@Component({
  selector: 'app-example',
  imports: [RubyCardImports, RubyBarChart],
  templateUrl: './example.html',
})
export class Example {
  protected readonly weekdays = WEEKDAYS;
  protected readonly sessions: RubyChartSeries[] = [{ name: 'Sessions', values: SESSIONS }];
}
```

```html
<ruby-card class="card">
  <span class="title">Sessions</span>
  <ruby-bar-chart
    [labels]="weekdays"
    [series]="sessions"
    aria-label="Sessions per weekday"
  />
</ruby-card>
```
