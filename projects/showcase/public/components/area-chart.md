---
name: Area chart
group: Charts
classes: [RubyAreaChart]
selectors: [ruby-area-chart]
showcase: /area-chart
summary: An area chart with a soft wash under each series, for volume over time where overlapping series are the point; use line-chart when exact values matter more
layer: none
related: [line-chart, bar-chart, donut-chart, chart-frame, auto-skeleton]
---

# Area chart

## Example structure

```text
ruby-card
  span
  ruby-area-chart
```

A line chart where every series is a soft wash from its line down to the baseline. The washes overlap
rather than stack, so the shape of each series stays readable against the others.

## Use it when / not when

- Volume over time from several sources that overlap: tokens per day by model, traffic by region.
- A single series where the amount under the line is the message.
- Exact comparisons: [line-chart](line-chart.md), or a [table](table.md) for the numbers.
- Stacked totals per category: [bar-chart](bar-chart.md) with `layout="stacked"`. Area series never stack.
- Parts of one whole: [donut-chart](donut-chart.md).

## Quick start

```ts
import { RubyAreaChart } from '@reazndev/ruby-ui/charts';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
// imports: [RubyAreaChart, RubyCardImports]
```

```html
<ruby-card>
  <span>Tokens by model</span>
  <ruby-area-chart [labels]="labels" [series]="series" [format]="{ notation: 'compact' }" aria-label="Tokens per day by model" />
</ruby-card>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-area-chart` | `aria-label: string \| undefined = undefined`<br>`state: 'ready' \| 'loading' \| 'empty' \| 'error' = 'ready'`<br>`mini: boolean = false`<br>`format: Intl.NumberFormatOptions = –`<br>`legend: 'auto' \| 'none' = 'auto'`<br>`[(active)]: number \| null = null`<br>`labels: readonly RubyChartLabel[] = required`<br>`series: readonly RubyChartSeries[] = required`<br>`tickFormat: (value: number) => string = –`<br>`tipFormat: (value: number) => string = –` |
<!-- api:end -->

## Options

The inputs are the same as [line-chart](line-chart.md): `labels`, `series`, `mini`, `format`, `state`,
`active` and `aria-label`. Set `format` for consistent numbers across the chart, or override only the axis with `tickFormat` and the tooltip with `tipFormat`. The differences:

- Every visible series gets a wash, not only the first. Each wash fades from about 22% at the line to
  about 2% at the baseline.
- No end dot on the lines.
- Series overlap. Hiding one from the legend lets the others show through.

## Patterns

```html
<!-- Several models; the legend toggles each -->
<ruby-area-chart [labels]="labels" [series]="byModel()" aria-label="Tokens per day by model" />

<!-- One series: the wash alone -->
<ruby-area-chart [labels]="labels" [series]="[{ name: 'Tokens', values: tokens }]" aria-label="Tokens per day" />

<!-- Sparkline wash in a stat -->
<ruby-area-chart mini [labels]="labels" [series]="[{ name: 'Spend', values: spend }]" aria-label="Spend trend" />
```

## Design advice

- Keep the series few. Overlapping washes turn muddy as their number grows.
- Put the most important series first. The first series takes ruby, `--chart-1`.
- Use a compact number format on the axis so the labels stay short.
- Don't use it for exact reading. Add a [table](table.md) or switch to a line chart.

## Accessibility and motion

- Same as the line chart: focusable plot, arrow keys, a summary sentence and a data table.
- The washes and lines reveal from left to right on first view, then morph on data changes.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-area-chart-height` | Plot height, also in `mini`; wins over `--chart-h` | `--chart-h`, else 240px (32px in `mini`) |
| `--ruby-area-chart-gap` | Space between the legend and the plot | 8px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Washes fill down to the bottom of the plot. The axis starts at zero for full charts, so the fill
  reaches zero as well.
- A missing, null or nonfinite value breaks both the line and the wash.
- The chart is empty when `labels` or `series` is empty, whatever `state` says.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
import { RubyAreaChart, type RubyChartSeries } from '@reazndev/ruby-ui/charts';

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

function tokensByModel(n: number): RubyChartSeries[] {
  return [
    { name: 'Opus', values: daily(n, 52000, 0.4, 3) },
    { name: 'Sonnet', values: daily(n, 38000, 0.15, 11) },
    { name: 'Haiku', values: daily(n, 21000, -0.1, 23) },
  ];
}

@Component({
  selector: 'app-example',
  imports: [RubyCardImports, RubyAreaChart],
  templateUrl: './example.html',
})
export class Example {
  protected readonly compact: Intl.NumberFormatOptions = {
    notation: 'compact',
    maximumFractionDigits: 1,
  };
  protected readonly labels = dayLabels(30);
  protected readonly series = tokensByModel(30);
}
```

```html
<ruby-card class="card wide">
  <span class="title">Tokens by model</span>
  <ruby-area-chart
    [labels]="labels"
    [series]="series"
    [format]="compact"
    aria-label="Tokens per day by model"
  />
</ruby-card>
```
