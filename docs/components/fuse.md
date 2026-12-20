---
name: Fuse
group: Foundations
classes: [RubyFuse]
selectors: [ruby-fuse]
showcase: /fuse
summary: One shape behind neighbouring items that are on, so a run of toggles, rating pills or toolbar buttons reads as one piece
layer: +1 (control paint by default), −1 (well); tint and none paint no layer
related: [toggle-group, toolbar, rating, listbox, sliding-indicator, shape]
---

# Fuse

Draws one shape behind neighbouring items that are on, so a run of toggles, rating pills or toolbar
buttons reads as one piece that stretches and splits with ease-out.

When the appearance changes, the surface reads each item's corner radius again, even if the item keeps its size.

## Use it when / not when

- Use it for a row of items where "on" means picked: toggle group, rating, toolbar, listbox,
  table rows, the +/- pair of a number field.
- A single item on its own: [button](button.md) or [toggle-button](toggle-button.md).
- One selected item that slides between options: [sliding-indicator](sliding-indicator.md) (the
  segmented control uses it).
- Buttons that are always joined, never toggled: [button-group](button-group.md).

## Quick start

```ts
import { ElementRef, computed, signal, viewChildren } from '@angular/core';
import { RubyFuse, RubyInteractive, RubyLayer, RubyShape } from '@reazndev/ruby-ui';
// imports: [RubyFuse, RubyShape, RubyLayer, RubyInteractive]
readonly boxes = signal([
  { id: 'day', label: 'Day', on: true },
  { id: 'week', label: 'Week', on: false },
]);
readonly boxEls = viewChildren<ElementRef<HTMLElement>>('box');
readonly boxOn = computed(() => this.boxes().map(item => item.on));

toggle(id: string) {
  this.boxes.update(items => items.map(item => item.id === id ? { ...item, on: !item.on } : item));
}
```

```html
<div class="tray" rubyShape rubyLayer="-1">
  <ruby-fuse [items]="boxEls()" [on]="boxOn()" />
  @for (item of boxes(); track item.id) {
    <button #box class="box" rubyInteractive [attr.aria-pressed]="item.on" (click)="toggle(item.id)">
      {{ item.label }}
    </button>
  }
</div>
```

The tray needs `position: relative`. Each item needs `position: relative` too.

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-fuse` | `items: readonly ElementInput[] \| string = []`<br>`on: readonly boolean[] \| string \| null = null`<br>`paint: 'float' \| 'control' \| 'quiet' \| 'primary' \| 'well' \| 'tint' \| 'none' = 'control'`<br>`orientation: 'auto' \| 'horizontal' \| 'vertical' = 'auto'`<br>`maxGap: number = Infinity`<br>`seam: boolean = false`<br>`origin: 'centre' \| 'start' = 'centre'`<br>`duration: number = RUBY_DURATION.move` |
<!-- api:end -->

## Options

| Input | Values | What it does |
|---|---|---|
| `paint` | `control` (default), `float`, `primary` | A +1 paint: a control cap, the float fill, or the ruby cap |
| `paint` | `well` | A −1 sunken fill, such as selected rows in a list |
| `paint` | `tint` | A soft selected fill (`--selected-fill`), no layer |
| `paint` | `none` | No paint; style the surface with CSS |
| `orientation` | `auto` (default), `horizontal`, `vertical` | The axis items fuse along. `auto` reads the layout |
| `maxGap` | `Infinity` (default), a px value | With the default, items fuse across any gap. A small value (such as `1`) fuses only touching items |
| `seam` | `false` (default), `true` | A 1px divider between fused neighbours, for a +/- pair |
| `origin` | `centre` (default), `start` | Where a run with no lit neighbour grows from. `start` fills from the leading edge at full height, like a meter |
| `duration` | ms at speed 1 | Base animation duration |

Items can be an element array or a CSS selector queried inside the parent (for example
`items="tr.ruby-table-row"` with `on="[data-selected]"`).

## Patterns

```html
<!-- Toggle run, as the library toggle group uses it -->
<ruby-fuse [items]="items()" [on]="picked()" />

<!-- Rating pills filled in ruby -->
<ruby-fuse [items]="pills()" [on]="filled()" paint="primary" origin="start" />

<!-- A +/- pair with a seam between the two buttons -->
<ruby-fuse [items]="[dec, inc]" seam />
<button #dec>−</button><button #inc>+</button>

<!-- Selected table rows as one tint -->
<ruby-fuse items="tr.ruby-table-row" on="[data-selected]" paint="tint" />
```

## Design advice

- `control` for toggles, `tint` for quiet selection lists, `primary` where "on" should carry weight
  (ratings).
- One `ruby-fuse` per row. It draws one surface for the whole row.
- Keep the items the same height, so the surface reads as one piece.
- With the default `maxGap`, items fuse across any gap. Set `maxGap` to a few pixels when a gap is
  meant to split the run.

## Accessibility and motion

- `ruby-fuse` is `aria-hidden`. The items carry the state: `aria-pressed`, `aria-checked` or
  `aria-selected`.
- Items turn on and off, and neighbours stretch and fold back with ease-out. A lone item blooms from
  its centre; with `origin="start"` a lone run fills from its leading edge instead. At Instant it snaps.
- The items' own hover and press push (their `scale`) is removed from the measurement, so the
  surface does not wobble with them.

## Gotchas

- The container and the items need `position: relative`. The surface is absolutely placed, and an
  unpositioned item paints beneath it.
- `on` must have one entry per item, in the same order. A mismatch draws the wrong run.
- `items` and `on` are your state. Fuse does not handle clicks.
- `tint` and `none` set no `data-layer`, so the layer's hover paint does not apply to the surface.
- The `primary` look also needs the items to be styled: the showcase adds a `primary` class to the
  on item.
