---
name: Sliding indicator
group: Foundations
classes: [RuIndicator]
selectors: [[ruIndicator]]
showcase: /sliding-indicator
summary: A thumb that slides to the active item and blurs as it travels, for segmented controls, tabs, nav rows and hover highlights
layer: none (the thumb takes the layer you give it, usually +1)
related: [hover-zone, segmented-control, tabs, toggle-group, fuse]
---

# Sliding indicator

A thumb that slides to the active item's box and blurs as it travels, for segmented controls,
tabs, nav rows and hover highlights.

## Use it when / not when

- Use it when one item of a row is active and the highlight should slide to the next one:
  segmented control, tabs, nav, a sidebar, a carousel's dots.
- Several items on at once: [fuse](fuse.md) joins them into one shape instead of sliding one thumb.
- A single on/off knob: [switch](switch.md).
- A per-item state with no movement: style the item itself with its `data-*` state.

## Quick start

```ts
import { RuIndicator, RuLayer, RuShape } from '@reazndev/ruby-ui';
// imports: [RuIndicator, RuShape, RuLayer]
```

```html
<div class="track" ruShape ruLayer="-1">
  <span class="thumb" [ruIndicator]="activeButton()" ruShape ruLayer="1" ruPaint="control"></span>
  <button class="item" (click)="select(0)">One</button>
  <button class="item" (click)="select(1)">Two</button>
</div>
```

`activeButton()` is the element the thumb slides to. The track needs `position: relative`. The items need
`position: relative; z-index: 1` so they paint above the thumb.

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[ruIndicator]` as ruIndicator | `ruIndicator: HTMLElement \| ElementRef<HTMLElement> \| null \| undefined = null` |
<!-- api:end -->

## Options

| `[ruIndicator]` value | Result |
|---|---|
| An element or `ElementRef` | The thumb moves to its box and takes its width and height |
| `null` or `undefined` | The thumb fades out (`data-empty`). When an item comes back, the thumb appears on it instead of sliding over from the old one |

Thumb paint is set on the thumb with `ruLayer` and `ruPaint`:

| `ruPaint` | Use it for |
|---|---|
| `control` | The raised pill thumb the showcase uses |
| `primary` | A ruby thumb |

## Patterns

```ts
// The element the thumb slides to, from the items' own refs
buttons = viewChildren<ElementRef<HTMLElement>>('opt');
active = computed(() => this.buttons()[this.selected()] ?? null);
```

```html
<!-- Hover highlight in a tab bar: a second thumb follows the pointer -->
<div class="tabs" ruHoverZone="button" (ruHoverZoneChange)="hot.set($event)">
  <span class="hover" [ruIndicator]="hot()"></span>
  <span class="thumb" [ruIndicator]="active()" ruShape ruLayer="1" ruPaint="control"></span>
  <button #tab>Overview</button>
  <button>Usage</button>
</div>
```

```html
<!-- Nothing selected: hide the thumb by passing null -->
<span class="thumb" [ruIndicator]="selectedEl()" ruShape ruLayer="1" ruPaint="control"></span>
```

## Design advice

- One thumb per row. Two rows, two thumbs.
- Keep the items the same height; the thumb takes each item's full box.
- The track is the field (-1) and the thumb is raised (+1 control). Don't make the thumb a card.
- Put the thumb first in the DOM and the items after it, with `position: relative; z-index: 1` on
  each item.

## Accessibility and motion

- The thumb is `aria-hidden`. Put the state on the items (`aria-checked`, `aria-selected`,
  `aria-current`).
- The directive handles no keys. Use a roving focus group (as toggle group and tabs do) so arrow
  keys move the selection.
- Motion: the thumb slides to the new box and blurs along the travel axis. It snaps on first layout,
  on resize, after being empty, and when the keyboard moved it, so a held arrow key never trails.
  At Instant it snaps.

## Gotchas

- The thumb is positioned in its offset parent. A track without `position: relative` sends it to the
  wrong place.
- Resizing the track or the item is detected. A layout change without a resize (a sibling grows, an
  item moves) is not: call `place(false)` on the directive, via a template reference, to snap it.
