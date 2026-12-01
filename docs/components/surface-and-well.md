---
name: Surface and well
group: Layout and surfaces
classes: [RuSurface, RuWell]
selectors: [[ruSurface], [ruWell], ru-well]
showcase: /lay-surface
summary: A box drawn on any of the five layers, plus the sunken well for trays and drop zones; reach for it when no component fits
layer: −2 to +2 for `ruSurface` (you set it); `ruWell` is −2
related: [card-and-notch-card, aspect-frame, stack-cluster-grid, scroll-area]
---

# Surface and well

A layered box drawn by the shape engine with G2 corners. `ruSurface` puts it on any layer, `ruWell` is the sunken tray.

## Use it when / not when

- Use `ruSurface` for a custom panel or tile that no component covers, on the layer it belongs to.
- Use `ruWell` for a tray that groups controls, a code or preview area, or an empty drop target.
- A panel with a header, footer or corner action: [card-and-notch-card](card-and-notch-card.md).
- Spacing items without a box: [stack-cluster-grid](stack-cluster-grid.md).
- A photo or video in a shaped box: [aspect-frame](aspect-frame.md) or [shape-clip](shape-clip.md).

## Quick start

```ts
import { RuSurface, RuWell } from '@reazndev/ruby-ui';
// imports: [RuSurface, RuWell]
```

```html
<div [ruSurface]="1" class="panel">Raised panel</div>
<div ruWell class="drop">Drop files here</div>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[ruSurface]` (RuSurface) | from primitive: ruSurface, paint, shape, shapeTarget |
| `[ruWell], ru-well` (RuWell) | from primitive: shape, shapeTarget |
<!-- api:end -->

## Options

`ruSurface` takes the layer, −2 to +2. `paint` only applies on +1.

| `paint` | Looks like | Use it for |
|---|---|---|
| `surface` (default) | Card and panel cap | Panels and cards |
| `control` | Raised control cap | Raised controls that sit on +1 |
| `primary` | Ruby fill | One highlighted surface; set the text to `--pri-fg` yourself |

`ruWell` has no inputs. It is always −2 with 6px padding.

## Patterns

```html
<!-- Tray of raised controls: the tray is -2, the buttons sit on +1 -->
<div ruWell class="tray">
  <button ruButton variant="raised">Bold</button>
  <button ruButton variant="raised">Italic</button>
</div>

<!-- Drop target: a well with an icon and a label -->
<div ruWell class="drop">
  <ru-icon [icon]="upload" />
  <span>Drop files</span>
</div>

<!-- Custom popover panel on the float layer -->
<div [ruSurface]="2" class="popover">…</div>
```

Set your own layout in CSS: `.tray { display: flex; gap: 4px; border-radius: var(--r); }`.

## Design advice

- Pick the layer by meaning: well for what holds controls, ground for the page, raised for cards,
  float for popovers and dialogs.
- A raised control inside a well is the intended pairing. A raised card on a raised card is not.
- Paint comes from the layer tokens. Don't override a surface's background or shadow in CSS; change
  the token in [design.md](../design.md).
- The surface only sets `display: block` and its radius. Give it your own flex or grid class.

## Accessibility and motion

- A surface is a plain box with no role. For a clickable panel use
  [card](card-and-notch-card.md) with `interactive`, or a real button.
- Nothing animates on its own. Hover and press paint only applies to an interactive element that
  also has a layer, as the card does.

## Gotchas

- A bare `ruSurface` attribute (no value) is layer 0, not an error. Always bind the layer.
- `paint` is ignored on every layer except +1.
- The well's 6px padding and `--r-card` radius are defaults. Override them in CSS for a pill tray.
