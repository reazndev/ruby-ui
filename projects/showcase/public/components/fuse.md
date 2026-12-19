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

## Example structure

```text
div rubyShape rubyLayer
  ruby-fuse
  button rubyInteractive
```

Draws one shape behind neighbouring items that are on, so a run of toggles, rating pills or toolbar
buttons reads as one piece that stretches and splits with ease-out.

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

## Complete example

```ts
import {
  Component,
  booleanAttribute,
  computed,
  type ElementRef,
  input,
  signal,
  viewChildren,
} from '@angular/core';
import {
  RubyFuse,
  RubyInteractive,
  RubyLayer,
  RubyShape,
  type RubyFuseOrientation,
  type RubyFusePaint,
} from '@reazndev/ruby-ui';

interface BoxItem {
  readonly id: number;
  readonly label: string;
  readonly on: boolean;
}

const TRAY_STYLES = `
    .tray {
      position: relative;
      display: inline-flex;
      flex-wrap: nowrap;
      gap: 4px;
      padding: 4px;
      border-radius: calc(var(--r-tip) + 4px);
      max-width: 100%;
    }
    .tray.vertical {
      flex-direction: column;
      min-width: 220px;
    }
    .tray.concave {
      --fuse-inset: 8px;
    }
    .tray.gapped {
      gap: 6px;
    }
    .box {
      position: relative;
      z-index: 1;
      min-width: 44px;
      height: 36px;
      padding: 0 14px;
      border: 0;
      border-radius: var(--r-tip);
      background: none;
      color: var(--fg-2);
      font: 500 13px/1 var(--font);
      cursor: pointer;
      transition: color var(--t-hover) var(--ease-out), scale var(--t-move) var(--ease-out);
    }
    .box:is([data-hover], [aria-pressed='true']) {
      color: var(--fg);
    }
    .box.primary {
      color: var(--pri-fg);
    }
    /* Labels sit over the fused pill, which does not move: no hover sink or press shift. */
    .box.ruby-interactive:is([data-hover], [data-hot], [data-press]) {
      transform: none;
    }
`;

const BOXES: BoxItem[] = [
  { id: 1, label: 'One', on: true },
  { id: 2, label: 'Two', on: true },
  { id: 3, label: 'Three', on: true },
  { id: 4, label: 'Four', on: false },
  { id: 5, label: 'Five', on: true },
];

@Component({
  selector: 'sc-fuse-demo',
  imports: [RubyFuse, RubyInteractive, RubyLayer, RubyShape],
  styles: [':host { display: inline-block; max-width: 100%; }', TRAY_STYLES],
  templateUrl: './example.html',
})
export class FuseDemo {
  readonly paint = input<RubyFusePaint>('control');
  readonly orientation = input<RubyFuseOrientation>('horizontal');
  readonly seam = input(false, { transform: booleanAttribute });
  readonly concave = input(false, { transform: booleanAttribute });
  readonly touchOnly = input(false, { transform: booleanAttribute });
  protected readonly maxInfinity = Infinity;
  protected readonly boxes = signal(BOXES);
  private readonly boxRefs = viewChildren<ElementRef<HTMLElement>>('box');
  protected readonly boxEls = computed(() => this.boxRefs().map((r) => r.nativeElement));
  protected readonly boxOn = computed(() => this.boxes().map((b) => b.on));
  protected toggle(id: number): void {
    this.boxes.update((list) => list.map((b) => (b.id === id ? { ...b, on: !b.on } : b)));
  }
}

@Component({
  selector: 'app-example',
  imports: [FuseDemo],
  template: '<sc-fuse-demo paint="control" />',
})
export class Example {}
```

```html
<div
  class="tray"
  [class.vertical]="orientation() === 'vertical'"
  [class.concave]="concave()"
  [class.gapped]="touchOnly()"
  rubyShape
  rubyLayer="-1"
>
  <ruby-fuse
    [items]="boxEls()"
    [on]="boxOn()"
    [paint]="paint()"
    [orientation]="orientation()"
    [seam]="seam()"
    [maxGap]="touchOnly() ? 1 : maxInfinity"
  />
  @for (item of boxes(); track item.id) {
    <button
      #box
      type="button"
      class="box"
      rubyInteractive
      [class.primary]="paint() === 'primary' && item.on"
      [attr.aria-pressed]="item.on"
      (click)="toggle(item.id)"
    >
      {{ item.label }}
    </button>
  }
</div>
```
