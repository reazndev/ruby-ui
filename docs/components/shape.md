---
name: Shape
group: Foundations
classes: [RuShape]
selectors: [[ruShape]]
showcase: /shape
summary: The shape engine that draws a surface with G2 and inverted corners, for notched cards, joined items and any custom shaped element
layer: none (paint comes from ruLayer)
related: [layer, interactive, fuse, sliding-indicator, card-and-notch-card, shape-clip]
---

# Shape

The shape engine behind every shaped element: `ruShape` draws one SVG outline with G2 corners and
inverted (concave) joins, so cards, notches and joined items look the same in every browser.

## Use it when / not when

- Use it for a surface that needs smooth corners or a concave cut: a card notched around a button,
  a tab joined to its panel, neighbouring boxes joined into one, a card cut around an icon badge.
- Use it on your own surfaces. Don't stack it on a library component that already draws its own.
- A box that needs no paint and no shape: plain CSS is enough.
- Paint (fill, ring, shadow) comes from [layer](layer.md); this directive only draws geometry.
- Clipping an image or video to a shape: [shape-clip](shape-clip.md).

## Quick start

```ts
import { RuLayer, RuShape } from '@reazndev/ruby-ui';
// imports: [RuShape, RuLayer]
```

```html
<div class="card" ruShape ruLayer="1">Card</div>
<span class="pill" ruShape ruLayer="1" ruPaint="control">Save</span>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[ruShape]` as ruShape | `ruShape: ShapeKind \| string \| null \| undefined = ''`<br>`ruShapeTarget: ElementInput = null`<br>`ruShapeTargets: readonly ElementInput[] = []` |
<!-- api:end -->

## Options

| Kind | Outline | Pass it with | CSS knobs |
|---|---|---|---|
| none (default) | Rounded rectangle with the element's own radii | nothing | `border-*-radius`, `--smooth` |
| `notchShape` | Card cut around a corner button | `ruShapeTarget` | `--notch-gap` (6px), `--notch-shoulder` (10px) |
| `tabsShape` | Panel joined to the active tab | `ruShapeTarget` (the tab) | `--tab-join` (10px) |
| `badgeNotchShape` | Card cut around an icon badge | `ruShapeTarget` | `--notch-gap` (5px), `--notch-shoulder` (8px) |
| `edgeNotchShape` | Edge cut around a round button | `ruShapeTarget` | `--notch-gap` (6px), `--notch-shoulder` (10px) |
| `groupShape` | Neighbouring boxes joined into one surface | `ruShapeTargets` | `--join-radius` (8px), `--split-gap` (10px) |
| `bridgeShape` | Two boxes joined by a neck that can pinch off | `ruShapeTargets` | `--neck`, `--neck-radius` |

- Kinds are functions, imported where used. For a string name (`ruShape="notch"`), register them
  first with `provideShapeKinds({ notch: notchShape })`.
- `--smooth` sets corner smoothing: 0.6 is G2 (the theme value), 0 is plain G1 arcs.

## Patterns

```ts
import { RuInteractive, RuLayer, RuShape, notchShape } from '@reazndev/ruby-ui';
// imports: [RuShape, RuLayer, RuInteractive]
protected readonly notch = notchShape;
```

```html
<!-- Card notched around its corner button; the button is the target -->
<div class="card" [ruShape]="notch" [ruShapeTarget]="btn" ruLayer="1">Credits</div>
<button #btn class="corner" ruShape ruInteractive ruLayer="1" ruPaint="control" aria-label="Add">+</button>
```

```ts
// Joined group: the pills share one surface with concave joins where they step
protected readonly joined = groupShape;
protected readonly pills = viewChildren<ElementRef<HTMLElement>>('pill');
```

```html
<div class="group" [ruShape]="joined" [ruShapeTargets]="pills()" ruLayer="1">
  <span #pill class="pill">Day</span>
  <span #pill class="pill">Week</span>
</div>
```

```ts
// Animate a kind's length: the bridge pinches off with a bounce
readonly shape = viewChild.required(RuShape);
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
- Lengths set with `animateTo()` spring to their new value and keep their velocity when retargeted.
  At Instant they jump.

## Gotchas

- `--smooth` unset means 0 (G1 arcs), not the theme's 0.6. Check the theme is loaded.
- An unregistered string kind draws a rectangle and logs a warning in dev mode.
- The engine redraws on resize, not on movement. After moving a target without resizing it, call
  `redraw()` on the directive.
- Before the first draw the element shows a plain CSS background; `data-shaped` appears once drawn.
- The outline sits behind the content at z-index -1, so the element's own children need no z-index.
