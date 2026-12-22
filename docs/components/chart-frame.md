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
import { signal } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
import type { RubyChartState } from '@reazndev/ruby-ui/charts';
import { RubyLineChart } from '@reazndev/ruby-ui/line-chart';
import { rubyRefreshCw } from '@reazndev/ruby-ui/icons';
// imports: [RubyLineChart, RubyButtonImports]

protected readonly rubyRefreshCw = rubyRefreshCw;
readonly state = signal<RubyChartState>('error');
readonly days = ['Mon', 'Tue', 'Wed'];
readonly series = signal([{ name: 'Requests', values: [120, 180, 150] }]);

reload() {
  this.state.set('ready');
}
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

## Build your own chart

Extend `RubyChartBase`, provide your class as `RubyChartBase`, and draw your marks inside
`ruby-chart-frame`. The frame adds the tooltip, keyboard focus, loading, empty and error states, and
the hidden data table. Give the host the `ruby-chart` class.

```ts
import { ChangeDetectionStrategy, Component, computed, forwardRef, input, signal } from '@angular/core';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/auto-skeleton';
import { chartColor, type ChartTip, RubyChartBase, RubyChartFrame } from '@reazndev/ruby-ui/charts';

@Component({
  selector: 'app-column-chart',
  imports: [RubyChartFrame, RubyAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: RubyChartBase, useExisting: forwardRef(() => ColumnChart) }],
  host: { class: 'ruby-chart' },
  template: `
    <ruby-chart-frame [rubySkeleton]="bones()">
      <svg:g rubyChartMarks>
        @for (bar of bars(); track $index) {
          <svg:rect [attr.x]="bar.x" [attr.y]="bar.y" [attr.width]="bar.w" [attr.height]="bar.h" [style.fill]="color" />
        }
      </svg:g>
      <ng-content />
    </ruby-chart-frame>
  `,
})
export class ColumnChart extends RubyChartBase {
  readonly values = input.required<readonly number[]>();
  protected readonly color = chartColor(1);

  readonly kind = 'Column chart';
  readonly key = 'box';
  readonly hover = 'band';
  readonly horizontal = signal(false);
  readonly empty = computed(() => this.values().length === 0);
  readonly plot = computed(() => ({ x: 8, y: 8, w: Math.max(0, this.size().w - 16), h: Math.max(0, this.size().h - 16) }));

  private readonly slotWidth = computed(() => this.plot().w / Math.max(1, this.values().length));
  protected readonly bars = computed(() => {
    const { x, y, h } = this.plot();
    const step = this.slotWidth();
    const max = Math.max(1, ...this.values());
    return this.values().map((value, i) => {
      const height = (Math.max(0, value) / max) * h;
      return { x: x + i * step + step * 0.2, y: y + h - height, w: step * 0.6, h: height };
    });
  });

  readonly valueTicks = signal([]);
  readonly categoryTicks = signal([]);
  readonly cursor = signal([]);
  readonly legendItems = signal([]);
  readonly anchors = computed(() => this.bars().map((bar): [number, number] => [bar.x + bar.w / 2, bar.y]));
  readonly band = computed(() => {
    const i = this.marked();
    const { x, y, h } = this.plot();
    const w = this.slotWidth();
    return i === null ? null : { x: x + i * w, y, w, h };
  });
  readonly table = computed(() => ({
    head: ['Item', 'Value'],
    rows: this.values().map((value, i) => [String(i + 1), String(value)]),
  }));
  readonly summary = computed(() => `${this.values().length} values`);

  tip(index: number): ChartTip {
    return { title: `Item ${index + 1}`, rows: [{ name: 'Value', value: String(this.values()[index]), slot: 1 }] };
  }

  pick(x: number): number | null {
    const count = this.values().length;
    const i = Math.floor((x - this.plot().x) / this.slotWidth());
    return count === 0 ? null : Math.min(count - 1, Math.max(0, i));
  }
}
```

```html
<app-column-chart [values]="[3, 7, 5]" aria-label="Builds per day" />
```

The base class gives you the inputs every chart has (`aria-label`, `state`, `mini`, `format`,
`legend`, `active`, `selectable`, `selected`, `pointActivate`), the measured `size()`, `bones()` for
the loading skeleton and `marked()` for the hovered or selected point.

| Required member | What it gives the frame |
|---|---|
| `kind` | The spoken chart type, used when there is no `aria-label` |
| `key` | The legend key: `'line'` or `'box'` |
| `hover` | `'x'` (crosshair), `'band'` or `'none'` (no tooltip) |
| `horizontal`, `empty` | Signals: whether categories run down the side, and whether there is no data |
| `plot` | Signal with the plot box `{ x, y, w, h }` in px |
| `valueTicks`, `categoryTicks` | Signals of ticks `{ value?, pos, label, anchor }` |
| `anchors` | Signal of `[x, y]` tooltip positions, one for each point |
| `cursor`, `band` | Signals: dots `{ x, y, slot }` for `'x'`, and a box or `null` for `'band'` |
| `legendItems` | Signal of `{ name, slot, hidden, value? }` |
| `table`, `summary` | Signals: `{ head, rows }` and a sentence, both read by screen readers |
| `tip(index)` | The `ChartTip`: a `title` and `rows` of `{ name, value, slot }` |
| `pick(x, y)` | The index of the point nearest the pointer, or `null` |

`state` is a `RubyChartState`: `'ready'`, `'loading'`, `'empty'` or `'error'`. The frame has two
slots: `[rubyChartMarks]` for SVG inside the plot, and `[rubyChartOverlay]` for HTML positioned over
it, such as a total in the middle of a ring.

## Design advice

- Let `state` drive the look. Don't put your own spinner or "No data" text over a chart.
- Put exactly one retry action in the error projection. Other projected elements show only in that state.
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
- While new data loads (`state="loading"` with data on screen), the marks dim, and they brighten again
  when the data lands.
- Charts draw in when they scroll into view. Data changes morph with ease-out. At [Instant](../terms.md#speed-and-instant) nothing
  animates and the first draw appears at once.

## Gotchas

- You never place `ruby-chart-frame` to show data. Use a chart, or [build your own](#build-your-own-chart).
- Empty is decided from the data, not only from `state`: an empty `labels` or `series` shows "No data"
  even with `state="ready"`.
- Apart from the `rubyChartTip`, `rubyChartLegend` and `rubyChartPoint` templates, content you project
  into a chart shows only in the error state.
- `loading` shows bones only when there is no data yet. With data on screen it dims instead.
