---
name: Dither
group: Pixel effects
classes: [RubyDither]
selectors: [[rubyDither]]
showcase: /dither
summary: A directive that dithers the image, video or canvas inside its host down to a 2 to 4 token palette; use it for pixel-art treatment of a picture or a backdrop, not for a picture that must stay clear
layer: none
related: [ascii, shaders, gradient, video-source, image]
---

# Dither

## Example structure

```text
ruby-aspect-frame
  figure rubyDither
    img
ruby-aspect-frame
  figure rubyDither
    img
  span rubyFrameAction
    button rubyIconButton
```

A directive that turns the media inside a host into a dithered picture of 2 to 4 colors taken from
the theme tokens.

## Use it when / not when

- Use it for a picture as art: a hero image, an empty-state illustration, a card thumbnail, a
  backdrop with a [gradient](gradient.md) behind it.
- A picture people must read in detail (a product photo, a face, a document scan): use the picture
  as it is with [image](image.md).
- Characters instead of dots: [ascii](ascii.md). Halftone, pixelate or CRT: [shaders](shaders.md).
- Generated character art with no picture: [ascii-art](ascii-art.md).

## Quick start

```ts
import { RubyDither } from '@reazndev/ruby-ui/pixel';
// imports: [RubyDither]
```

```html
<!-- Give the figure a size, and let the media fill it (see Patterns) -->
<figure rubyDither class="fill">
  <img src="lake.jpg" alt="Boat on a glacier lake" width="960" height="640" />
</figure>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyDither]` as rubyDither | `rubyDither: 'bayer2' \| 'bayer4' \| 'bayer8' \| 'blue-noise' \| 'floyd-steinberg' \| 'atkinson' = 'atkinson'`<br>`palette = ['--page', '--gray-600', '--ruby-700', '--fg']`<br>`pixel: number = 2`<br>`trigger: 'none' \| 'view' \| 'hover' \| 'scroll' = 'hover'` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
|---|---|---|
| `rubyDither` (the algorithm, as the attribute value) | `atkinson` (default) and `floyd-steinberg`: error diffusion, where the dots follow the picture's detail. `bayer2`, `bayer4`, `bayer8`: a regular threshold pattern; a bigger number is a bigger repeat. `blue-noise`: a non-repeating pattern | Atkinson for most pictures; a Bayer pattern for a deliberate retro look |
| `palette` | 2 to 4 tokens or CSS colors; sorted dark to light when drawn | 2 tones for bold art, 3 for a calm one, 4 by default |
| `pixel` | Dither pixel size in CSS px, default 2 | 1 to 2 for detail, 3 or more for chunky art |
| `trigger` | `hover` (default): dithered at rest; the pointer wipes the effect away from where it enters, and it returns from where the pointer leaves. `view`: comes in the first time it scrolls into view. `scroll`: clean at the center of the viewport, dithered toward the edges. `none`: always on | `view` for heroes, `scroll` for long pages, `hover` for cards, `none` for static art |

- `replay()` plays the `view` entrance again. Get the directive with `#ref="rubyDither"`.

## Patterns

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyGradient } from '@reazndev/ruby-ui/gradient';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';
// imports: [RubyButtonImports, RubyGradient]

// In the component
protected readonly replayIcon = rubyRotateCcw;
```

```html
<!-- Hero image, comes in on view, with a replay button (imports RubyIconButton; replayIcon = rubyRotateCcw) -->
<figure rubyDither="bayer4" trigger="view" pixel="3" [palette]="threeTone" #dither="rubyDither" class="fill">
  <img src="valley.jpg" alt="Valley in evening light" width="960" height="640" />
</figure>
<button rubyIconButton round variant="float" [icon]="replayIcon" aria-label="Replay" (click)="dither.replay()"></button>

<!-- Backdrop: a gradient as the source, dithered to the theme -->
<div class="fx fill" rubyDither [palette]="ditherPalette">
  <canvas rubyGradient [resolution]="0.5" [grain]="0"></canvas>
</div>
```

```css
/* The media fills its host; the host has a size from its parent */
.fill { position: absolute; inset: 0; margin: 0; }
.fill > img, .fill > video { display: block; width: 100%; height: 100%; object-fit: cover; }
```

```ts
readonly threeTone = ['--page', '--ruby-700', '--fg'];
readonly ditherPalette = ['--page', '--ruby-deep', '--ruby-700', '--ruby-bright'];
```

## Design advice

- Use 3 or 4 tones for art and 2 for a bold poster. More than 4 is not used.
- Use theme tokens in the palette, never hex, so the picture follows the theme in both modes.
- Order does not matter; the palette is sorted dark to light when drawn.
- Don't dither a picture that carries information. Text inside it gets hard to read at larger pixel sizes.
- Give a hero `view` and a long page `scroll`. Use `hover` on a card: dithered at rest, clean under the pointer.
- Keep the picture's aspect ratio with the host, and crop with `object-fit: cover`.

## Accessibility and motion

- The effect is visual only. The media stays in the DOM, so its `alt` is what a screen reader
  hears. Write a real `alt` for art that means something; `alt=""` for decoration.
- `hover` needs a pointer. Do not rely on it for anything a keyboard or touch user must see.
- The `view` entrance and the hover wipe animate on the global speed. At Instant the effect draws
  one still frame.
- The effect stops drawing when it is off screen.

## Gotchas

- For media on another origin, set `crossorigin="anonymous"` before `src` and allow your site in the server's `Access-Control-Allow-Origin` header. If the browser blocks pixel access, the original media stays visible.

- The media must be a direct child of the host (`img`, `video` or `canvas`). A wrapper around it
  is not found and nothing is dithered.
- The host needs a size. A figure with no height shows nothing.
- A palette with fewer than 2 entries falls back to the default palette.
- Only the first 4 palette entries are used.
- `replay()` only plays the `view` entrance; it does nothing for other triggers.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyAspectFrame } from '@reazndev/ruby-ui/layout';
import { RubyDither } from '@reazndev/ruby-ui/pixel';
import { notchShape } from '@reazndev/ruby-ui';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';

const DEMO = {
  lake: 'media/lake-after.jpg',
  peak: 'sig/cover-3.jpg',
  valley: 'media/hills-after.jpg',
  grass: 'demo/pixel-grass.jpg',
  loop: 'media/fog-loop.webm',
} as const;

const NOTCH = notchShape;

const REPLAY_ICON = rubyRotateCcw;

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports, RubyAspectFrame, RubyDither],
  templateUrl: './example.html',
})
export class Example {
  protected readonly demo = DEMO;
  protected readonly notch = NOTCH;
  protected readonly replayIcon = REPLAY_ICON;
  protected readonly threeTone = ['--page', '--ruby-700', '--fg'];
}
```

```html
<!-- Replace demo image paths with files in your app's public folder. -->
<ruby-aspect-frame ratio="1">
  <figure
    class="px-media"
    rubyDither
  >
    <img
      [src]="demo.peak"
      alt="Snow peak at dusk"
      width="720"
      height="900"
    />
  </figure>
</ruby-aspect-frame>

<ruby-aspect-frame
  ratio="3/2"
  [shape]="notch"
  [shapeTarget]="replayButton"
>
  <figure
    class="px-media"
    rubyDither="bayer4"
    trigger="view"
    pixel="3"
    [palette]="threeTone"
    #bayer="rubyDither"
  >
    <img
      [src]="demo.lake"
      alt="Boat on a glacier lake"
      width="960"
      height="640"
    />
  </figure>
  <span
    #replayButton
    rubyFrameAction
    class="px-replay"
  >
    <button
      rubyIconButton
      round
      variant="float"
      [icon]="replayIcon"
      aria-label="Replay"
      (click)="bayer.replay()"
    ></button>
  </span>
</ruby-aspect-frame>
```
