---
name: Chart frame
group: Charts
classes: [RubyChartFrame, RubyChartTip, RubyChartLegend]
selectors: [ruby-chart-frame, ng-template[rubyChartTip], ng-template[rubyChartLegend]]
showcase: /chart-states
summary: The shared chart shell (legend, axes, tooltip, keyboard focus, and the loading, empty and error states) that the built-in charts draw inside; not a chart you place yourself
layer: none
related: [line-chart, area-chart, bar-chart, donut-chart, empty-state-block, auto-skeleton]
---

# Chart frame

## Example structure

```text
div
  ruby-card
    span
    ruby-line-chart
  ruby-card
    span
    ruby-bar-chart
  ruby-card
    span
    ruby-donut-chart
```

The shell that every built-in chart renders into: legend, axis labels, hairline rows, tooltip,
crosshair, keyboard focus, the visually hidden summary and data table, and the loading, empty and
error states. You use it through the charts, not directly.

## Use it when / not when

- Use a chart for showing data: [line-chart](line-chart.md), [area-chart](area-chart.md),
  [bar-chart](bar-chart.md) or [donut-chart](donut-chart.md).
- Import `RubyChartFrame` and `RubyChartBase` from `@reazndev/ruby-ui/charts` for a custom chart. The frame reads its state from `RubyChartBase`, which each chart provides.

## Quick start

There is no frame to place. The chart's `state` input drives the frame:

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyLineChart } from '@reazndev/ruby-ui/charts';
import { rubyRefreshCw } from '@reazndev/ruby-ui/icons';
// imports: [RubyLineChart, RubyButtonImports]

// In the component
readonly rubyRefreshCw = rubyRefreshCw;
```

```html
<ruby-line-chart [state]="state()" [labels]="days" [series]="series()" aria-label="Requests per day">
  <button rubyButton size="sm" variant="secondary" [icon]="rubyRefreshCw" (click)="reload()">Retry</button>
</ruby-line-chart>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-chart-frame` (RubyChartFrame) | – |
| `ng-template[rubyChartTip]` (RubyChartTip) | – |
| `ng-template[rubyChartLegend]` (RubyChartLegend) | – |
<!-- api:end -->

## Options

The frame shows one of these states, set on the chart with `state`:

| `state` | Shows | Use it for |
|---|---|---|
| `ready` (default) | The data | Normal rendering |
| `loading` | Bones while there is no data; the last render dimmed while new data loads | First load, and refetch that keeps the frame |
| `empty` | "No data" over hairline rows | A query that returned nothing |
| `error` | An alert line over hairline rows, with the chart's projected content | A failed request, with a retry button |

Parts the frame always provides: the legend (two or more series, not in `mini`), the tooltip, the
crosshair or band, and the keyboard focus.

## Patterns

### Customize legend labels and tooltip content

The chart keeps the color key, keyboard behavior and pressed state of each legend button. Use `rubyChartLegend` for the label inside that button. The template receives `name`, `slot`, `hidden` and an optional formatted `value`. Keep nested controls out of the button. A tooltip template receives `title` and `rows` with a name, formatted value and palette slot for each series.

```ts
import { RubyChartLegend, RubyChartTip, RubyLineChart } from '@reazndev/ruby-ui/charts';
// imports: [RubyLineChart, RubyChartLegend, RubyChartTip]
```

```html
<ruby-line-chart [labels]="days" [series]="series()" aria-label="Requests per day">
  <ng-template rubyChartLegend let-item>
    {{ item.name }} {{ item.hidden ? '(hidden)' : '' }}
  </ng-template>
  <ng-template rubyChartTip let-tip>
    <strong>{{ tip.title }}</strong>
    @for (row of tip.rows; track row.name) {
      <div>{{ row.name }} {{ row.value }}</div>
    }
  </ng-template>
</ruby-line-chart>
```

### Chart states

Additional imports for these examples

```ts
import { RubyAreaChart } from '@reazndev/ruby-ui/charts';
// imports: [RubyAreaChart]
```

```html
<!-- Refetch: keep the chart on screen, dim it while loading -->
<ruby-area-chart [state]="refetching() ? 'loading' : 'ready'" [labels]="days" [series]="area" aria-label="Tokens per day by model" />

<!-- Empty result -->
<ruby-line-chart state="empty" [labels]="[]" [series]="[]" aria-label="Requests per day" />
```

## Design advice

- Let `state` drive the look. Don't put your own spinner or "No data" text over a chart.
- Put exactly one retry action in the error projection. It is the only content shown in that state.
- Give every chart an `aria-label`. Without one, the chart is announced by its kind ("Line chart").
- Set the height with `--chart-h`. Defaults: 240 px for cartesian charts, 200 px for the donut,
  32 px for `mini`.

## Accessibility and motion

- The plot is `role="img"`, named by the chart's `aria-label`. A hidden summary and data table follow it.
- While interactive, the plot is focusable. Arrow keys move the active point, Home and End jump to the
  first and last, and Escape clears it. The active point is announced.
- Pointer movement snaps to the nearest point. The tooltip, the crosshair and its dots glide there together. The tooltip gets a short directional blur when it jumps.
- While `state` is `busy`, the marks dim, and they brighten again when the data lands.
- Charts draw in when they scroll into view. Data changes morph with ease-out. At Instant nothing
  animates and the first draw appears at once.

## Gotchas

- Not exported. Use the charts.
- Empty is decided from the data, not only from `state`: an empty `labels` or `series` shows "No data"
  even with `state="ready"`.
- The projected content goes only into the error state. Anything else you project is not shown.
- `loading` shows bones only when there is no data yet. With data on screen it dims instead.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
import {
  RubyBarChart,
  RubyDonutChart,
  RubyLineChart,
  type RubyChartSeries,
} from '@reazndev/ruby-ui/charts';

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

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

@Component({
  selector: 'app-example',
  imports: [RubyCardImports, RubyBarChart, RubyDonutChart, RubyLineChart],
  templateUrl: './example.html',
})
export class Example {
  protected readonly loadingLine = requests(30).map((s) => ({ ...s, values: [] }));
  protected readonly loadingBars: RubyChartSeries[] = [{ name: 'Sessions', values: [] }];
  protected readonly days = dayLabels(30);
  protected readonly weekdays = WEEKDAYS;
  protected readonly slices = [
    { name: 'Opus', value: 42 },
    { name: 'Sonnet', value: 29 },
    { name: 'Haiku', value: 18 },
    { name: 'Fable', value: 11 },
  ];
  protected readonly pendingSlices = this.slices.map((s) => ({ ...s, value: 0 }));
}
```

```html
<div class="grid">
  <ruby-card class="card">
    <span class="title">Requests</span>
    <ruby-line-chart
      state="loading"
      [labels]="days"
      [series]="loadingLine"
      aria-label="Requests per day"
    />
  </ruby-card>
  <ruby-card class="card">
    <span class="title">Sessions</span>
    <ruby-bar-chart
      state="loading"
      [labels]="weekdays"
      [series]="loadingBars"
      aria-label="Sessions per weekday"
    />
  </ruby-card>
  <ruby-card class="card">
    <span class="title">Tokens by model</span>
    <ruby-donut-chart
      state="loading"
      [slices]="pendingSlices"
      label="Tokens"
      aria-label="Tokens by model"
    />
  </ruby-card>
</div>
```
