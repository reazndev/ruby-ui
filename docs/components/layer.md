---
name: Layer
group: Foundations
classes: [RubyLayer]
selectors: [[rubyLayer]]
showcase: /layers
summary: Sets the layer paint (deep, field, ground, raised) on a shaped element, so depth comes from one token set
layer: none (sets the paint of the layer it is given)
related: [shape, interactive, sliding-indicator, card-and-notch-card, button]
---

# Layer

Sets the paint for one of four layers (deep, field, ground, raised) on an element, so depth
comes from shared tokens instead of hand-picked colors.

## Use it when / not when

- Use it on every surface to say how deep it sits: a card, panel, tray or input is [-1](../terms.md#layers), the page is
  0, a menu, popover, dialog, toast, knob or primary button is +1. A -1 inside a -1 paints as -2 on
  its own.
- Pair it with [shape](shape.md) (`rubyShape`) on the same element. On its own it gives a plain CSS
  background, ring and shadow with square corners.
- Hover and press paint for a clickable element come from [interactive](interactive.md) on the same
  element.

## Quick start

```ts
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
// imports: [RubyShape, RubyLayer]
```

```html
<div class="card" rubyShape rubyLayer="-1">Card</div>
<div class="menu" rubyShape rubyLayer="1">Menu</div>
<span class="knob" rubyShape rubyLayer="1" rubyPaint="control"></span>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyLayer]` | `rubyLayer: -2 \| -1 \| 0 \| 1 = -1`<br>`rubyPaint: 'float' \| 'control' \| 'quiet' \| 'primary' = 'float'` |
<!-- api:end -->

## Options

| `rubyLayer` | Name | Use it for |
|---|---|---|
| `-2` | Deep | A [well](../terms.md#well) that must sit deeper than its context. A -1 inside a -1 gets this on its own |
| `-1` | Field | Cards, panels, trays, inputs, tracks, code blocks, drop zones |
| `0` | Ground | The page and stages |
| `1` | Raised | Floats, knobs and primary buttons (see `rubyPaint`) |

`rubyPaint` only applies at `+1`:

| `rubyPaint` | Looks like | Use it for |
|---|---|---|
| `float` (default) | Float fill | Menus, popovers, dialogs, toasts |
| `control` | Raised control [cap](../terms.md#cap) | Knobs you drag and selected toolbar toggles |
| `quiet` | Flat tint | Secondary buttons, selection thumbs and keys |
| `primary` | Ruby cap | The one brand-filled element, such as a Go chip |

## Patterns

```html
<!-- A track holding a raised knob: a recessed track is fine under a raised control -->
<div class="track" rubyShape rubyLayer="-1">
  <span class="knob" rubyShape rubyLayer="1" rubyPaint="control"></span>
</div>

<!-- A card with a field and one brand action: the field paints as -2 on its own -->
<div class="card" rubyShape rubyLayer="-1">
  <div class="field" rubyShape rubyLayer="-1">Search</div>
  <span class="chip" rubyShape rubyLayer="1" rubyPaint="primary">Go</span>
</div>

<!-- Layer from data -->
<div rubyShape [rubyLayer]="item.layer" [rubyPaint]="item.paint ?? 'float'">{{ item.name }}</div>
```

## Design advice

- Most of the screen sinks. Cards, panels and fields are -1; only floats and what you grab rise to
  +1. Nothing stacks beyond +1.
- Keep `primary` rare, one per view, like the button's primary.
- Show depth with the layer, not with extra borders or shadows.
- Use `float` for popups and `control` for knobs and thumbs.

## Accessibility and motion

- Purely visual: the directive only sets `data-layer` and `data-paint`. Nothing to announce.
- Layer changes are immediate. Hover and press color changes follow the [global speed](../terms.md#speed-and-instant); at Instant
  they are immediate too.

## Gotchas

- Always give `rubyLayer` a value. It is rounded and clamped to -2 to 1, so `2` becomes `1`.
- `rubyPaint` does nothing off `+1`; `data-paint` is only set there.
- Without `rubyShape` the element has square corners unless you set `border-radius` yourself.
