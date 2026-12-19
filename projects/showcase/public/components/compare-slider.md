---
name: Compare slider
group: Media
classes: [RubyCompare, RubyBefore, RubyAfter]
selectors: [ruby-compare, [rubyBefore], [rubyAfter]]
showcase: /compare-slider
summary: Two images on one frame split by a draggable handle, for before and after comparisons; use it when the difference is only visible side by side
layer: +1 (the handle)
related: [image, slider, lightbox, expand-gallery, carousel]
---

# Compare slider

## Example structure

```text
div
  ruby-compare
    img rubyBefore
    img rubyAfter
  span
```

Two images on one frame, split by a handle the user drags, clicks or moves with the keyboard.

## Use it when / not when

- Use it for before and after of one picture: colour grade, retouch, render against photo, old against new.
- Two images to choose between with no shared subject: a grid of [image](image.md) is clearer.
- A number to pick: [slider](slider.md).
- Several pairs to flip through: [carousel](carousel.md).
- Photos that open full screen: [lightbox](lightbox.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyCompareImports } from '@reazndev/ruby-ui/media';
// imports: [RubyCompareImports]
protected readonly split = signal(50);
```

```html
<ruby-compare label="Colour grade" [(value)]="split">
  <img rubyBefore src="raw.jpg" alt="Before: flat grey" />
  <img rubyAfter src="graded.jpg" alt="After: graded" />
</ruby-compare>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-compare` (RubyCompare) | `label: string = 'Compare'`<br>`ratio: string \| number = '3/2'`<br>`[(value)]: number = 50` |
| `[rubyBefore]` (RubyBefore) | – |
| `[rubyAfter]` (RubyAfter) | – |
<!-- api:end -->

## Options

| Input | Default | Use it for |
|---|---|---|
| `value` | `50` | How much of the before image shows, 0 to 100. Two-way with `[(value)]`. |
| `ratio` | `'3/2'` | The frame's aspect ratio. Both images fill it. |
| `label` | `'Compare'` | The handle's accessible name. Set it to say what is compared. |

## Patterns

```html
<!-- Square frame, before image ends at 30% -->
<ruby-compare ratio="1" label="Focus" [value]="30">
  <img rubyBefore src="before.jpg" alt="Before: soft" />
  <img rubyAfter src="after.jpg" alt="After: sharp" />
</ruby-compare>

<!-- Caption under the frame, outside the component -->
<ruby-compare label="Colour grade" [(value)]="split">
  <img rubyBefore src="raw.jpg" alt="Before: flat grey" />
  <img rubyAfter src="graded.jpg" alt="After: graded" />
</ruby-compare>
<span>{{ split() }}% before</span>
```

## Design advice

- Use the same subject, crop and angle on both sides. Different framing defeats the comparison.
- Start at 50 unless one side matters more. The showcase starts a grade at 40 to show more of the result.
- Keep the caption outside the frame. The frame is the photo; the handle is the only control.
- Pick a ratio that matches the photos. The images fill the frame, so a mismatch crops or stretches them.

## Accessibility and motion

- The handle is an ng-primitives slider: arrow keys move it, Home and End go to the ends.
- Set `label` on the handle. The default "Compare" says nothing about the photos.
- Both images need `alt`; the before and after are both in the reading order.
- Pointer: drag anywhere on the photo. On touch, tap to move the split or drag sideways to follow your finger. Swiping vertically on the photo scrolls the page without moving the split.
- Motion: a click or key press glides the split with ease-out, retargeted mid-glide without a jump. Dragging follows the pointer exactly. The notch around the handle follows it. At Instant it jumps.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-compare-slider-radius` | Corner radius of the frame; the G2 shape follows it | `--r-card` (20px) |
| `--ruby-compare-slider-gap` | Gap between the two tiles, where the handle sits | 8px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `value` is a percentage of the before image (0 to 100), not a fraction.
- Both `rubyBefore` and `rubyAfter` are needed; a missing side leaves an empty half.
- `ratio` is a CSS aspect ratio. `"1"`, `"4/5"` and `"3/2"` all work.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyCompareImports } from '@reazndev/ruby-ui/media';

@Component({
  selector: 'app-example',
  imports: [RubyCompareImports],
  templateUrl: './example.html',
})
export class Example {
  protected readonly split = signal(40);
}
```

```html
<!-- Replace demo image paths with files in your app's public folder. -->
<div class="col">
  <ruby-compare
    class="demo"
    label="Colour grade"
    [(value)]="split"
  >
    <img
      rubyBefore
      src="media/lake-before.jpg"
      alt="Before: flat grey"
    />
    <img
      rubyAfter
      src="media/lake-after.jpg"
      alt="After: graded"
    />
  </ruby-compare>
  <span class="s">{{ split() }}% before</span>
</div>
```
