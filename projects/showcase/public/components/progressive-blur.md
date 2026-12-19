---
name: Progressive blur
group: Effects
classes: [RubyProgressiveBlur]
selectors: [ruby-progressive-blur]
showcase: /progressive-blur
summary: A backdrop blur that deepens toward one edge of a scroll area or section, so content fades out under a bar or edge without a hard line
layer: none
related: [scroll-area, scroll-fade]
---
# Progressive blur

## Example structure

```text
div
  div
    div rubyShape rubyLayer
      b
      span
  ruby-progressive-blur
  ruby-progressive-blur
```

Stacks six backdrop blurs, each masked to its own band, so the blur grows smoothly toward one edge
of its positioned parent.

## Use it when / not when

- Content that scrolls under a sticky top or bottom bar.
- The edges of a scroll area, where more content hides: [scroll-area](scroll-area.md) uses it.
- A fade on the edge of a carousel or horizontal row.
- A plain fade with nothing behind it: use a gradient.
- Edges where content must stay readable: the blur hides detail.

## Quick start

```ts
import { RubyProgressiveBlur } from '@reazndev/ruby-ui/effects';
// imports: [RubyProgressiveBlur]
```

```html
<div class="frame">
  <div class="scroll" tabindex="0">…</div>
  <ruby-progressive-blur side="bottom" [blur]="12" />
</div>
```

The `.frame` parent must be positioned (`position: relative`) and sized. The blur layer is absolutely
positioned inside it.

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-progressive-blur` | `side: 'top' \| 'bottom' \| 'left' \| 'right' = 'bottom'`<br>`blur: number = 12` |
<!-- api:end -->

## Options

| Input | Use it for |
|---|---|
| `side` | The edge the blur grows toward: `bottom` (default), `top`, `left`, `right`. |
| `blur` | Strongest blur, at the edge, in px. Default 12. The showcase offers 6, 12 and 20; the scroll area uses 6. |

## Patterns

```html
<!-- Top and bottom of a vertical scroller -->
<div class="frame">
  <div class="scroll" tabindex="0">…</div>
  <ruby-progressive-blur side="top" [blur]="12" />
  <ruby-progressive-blur side="bottom" [blur]="12" />
</div>

<!-- A short band under a sticky header -->
<ruby-progressive-blur side="top" [blur]="8" style="--ruby-blur-size: 56px" />
```

## Design advice

- Use one blur per edge that content scrolls under. A vertical scroller takes top and bottom.
- Start with the default band. Shrink it when the blurred part hides content the user still reads.
- Keep interactive controls out of the band. A blurred button is harder to find and to aim at.
- Keep the blur subtle: 6 px at a scroll edge, up to 20 px for a strong fade.

## Accessibility and motion

- The layer is `aria-hidden` and does not take pointer events. It does not block clicks or the
  screen reader.
- The blur is static. It does not animate, so it adds no motion of its own.
- Content under the band stays focusable and readable; only its legibility drops.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-blur-size` | Size of the blurred band, from its edge | 30% of the parent |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- It blurs what is behind it. Place it after the scrolling content in the DOM, inside the same
  positioned parent.
- With nothing behind the layer, it has no visible effect.
- Its band is a percentage of the parent, so the parent needs a height.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyProgressiveBlur } from '@reazndev/ruby-ui/effects';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';

@Component({
  selector: 'app-example',
  imports: [RubyProgressiveBlur, RubyLayer, RubyShape],
  templateUrl: './example.html',
})
export class Example {
  protected readonly items = [
    ['Tokens', 'Four layers, two themes'],
    ['Shape engine', 'G2 corners, inverted notches'],
    ['Motion', 'One global speed'],
    ['Icons', 'Morph any icon into any other'],
    ['Effects', 'Sliding numbers and more'],
    ['Toasts', 'Swipe to dismiss'],
  ];
}
```

```html
<div class="frame">
  <div
    class="scroll"
    tabindex="0"
    aria-label="Changelog"
  >
    @for (item of items; track $index) {
      <div
        class="fx-card row"
        rubyShape
        rubyLayer="-1"
      >
        <b>{{ item[0] }}</b>
        <span class="fx-muted">{{ item[1] }}</span>
      </div>
    }
  </div>
  <ruby-progressive-blur
    side="top"
    [blur]="12"
  />
  <ruby-progressive-blur
    side="bottom"
    [blur]="12"
  />
</div>
```
