---
name: Aspect frame
group: Layout and surfaces
classes: [RuAspectFrame]
selectors: [ru-aspect-frame]
showcase: /lay-aspect-frame
summary: A box with a fixed aspect ratio that clips its media to the G2 outline, with an optional notched corner action; reach for it for photos, covers and video
layer: −1 (field) behind the media
related: [shape-clip, card-and-notch-card, bento-grid]
---

# Aspect frame

A box that holds media at a fixed ratio and clips it to the same G2 outline as the cards, with an optional notch for a corner action.

## Use it when / not when

- A photo, cover or video in a card or grid: the default frame.
- A frame with an action in its corner (open, expand): the notched frame below.
- Any other clipped element, such as a custom shaped box: [shape-clip](shape-clip.md) directly.
- A media item inside a card header or footer: put the frame in the card body.

## Quick start

```ts
import { RuAspectFrame } from '@reazndev/ruby-ui';
// imports: [RuAspectFrame]
```

```html
<ru-aspect-frame ratio="16/9">
  <img src="cover.jpg" alt="Project cover" />
</ru-aspect-frame>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-aspect-frame` | `ratio: string \| number = '7/5'`<br>from primitive: shape, shapeTarget |
<!-- api:end -->

## Options

| Input | Default | Meaning |
|---|---|---|
| `ratio` | `7/5` | CSS aspect ratio: `"16/9"`, `"1"`, `"3/4"`, or a number |
| `shape` | rect (plain G2 frame) | `notchShape` cuts the top-right corner around the action |
| `shapeTarget` | none | The action element the shape cuts around |

Two looks: the plain G2 frame (default), and a notched frame where `shape` and `shapeTarget` point at
a `ruFrameAction` element.

## Patterns

```html
<!-- Notched frame: the action sits in the cut, outside the clip -->
<ru-aspect-frame ratio="7/5" [shape]="notch" [shapeTarget]="open">
  <img src="orbs.jpg" alt="Orbs" />
  <span #open ruFrameAction>
    <button ruIconButton round variant="raised" [icon]="expand" aria-label="Open"></button>
  </span>
</ru-aspect-frame>

<!-- Video in a 16:9 frame -->
<ru-aspect-frame ratio="16/9">
  <video src="clip.mp4" controls></video>
</ru-aspect-frame>
```

In the component: `protected readonly notch = notchShape;` (imported from `@reazndev/ruby-ui`).

## Design advice

- Use 7/5 for covers in a grid, 16/9 for video, and `1` for square media.
- Put the action in the notch with a `round`, `raised` icon button, as the showcase does.
- Keep important content off the cut corner.
- The frame fills its parent's width and sets its height from the ratio.

## Accessibility and motion

- Alt text belongs on the `img` (`alt=""` for decoration). The frame adds none.
- The action is a real button, so it needs an `aria-label`.
- Until the media loads, the field (−1) paint shows. There is no spinner.
- No motion of its own. The clip follows the shape when the frame resizes, in the same frame.

## Gotchas

- The action must be marked `ruFrameAction`. The frame projects it outside the clip, so it is not cut.
- Only `img`, `video`, `picture`, `canvas` and `iframe` are sized to fill the frame. Other children are
  not stretched.
- `notchShape` cuts only the top-right corner. For another corner use `cornerNotchShape('top-left')`
  and so on, and place the action in that corner with CSS, because `ruFrameAction` is positioned
  top-right by default.
- Without a `shapeTarget` the notch draws as a plain rectangle.
