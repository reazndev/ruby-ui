---
name: Surface and well
group: Layout and surfaces
classes: [RubySurface]
selectors: [[rubySurface]]
showcase: /surface
summary: A box drawn on any of the four layers, plus the sunken well for trays and drop zones; reach for it when no component fits
layer: −2 to +1
related: [card-and-notch-card, aspect-frame, stack-cluster-grid, scroll-area]
---

# Surface and well

## Example structure

```text
div rubySurface
  b
  span
```

A layered box drawn by the shape engine with G2 corners. Set `rubySurface="-1"` to make a well.

## Use it when / not when

- Use `rubySurface` for a custom panel or tile that no component covers, on the layer it belongs to.
- Use a well for a tray that groups controls, a code or preview area, or an empty drop target.
- A panel with a header, footer or corner action: [card-and-notch-card](card-and-notch-card.md).
- Spacing items without a box: [stack-cluster-grid](stack-cluster-grid.md).
- A photo or video in a shaped box: [aspect-frame](aspect-frame.md) or [shape-clip](shape-clip.md).

## Quick start

Import `RubySurface` alone. Angular resolves its shape and layer directives through the layout entry point.

```ts
import { RubySurface } from '@reazndev/ruby-ui/layout';
// imports: [RubySurface]
```

```html
<div [rubySurface]="-1" class="panel">Panel</div>
<div rubySurface="-1" class="drop">Drop files here</div>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubySurface]` | from primitive: shape, shapeTarget, rubySurface, paint |
<!-- api:end -->

## Options

`rubySurface` takes the layer, −2 to +1. `paint` only applies on +1.

| `paint` | Looks like | Use it for |
|---|---|---|
| `float` (default) | Float fill | Popovers and other floating panels |
| `control` | Raised control cap | Knobs and thumbs |
| `primary` | Ruby fill | One highlighted surface; set the text to `--pri-fg` yourself |

A well inside a −1 surface steps down to −2 automatically. Set the padding in CSS.

## Patterns

```ts
import { RubyIcon, rubyUpload } from '@reazndev/ruby-ui/icons';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
// imports: [RubyIcon, RubyButtonImports]

// In the component
protected readonly upload = rubyUpload;
```

```html
<!-- Tray of controls: the tray is -1, the ghost buttons paint on hover -->
<div rubySurface="-1" class="tray">
  <button rubyButton variant="ghost">Bold</button>
  <button rubyButton variant="ghost">Italic</button>
</div>

<!-- Drop target: a well with an icon and a label -->
<div rubySurface="-1" class="drop">
  <ruby-icon [icon]="upload" />
  <span>Drop files</span>
</div>

<!-- Custom popover panel on +1 -->
<div [rubySurface]="1" class="popover">…</div>
```

Set your own layout in CSS: `.tray { display: flex; padding: 6px; gap: 4px; border-radius: var(--r); }`.

## Design advice

- Pick the layer by meaning: −1 for cards, panels and what holds controls, ground for the page,
  +1 for popovers and dialogs.
- A raised knob inside a well is the intended pairing. A −1 inside a −1 steps down to −2 on its own.
- Paint comes from the layer tokens. Don't override a surface's background or shadow in CSS; change
  the token in [design.md](../design.md).
- The surface only sets `display: block` and its radius. Give it your own flex or grid class.

## Accessibility and motion

- A surface is a plain box with no role. For a clickable panel use
  [card](card-and-notch-card.md) with `interactive`, or a real button.
- Nothing animates on its own. Hover and press paint only applies to an interactive element that
  also has a layer, as the card does.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-surface-radius` | Corner radius of the surface or well | `--r-card` (20px) |

A well is a surface on layer −1, so the same variable shapes both. Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- A bare `rubySurface` attribute (no value) is layer 0, not an error. Always bind the layer.
- `paint` is ignored on every layer except +1.
- The default radius is `--r-card`. Use `--r` for a pill tray.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubySurface } from '@reazndev/ruby-ui/layout';

@Component({
  selector: 'app-example',
  imports: [RubySurface],
  templateUrl: './example.html',
})
export class Example {
  protected readonly layers = [
    { n: -2, name: 'Well in a card' },
    { n: -1, name: 'Card' },
    { n: 0, name: 'Ground' },
    { n: 1, name: 'Float' },
  ];
}
```

```html
@for (l of layers; track l.n) {
  <div
    class="tile"
    [rubySurface]="l.n"
  >
    <b>{{ l.n > 0 ? '+' + l.n : l.n }}</b>
    <span class="s">{{ l.name }}</span>
  </div>
}
```
