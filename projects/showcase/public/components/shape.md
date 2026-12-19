---
name: Shape
group: Foundations
classes: [RubyShape]
selectors: [[rubyShape]]
showcase: /shape
summary: The shape engine that draws a surface with G2 and inverted corners, for notched cards, joined items and any custom shaped element
layer: none (paint comes from rubyLayer)
related: [layer, interactive, fuse, sliding-indicator, card-and-notch-card, shape-clip]
---

# Shape

## Example structure

```text
span rubyShape rubyLayer rubyPaint
span rubyShape rubyLayer rubyPaint
div rubyShape rubyLayer
div rubyShape rubyLayer
```

`rubyShape` draws SVG outlines with G2 corners and inverted joins. Cards, notches and joined items
use it in every browser. Square controls such as checkboxes and icon buttons follow `--smooth`.
Circles and pills such as switches keep their round ends.

## Use it when / not when

- Use it for a surface that needs smooth corners or a concave cut: a card notched around a button,
  a tab joined to its panel, neighbouring boxes joined into one, a card cut around an icon badge.
- Use it on your own surfaces. Don't stack it on a library component that already draws its own.
- A box that needs no paint and no shape: plain CSS is enough.
- Paint (fill, ring, shadow) comes from [layer](layer.md); this directive only draws geometry.
- Clipping an image or video to a shape: [shape-clip](shape-clip.md).

## Quick start

```ts
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
// imports: [RubyShape, RubyLayer]
```

```html
<div class="card" rubyShape rubyLayer="1">Card</div>
<span class="pill" rubyShape rubyLayer="1" rubyPaint="control">Save</span>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyShape]` as rubyShape | `rubyShape: ShapeKind \| string \| null \| undefined = ''`<br>`rubyShapeTarget: ElementInput = null`<br>`rubyShapeTargets: readonly ElementInput[] = []` |
<!-- api:end -->

## Options

| Kind | Outline | Pass it with | CSS knobs |
|---|---|---|---|
| none (default) | Rounded rectangle with the element's own radii | nothing | `border-*-radius`, `--smooth` |
| `notchShape` | Card cut around a corner button | `rubyShapeTarget` | `--notch-gap` (6px), `--notch-shoulder` (10px) |
| `tabsShape` | Panel joined to the active tab | `rubyShapeTarget` (the tab) | `--tab-join` (10px) |
| `badgeNotchShape` | Card cut around an icon badge | `rubyShapeTarget` | `--notch-gap` (5px), `--notch-shoulder` (8px) |
| `edgeNotchShape` | Edge cut around a round button | `rubyShapeTarget` | `--notch-gap` (6px), `--notch-shoulder` (10px) |
| `groupShape` | Neighbouring boxes joined into one surface | `rubyShapeTargets` | `--join-radius` (8px), `--split-gap` (10px) |
| `bridgeShape` | Two boxes joined by a neck that can pinch off | `rubyShapeTargets` | `--neck`, `--neck-radius` |

- Kinds are functions, imported where used. For a string name (`rubyShape="notch"`), register them
  first with `provideShapeKinds({ notch: notchShape })`.
- `--smooth` sets corner smoothing: 0.6 is G2 (the theme value), 0 is plain G1 arcs.

## Patterns

```ts
import { RubyInteractive, RubyLayer, RubyShape, notchShape } from '@reazndev/ruby-ui';
// imports: [RubyShape, RubyLayer, RubyInteractive]
protected readonly notch = notchShape;
```

```html
<!-- Card notched around its corner button; the button is the target -->
<div class="notched">
  <div class="card" [rubyShape]="notch" [rubyShapeTarget]="btn" rubyLayer="1">Credits</div>
  <button #btn type="button" class="corner" rubyShape rubyInteractive rubyLayer="1" rubyPaint="control" aria-label="Add">+</button>
</div>
```

```css
.notched { position: relative; }
.card { min-height: 6rem; padding: 1rem 4rem 1rem 1rem; border-radius: var(--r-card); }
.corner {
  position: absolute;
  top: 0;
  right: 0;
  width: var(--h-lg);
  height: var(--h-lg);
  border: 0;
  border-radius: 50%;
}
```

```ts
import { ElementRef, viewChildren } from '@angular/core';
import { groupShape } from '@reazndev/ruby-ui';

protected readonly joined = groupShape;
protected readonly pills = viewChildren<ElementRef<HTMLElement>>('pill');
```

```html
<div class="group" [rubyShape]="joined" [rubyShapeTargets]="pills()" rubyLayer="1">
  <span #pill class="pill">Day</span>
  <span #pill class="pill">Week</span>
</div>
```

```ts
import { viewChild } from '@angular/core';

readonly shape = viewChild.required(RubyShape);
pinch() { this.shape().animateTo({ '--neck': -12 }); }
```

## Design advice

- Use concave cuts where two surfaces meet (a card and its corner button, a tab and its panel).
  Not on every card.
- Keep the radius in CSS (`--r-card` for cards, `--r` for pills and circles). The engine reads
  `border-*-radius`; a radius set in JS is ignored.
- Pill ends and circles stay round: keep `--r` at its pill value.
- Don't fake notches with CSS masks, `clip-path` or fillers. Use a kind.

## Accessibility and motion

- The outline is decorative: the SVG is `aria-hidden` and ignores the pointer. The element keeps its
  own role and name.
- Resizing the element or its targets redraws the outline on the next frame, batched with other
  shapes.
- Shapes with the same outline, smoothing and focus offset share a drawing. When a tab moves
  or a card resizes, the engine can reuse individual corners that stayed in place.
- Lengths set with `animateTo()` ease to each new target from their current value.
  At Instant they jump.

## Gotchas

- `--smooth` unset means 0 (G1 arcs), not the theme's 0.6. Check the theme is loaded.
- An unregistered string kind draws a rectangle and logs a warning in dev mode.
- The engine redraws on resize, not on movement. After moving a target without resizing it, call
  `redraw()` on the directive.
- Before the first draw the element shows a plain CSS background; `data-shaped` appears once drawn.
- The outline sits behind the content at z-index -1, so the element's own children need no z-index.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';

@Component({
  selector: 'app-example',
  imports: [RubyLayer, RubyShape],
  templateUrl: './example.html',
})
export class Example {}
```

```html
<span
  class="pill"
  rubyShape
  rubyLayer="1"
  rubyPaint="control"
  >Pill</span
>
<span
  class="pill sm"
  rubyShape
  rubyLayer="1"
  rubyPaint="control"
  >Small</span
>
<div
  class="rect"
  rubyShape
  rubyLayer="-1"
></div>
<div
  class="rect wide"
  rubyShape
  rubyLayer="-1"
></div>
```
