---
name: Living ASCII
group: Pixel effects
classes: [RubyLivingAscii]
selectors: [[rubyLivingAscii]]
showcase: /living-ascii
summary: A directive that rebuilds the still picture inside its host as swaying strands and draws them as stroke glyphs that turn with the strands; use it for grass, fur, hair or reeds, not for hard-edged subjects
layer: none
related: [ascii, shaders, dither]
---

# Living ASCII

## Example structure

```text
ruby-aspect-frame
  figure rubyLivingAscii
    img
ruby-aspect-frame
  figure rubyLivingAscii
    img
```

A directive that brings a still picture to life. It reads which way the picture's texture runs,
rebuilds it as thousands of strands that sway in a seamless 12-second loop, then draws each 5×7
cell as a stroke glyph turned to the strands under it. Up close it is moving characters; from a
step back it is wind through grass.

Ported from [living-ascii](https://github.com/yusen-dev/living-ascii) by Yusen (MIT), from three.js to
the raw WebGL2 the other pixel effects use. The showcase grass picture comes from the same repo.

## Use it when / not when

- Use it for a picture made of fine strokes that run one way: grass, wheat, fur, hair, reeds,
  brush-stroke paintings, wind-swept water. A hero or an empty-state backdrop.
- Hard-edged subjects (buildings, faces, text, a product shot): the strands smear their outlines.
  Use [ascii](ascii.md) for characters, or [image](image.md) for a clear picture.
- A treated picture without motion: [shaders](shaders.md) or [dither](dither.md).

## Quick start

```ts
import { RubyLivingAscii } from '@reazndev/ruby-ui/pixel';
// imports: [RubyLivingAscii]
```

```html
<!-- Give the figure a size, and let the image fill it (see Dither, Patterns) -->
<figure rubyLivingAscii class="fill">
  <img src="meadow.jpg" alt="A meadow of tall grass" width="640" height="1050" />
</figure>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyLivingAscii]` | `rubyLivingAscii = 'ascii'`<br>`wind = 'auto'`<br>`sway: number = 1`<br>`pointer: boolean = true` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
|---|---|---|
| `rubyLivingAscii` (the mode, as the attribute value) | `ascii` (default): stroke glyphs. `strands`: the swaying strands alone, graded like film | `strands` when the picture should stay a picture |
| `wind` | `auto` (default): follows the texture's own main direction. Or degrees: 0 blows right, 90 up | Degrees when the texture has no clear direction, or for a set mood |
| `sway` | 1 (default) is the tuned amount. 0 holds the strands at rest; 2 is a gale | 0.5 to 0.8 for a calm backdrop behind content |
| `pointer` | `true` (default): the pointer brushes through the strands, which lean along its motion and away from it at rest | `[pointer]="false"` for a still backdrop |

## Patterns

```html
<!-- Calm hero: lighter sway, wind set by hand -->
<figure rubyLivingAscii wind="20" sway="0.6" [pointer]="false" class="fill">
  <img src="valley.jpg" alt="Valley in evening light" width="960" height="640" />
</figure>

<!-- The strands without the glyph layer -->
<figure rubyLivingAscii="strands" class="fill">
  <img src="meadow.jpg" alt="A meadow of tall grass" width="640" height="1050" />
</figure>
```

## Design advice

- Pick pictures with a clear grain. The effect reads the texture's direction; a flat or busy picture
  gives strands that point every way, and the glyphs fall back to plain density characters.
- Keep it to one per page. It is the loudest motion in the library and pulls the eye from everything
  else.
- Keep type off it. Moving strokes under text make the text hard to read.
- Lower `sway` behind content and keep the default for a piece that stands on its own.

## Accessibility and motion

- The effect is visual only. The image stays in the DOM, so its `alt` is what a screen reader hears.
- Motion follows the global speed. At Instant the effect draws one still frame, and the pointer
  bends the strands without easing.
- The effect stops drawing when it is off screen or the tab is hidden.
- The pointer brush is decoration; nothing depends on it, so keyboard and touch users miss nothing.

## Gotchas

- For media on another origin, set `crossorigin="anonymous"` before `src` and allow your site in the server's `Access-Control-Allow-Origin` header. If the browser blocks pixel access, the original media stays visible.

- The original picture stays visible if WebGL2 is unavailable or the browser reports a major performance penalty, such as software rendering.
- The image must be a direct child of the host, and the host needs a size, as for the other pixel
  effects.
- A cross-origin image without CORS headers cannot be read: the strands then follow the wind with
  no texture direction, and the browser may refuse the image texture altogether. Serve the image
  from the same origin or with `crossorigin`.
- The picture is analysed once when it loads (a few milliseconds). A video works, but the strands
  keep the direction read from its first frame; only their colors follow the video.
- Glyphs are a fixed 5×7 grid of whole device pixels, so they stay crisp; the grid does not scale
  with an input. On a very large host the effect draws many strands (about 0.08 per CSS pixel²).
- Each host is one WebGL context. Browsers keep about 16, so don't put a grid of them on one page.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyAspectFrame } from '@reazndev/ruby-ui/layout';
import { RubyLivingAscii } from '@reazndev/ruby-ui/pixel';

const DEMO = {
  lake: 'media/lake-after.jpg',
  peak: 'sig/cover-3.jpg',
  valley: 'media/hills-after.jpg',
  grass: 'demo/pixel-grass.jpg',
  loop: 'media/fog-loop.webm',
} as const;

@Component({
  selector: 'app-example',
  imports: [RubyAspectFrame, RubyLivingAscii],
  templateUrl: './example.html',
})
export class Example {
  protected readonly demo = DEMO;
}
```

```html
<!-- Replace demo image paths with files in your app's public folder. -->
<ruby-aspect-frame ratio="4/5">
  <figure
    class="px-media"
    rubyLivingAscii
  >
    <img
      [src]="demo.grass"
      alt="A meadow of tall grass"
      width="640"
      height="1050"
    />
  </figure>
</ruby-aspect-frame>

<ruby-aspect-frame ratio="4/5">
  <figure
    class="px-media"
    rubyLivingAscii="strands"
  >
    <img
      [src]="demo.grass"
      alt="A meadow of tall grass"
      width="640"
      height="1050"
    />
  </figure>
</ruby-aspect-frame>
```
