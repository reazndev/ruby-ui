---
name: Layer
group: Foundations
classes: [RuLayer]
selectors: [[ruLayer]]
showcase: /layers
summary: Sets the five-layer paint (well, field, ground, raised, float) on a shaped element, so depth comes from one token set
layer: none (sets the paint of the layer it is given)
related: [shape, interactive, sliding-indicator, card-and-notch-card, button]
---

# Layer

Sets the paint for one of five layers (well, field, ground, raised, float) on an element, so depth
comes from shared tokens instead of hand-picked colors.

## Use it when / not when

- Use it on every surface to say how deep it sits: a tray is -2, an input is -1, a card or control
  is +1, a menu, popover, dialog or toast is +2.
- Pair it with [shape](shape.md) (`ruShape`) on the same element. On its own it gives a plain CSS
  background, ring and shadow with square corners.
- Hover and press paint for a clickable element come from [interactive](interactive.md) on the same
  element.

## Quick start

```ts
import { RuLayer, RuShape } from '@reazndev/ruby-ui';
// imports: [RuShape, RuLayer]
```

```html
<div class="card" ruShape ruLayer="1">Card</div>
<button class="pill" ruShape ruInteractive ruLayer="1" ruPaint="control">Save</button>
<div class="tray" ruShape ruLayer="-2">…</div>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[ruLayer]` | `ruLayer: -2 \| -1 \| 0 \| 1 \| 2 = required`<br>`ruPaint: 'surface' \| 'control' \| 'primary' = 'surface'` |
<!-- api:end -->

## Options

| `ruLayer` | Name | Use it for |
|---|---|---|
| `-2` | Well | Trays, toolbars, code blocks, drop zones |
| `-1` | Field | Inputs, tracks, selected toggles |
| `0` | Ground | The page and stages |
| `1` | Raised | Cards, panels and controls (see `ruPaint`) |
| `2` | Float | Menus, popovers, dialogs, toasts |

`ruPaint` only applies at `+1`:

| `ruPaint` | Looks like | Use it for |
|---|---|---|
| `surface` (default) | Card fill | Cards and panels |
| `control` | Raised control cap | Chips, raised toggles, thumbs and buttons |
| `primary` | Ruby cap | The one brand-filled element, such as a Go chip |

## Patterns

```html
<!-- A tray holding raised chips: a recessed tray is fine under raised controls -->
<div class="tray" ruShape ruLayer="-2">
  <span class="chip" ruShape ruLayer="1" ruPaint="control">Day</span>
  <span class="chip" ruShape ruLayer="1" ruPaint="control">Week</span>
</div>

<!-- A card with a field and one brand action -->
<div class="card" ruShape ruLayer="1">
  <div class="field" ruShape ruLayer="-1">Search</div>
  <span class="chip" ruShape ruLayer="1" ruPaint="primary">Go</span>
</div>

<!-- Layer from data -->
<div ruShape [ruLayer]="item.layer" [ruPaint]="item.paint ?? 'surface'">…</div>
```

## Design advice

- Step one layer at a time. A +1 card may hold -1 fields, -2 trays and +1 controls. Don't put +1 on
  +1 without a step between.
- Keep `primary` rare, one per view, like the button's primary.
- Show depth with the layer, not with extra borders or shadows.
- Use `surface` for a card and `control` for anything clickable inside it.

## Accessibility and motion

- Purely visual: the directive only sets `data-layer` and `data-paint`. Nothing to announce.
- Layer changes are immediate. Hover and press color changes follow the global speed; at Instant
  they are immediate too.

## Gotchas

- `ruLayer` is required. The value is rounded and clamped to -2 to 2, so `3` becomes `2`.
- `ruPaint` does nothing off `+1`; `data-paint` is only set there.
- Without `ruShape` the element has square corners unless you set `border-radius` yourself.
