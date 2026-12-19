---
name: Hover zone
group: Foundations
classes: [RubyHoverZone]
selectors: [[rubyHoverZone]]
showcase: /sliding-indicator
summary: Nearest-item hover for toolbars, menus and tab bars, so the gaps between items never leave nothing hovered
layer: none
related: [interactive, sliding-indicator, toolbar, menu, tabs]
---

# Hover zone

## Example structure

```text
div rubyShape rubyLayer rubyHoverZone
  span rubyShape rubyLayer rubyPaint rubyIndicator
  button
```

Marks the item nearest the pointer as hot inside a toolbar, menu or tab bar, so crossing a gap
between items never leaves nothing highlighted.

## Use it when / not when

- Use it on a row or grid of close items where the pointer crosses gaps: a toolbar, a nav row, a
  tab bar, a list of menu items, a row of avatars.
- One element that only needs its own hover: [interactive](interactive.md).
- Showing the selected item: [sliding-indicator](sliding-indicator.md). The hover zone only marks
  the hot item; pair it with a second indicator to draw the highlight.
- Touch: the zone ignores touch pointers, so there is no hot item on touch.

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyHoverZone } from '@reazndev/ruby-ui';
// imports: [RubyHoverZone]

// In the component
protected readonly hot = signal<HTMLElement | null>(null);
```

```html
<div class="row" rubyHoverZone="button" (rubyHoverZoneChange)="hot.set($event)">
  <button>Bold</button>
  <button>Italic</button>
</div>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyHoverZone]` as rubyHoverZone | `rubyHoverZone: string = required`<br>`(rubyHoverZoneChange): HTMLElement \| null` |
<!-- api:end -->

## Options

| Member | Type | What it does |
|---|---|---|
| `rubyHoverZone` | CSS selector (required) | The candidate items inside the host. Read at each event, so a changed value applies. |
| `(rubyHoverZoneChange)` | `HTMLElement \| null` | The hot item, or null when the pointer leaves the group. Emits on change only. |
| `set(item)` | method | Sets the hot item by hand, for example to follow keyboard focus. |
| `hoverZone()` | function | The same logic without Angular, for plain DOM. |

## Patterns

```html
<!-- A hot item drives a shared highlight: a second indicator follows the pointer -->
<div class="tabs" rubyHoverZone="button" (rubyHoverZoneChange)="hot.set($event)">
  <span class="hover" [rubyIndicator]="hot()"></span>
  <button>Overview</button>
  <button>Usage</button>
</div>

<!-- Hover roster: a list of items where the hot one is shown elsewhere -->
<div class="row" rubyShape rubyHoverZone=".item" (rubyHoverZoneChange)="hovered.set($event ? +$event.dataset['i']! : null)">
  …
</div>
```

```ts
import { RubyIndicator, RubyShape } from '@reazndev/ruby-ui';
// imports: [RubyHoverZone, RubyIndicator, RubyShape]

protected readonly hovered = signal<number | null>(null);
```

## Design advice

- Keep the selector specific (`.item`, `button`) so headers, dividers and labels never become hot.
- Disabled, hidden and `aria-disabled` items are skipped on their own; don't rely on a CSS-only fix.
- Style the hot item with `[data-hot]` beside `:hover`. The shared styles already treat it as hover.
- Use one hover highlight per row: a sliding hover thumb or per-item fill, not both.

## Accessibility and motion

- Pointer only. Keyboard movement and focus belong to the items; in a toolbar or tab bar pair it
  with a roving focus group, as the hover roster does.
- The hot state is not announced. Announce changes the user needs through the item's own text or
  a live region.
- Motion rule 5: the nearest item is always hovered, and gaps stay visible. The hot item sinks
  like any hovered item.
- What lights up also reacts. In a gap beside an item that acts (a link, button, option, menu
  item, tab or tree item) the group shows the pointer cursor, and a press that starts and ends in
  the gap clicks the hot item. Separators and decorative layers count as gap.
- Content in the group that is not an item, such as an open accordion panel, a menu label or the
  current breadcrumb, is not a gap: nothing is hot while the pointer is over it.

## Gotchas

- Hit detection ignores gaps, but the visual gap stays empty. Only the hot marker moves.
- It listens to pointer moves and leaves only. If items move under a still pointer (scroll, an
  animation), the hot item updates on the next move.
- Touch pointers are ignored, so tapping does not mark an item hot.
- Removing a hovered group clears its marker without emitting another `rubyHoverZoneChange`.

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
