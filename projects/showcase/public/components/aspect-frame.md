---
name: Aspect frame
group: Layout and surfaces
classes: [RubyAspectFrame]
selectors: [ruby-aspect-frame]
showcase: /aspect-frame
summary: A box with a fixed aspect ratio that clips its media to the G2 outline, with an optional notched corner action; reach for it for photos, covers and video
layer: −1 (field) behind the media
related: [shape-clip, card-and-notch-card, stack-cluster-grid]
---

# Aspect frame

## Example structure

```text
ruby-aspect-frame
  img
ruby-aspect-frame
  img
  span rubyFrameAction
    button rubyIconButton
```

A box that holds media at a fixed ratio and clips it to the same G2 outline as the cards, with an optional notch for a corner action.

## Use it when / not when

- A photo, cover or video in a card or grid: the default frame.
- A frame with an action in its corner (open, expand): the notched frame below.
- Any other clipped element, such as a custom shaped box: [shape-clip](shape-clip.md) directly.
- A media item inside a card header or footer: put the frame in the card body.

## Quick start

Import `RubyAspectFrame` alone, even when you bind `shape` and `shapeTarget`.

```ts
import { RubyAspectFrame } from '@reazndev/ruby-ui/layout';
// imports: [RubyAspectFrame]
```

```html
<ruby-aspect-frame ratio="16/9">
  <img src="cover.jpg" alt="Project cover" />
</ruby-aspect-frame>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-aspect-frame` | `ratio: string \| number = '7/5'`<br>from primitive: shape, shapeTarget |
<!-- api:end -->

## Options

| Input | Default | Meaning |
|---|---|---|
| `ratio` | `7/5` | CSS aspect ratio: `"16/9"`, `"1"`, `"3/4"`, or a number |
| `shape` | rect (plain G2 frame) | `notchShape` cuts the top-right corner around the action |
| `shapeTarget` | none | The action element the shape cuts around |

Two looks: the plain G2 frame (default), and a notched frame where `shape` and `shapeTarget` point at
a `rubyFrameAction` element.

## Patterns

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyLayout } from '@reazndev/ruby-ui/effects';
import { rubyExpand } from '@reazndev/ruby-ui/icons';
// imports: [RubyButtonImports, RubyLayout]

// In the component
protected readonly expand = rubyExpand;
```

```html
<!-- Notched frame: the action sits in the cut, outside the clip -->
<ruby-aspect-frame ratio="7/5" [shape]="notch" [shapeTarget]="open">
  <img src="lake.jpg" alt="Glacier lake" />
  <span #open rubyFrameAction>
    <button rubyIconButton round variant="float" [icon]="expand" aria-label="Open"></button>
  </span>
</ruby-aspect-frame>

<!-- Changing ratio: rubyLayout animates the frame to each photo's ratio -->
<ruby-aspect-frame rubyLayout [ratio]="photo().ratio">
  <img [src]="photo().src" [alt]="photo().alt" />
</ruby-aspect-frame>

<!-- Video in a 16:9 frame -->
<ruby-aspect-frame ratio="16/9">
  <video src="clip.mp4" controls></video>
</ruby-aspect-frame>
```

In the component: `protected readonly notch = notchShape;` (imported from `@reazndev/ruby-ui`). For the
changing ratio, import `RubyLayout` from `@reazndev/ruby-ui/effects`.

## Design advice

- Use 7/5 for covers in a grid, 16/9 for video, and `1` for square media.
- Put the action in the notch with a `round`, `float` icon button, as the showcase does.
- Keep important content off the cut corner.
- The frame fills its parent's width and sets its height from the ratio.

## Accessibility and motion

- Alt text belongs on the `img` (`alt=""` for decoration). The frame adds none.
- The action is a real button, so it needs an `aria-label`.
- Until the media loads, the field (−1) paint shows. There is no spinner.
- No motion of its own. Add [`rubyLayout`](layout-transition.md) to animate a change of `ratio`: it
  tweens the width and height, so the G2 corners never stretch, and the media re-crops as it goes.
  The clip follows the shape when the frame resizes, in the same frame.
- The media itself swaps at once. To step through photos with arrows, swipes and autoplay, use the
  [carousel](carousel.md).

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-aspect-frame-radius` | Corner radius of the frame and its media | `--r-card` (20px) |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- The action must be marked `rubyFrameAction`. The frame projects it outside the clip, so it is not cut.
- Only `img`, `video`, `picture`, `canvas` and `iframe` are sized to fill the frame. Other children are
  not stretched.
- `notchShape` cuts only the top-right corner. For another corner use `cornerNotchShape('top-left')`
  and so on, and place the action in that corner with CSS, because `rubyFrameAction` is positioned
  top-right by default.
- Without a `shapeTarget` the notch draws as a plain rectangle.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyAspectFrame } from '@reazndev/ruby-ui/layout';
import { notchShape } from '@reazndev/ruby-ui';
import { rubyExpand } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports, RubyAspectFrame],
  templateUrl: './example.html',
})
export class Example {
  protected readonly notch = notchShape;
  protected readonly rubyExpand = rubyExpand;
}
```

```html
<!-- Replace demo image paths with files in your app's public folder. -->
<ruby-aspect-frame
  class="demo"
  ratio="7/5"
>
  <img
    src="media/wide-1.jpg"
    alt="Peaks above the fog"
  />
</ruby-aspect-frame>

<ruby-aspect-frame
  class="demo"
  ratio="7/5"
  [shape]="notch"
  [shapeTarget]="open"
>
  <img
    src="media/hills-after.jpg"
    alt="Valley in evening light"
  />
  <span
    #open
    rubyFrameAction
    class="act"
  >
    <button
      rubyIconButton
      round
      variant="float"
      [icon]="rubyExpand"
      aria-label="Open"
    ></button>
  </span>
</ruby-aspect-frame>
```
