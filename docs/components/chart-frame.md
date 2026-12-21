---
name: Chart frame
group: Charts
classes: [RubyChartFrame, RubyChartTip, RubyChartLegend, RubyChartPoint]
selectors: [ruby-chart-frame, ng-template[rubyChartTip], ng-template[rubyChartLegend], ng-template[rubyChartPoint]]
showcase: /chart-states
summary: The shared chart shell (legend, axes, tooltip, keyboard focus, and the loading, empty and error states) that the built-in charts draw inside; not a chart you place yourself
layer: none
related: [line-chart, area-chart, bar-chart, donut-chart, empty-state-block, auto-skeleton]
---

# Chart frame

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
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
import { RubyLineChart } from '@reazndev/ruby-ui/line-chart';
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
| `ng-template[rubyChartPoint]` (RubyChartPoint) | – |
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
import { RubyChartLegend } from '@reazndev/ruby-ui/chart-legend';
import { RubyChartTip } from '@reazndev/ruby-ui/chart-tip';
import { RubyLineChart } from '@reazndev/ruby-ui/line-chart';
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

### Select a point and react to clicks

Every chart emits `pointActivate` with `{ index, title, source }` when someone clicks or taps a
point, or presses Enter or Space on the active one. Add `selectable` to let the same gesture
toggle `[(selected)]`. Binding `selected` without `selectable` selects from outside only. The
selected point keeps the hover look while nothing is hovered: the dots on a line or area chart,
the colored bar (it wins over `focus`), or the slice in the donut's centre. Screen readers hear
"selected" after the point's values when focus lands on it or it becomes selected (the
`chartSelected` label).

```ts
import { RubyBarChart } from '@reazndev/ruby-ui/bar-chart';
import type { RubyChartPointEvent } from '@reazndev/ruby-ui/charts';
// imports: [RubyBarChart]

readonly day = signal<number | null>(null);
open(event: RubyChartPointEvent): void {
  // event.index is the position in labels
}
```

```html
<ruby-bar-chart selectable [(selected)]="day" (pointActivate)="open($event)" [labels]="days" [series]="sessions" aria-label="Sessions per day" />
```

### Draw content at each point

A `rubyChartPoint` template renders once per point, centred on the tooltip anchor (the top of
the highest mark). The context has `index`, `title`, `x`, `y`, `active` and `selected`. The
content is decorative and takes no pointer events, so hover and keyboard focus keep working.
Use it for annotations or markers, and leave values to the tooltip and the data table.

```ts
import { RubyChartPoint } from '@reazndev/ruby-ui/chart-point';
import { RubyLineChart } from '@reazndev/ruby-ui/line-chart';
// imports: [RubyLineChart, RubyChartPoint]
```

```html
<ruby-line-chart [labels]="days" [series]="series()" aria-label="Deploys per day">
  <ng-template rubyChartPoint let-point>
    @if (releases.has(point.index)) {
      <span class="release-pin"></span>
    }
  </ng-template>
</ruby-line-chart>
```

### Set the value range and category labels

On line, area and bar charts, `valueAxis` sets where the value axis must reach, such as
`{ max: 100 }` for a percentage. The axis still rounds out to nice ticks and keeps zero.
`categoryFormat` replaces the category axis text. On a time axis it receives each tick's Date.

```html
<ruby-line-chart [valueAxis]="{ max: 100 }" [categoryFormat]="quarter" [labels]="months" [series]="uptime" aria-label="Uptime" />
```

### Chart states

Additional imports for these examples

```ts
import { RubyAreaChart } from '@reazndev/ruby-ui/area-chart';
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
  first and last, and Escape clears it. The active point is announced. Enter and Space activate it,
  which emits `pointActivate` and toggles the selection on a `selectable` chart.
- Numbers, dates and built-in labels follow the app's locale and labels, also when the app changes
  them while the chart is on screen.
- Pointer movement snaps to the nearest point. A tap picks a point and keeps it until focus leaves the plot. The tooltip, the crosshair and its dots glide there together. The tooltip gets a short directional blur when it jumps.
- While `state` is `busy`, the marks dim, and they brighten again when the data lands.
- Charts draw in when they scroll into view. Data changes morph with ease-out. At Instant nothing
  animates and the first draw appears at once.

## Gotchas

- Not exported. Use the charts.
- Empty is decided from the data, not only from `state`: an empty `labels` or `series` shows "No data"
  even with `state="ready"`.
- The projected content goes only into the error state. Anything else you project is not shown.
- `loading` shows bones only when there is no data yet. With data on screen it dims instead.
