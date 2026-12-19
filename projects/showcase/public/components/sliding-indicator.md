---
name: Sliding indicator
group: Foundations
classes: [RubyIndicator]
selectors: [[rubyIndicator]]
showcase: /sliding-indicator
summary: A thumb that slides to the active item and blurs as it travels, for segmented controls, tabs, nav rows and hover highlights
layer: none (the thumb takes the layer you give it, usually +1)
related: [hover-zone, segmented-control, tabs, toggle-group, fuse]
---

# Sliding indicator

## Example structure

```text
div rubyShape rubyLayer rubyHoverZone
  span rubyShape rubyLayer rubyPaint rubyIndicator
  button
```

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
import { ElementRef, computed, signal, viewChildren } from '@angular/core';
import { RubyIndicator, RubyLayer, RubyShape } from '@reazndev/ruby-ui';
// imports: [RubyIndicator, RubyShape, RubyLayer]
readonly options = ['Day', 'Week', 'Month'];
readonly selected = signal(0);
readonly buttons = viewChildren<ElementRef<HTMLElement>>('opt');
readonly active = computed(() => this.buttons()[this.selected()] ?? null);
```

```html
<div class="track" rubyShape rubyLayer="-1" role="radiogroup">
  <span class="thumb" [rubyIndicator]="active()" rubyShape rubyLayer="1" rubyPaint="control"></span>
  @for (o of options; track o; let i = $index) {
    <button #opt role="radio" [attr.aria-checked]="selected() === i" (click)="selected.set(i)">{{ o }}</button>
  }
</div>
```

```css
.track { position: relative; display: inline-flex; border-radius: var(--r); }
.thumb { border-radius: var(--r); }
.track button { position: relative; z-index: 1; }
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyIndicator]` as rubyIndicator | `rubyIndicator: HTMLElement \| ElementRef<HTMLElement> \| null \| undefined = null` |
<!-- api:end -->

## Options

| `[rubyIndicator]` value | Result |
|---|---|
| An element or `ElementRef` | The thumb moves to its box and takes its width and height |
| `null` or `undefined` | The thumb fades out (`data-empty`). When an item comes back, the thumb appears on it instead of sliding over from the old one |

Thumb paint is set on the thumb with `rubyLayer` and `rubyPaint`:

| `rubyPaint` | Use it for |
|---|---|
| `control` | The raised pill thumb the showcase uses |
| `primary` | A ruby thumb |

## Patterns

```html
<!-- Hover highlight in a tab bar: a second thumb follows the pointer -->
<div class="tabs" rubyHoverZone="button" (rubyHoverZoneChange)="hot.set($event)">
  <span class="hover" [rubyIndicator]="hot()"></span>
  <span class="thumb" [rubyIndicator]="active()" rubyShape rubyLayer="1" rubyPaint="control"></span>
  <button #tab>Overview</button>
  <button>Usage</button>
</div>
```

```html
<!-- Nothing selected: hide the thumb by passing null -->
<span class="thumb" [rubyIndicator]="selectedEl()" rubyShape rubyLayer="1" rubyPaint="control"></span>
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
- The thumb slides to a new selection and blurs along the travel axis. The slide aims at the
  item on every frame, so it lands on an item that is moving too, for example when the selection
  changes while the track resizes. It snaps on first layout and at Instant. When only the track
  changes size, it follows the item in the same frame.
- Keyboard changes and the first selection after an empty state snap into place.

## Gotchas

- The thumb is positioned in its offset parent. A track without `position: relative` sends it to the
  wrong place.
- Resizing the track or the item is detected. A layout change without a resize (a sibling grows, an
  item moves) is not: call `place(false)` on the directive, via a template reference, to snap it.

## Complete example

```ts
import { Component, computed, type ElementRef, signal, viewChildren } from '@angular/core';
import { RubyIndicator, RubyHoverZone, RubyLayer, RubyShape } from '@reazndev/ruby-ui';

@Component({
  selector: 'app-example',
  imports: [RubyIndicator, RubyHoverZone, RubyLayer, RubyShape],
  templateUrl: './example.html',
})
export class Example {
  protected readonly options = ['Day', 'Week', 'Month', 'Quarter', 'Year'];
  protected readonly selected = signal(1);
  private readonly buttons = viewChildren<ElementRef<HTMLElement>>('opt');
  protected readonly active = computed(() => this.buttons()[this.selected()] ?? null);
}
```

```html
<div
  class="track"
  rubyShape
  rubyLayer="-1"
  role="radiogroup"
  rubyHoverZone="button"
>
  <span
    class="thumb"
    [rubyIndicator]="active()"
    rubyShape
    rubyLayer="1"
    rubyPaint="control"
  ></span>
  @for (o of options; track o; let i = $index) {
    <button
      #opt
      role="radio"
      [attr.aria-checked]="selected() === i"
      (click)="selected.set(i)"
      >{{ o }}</button
    >
  }
</div>
```
