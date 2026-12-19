---
name: Shaders
group: Pixel effects
classes: [RubyPixelFx]
selectors: [[rubyPixelFx]]
showcase: /shaders
summary: A directive that runs one of eighteen WebGL looks (pixel art, tape and film, colour maps, distortions) over the image or video inside its host, with a pointer lens and a scroll mode; use it for a treated picture, not for one that must stay clear
layer: none
related: [dither, ascii, gradient, video-source, image]
---

# Shaders

## Example structure

```text
ruby-aspect-frame
  figure rubyPixelFx
    img
ruby-aspect-frame
  figure rubyPixelFx
    img
```

A directive that draws a shader look over the media inside its host, reacting to the pointer or the
scroll position. It covers the treatments people reach for in video tools: pixel art, CRT, VHS,
film, glitch, duotone, thermal, X-ray, sketch, oil paint, bloom, zoom blur, liquid and kaleidoscope.

## Use it when / not when

- Use it for a picture with a graphic treatment: a halftone print look, a pixel transition on hover,
  a VHS or film-grain video loop, a thermal or duotone hero.
- A picture that must stay clear (a product shot, a face, a diagram): use [image](image.md).
- Characters or dots instead: [ascii](ascii.md) or [dither](dither.md).
- A color field with no picture behind it: [gradient](gradient.md).

## Quick start

```ts
import { RubyPixelFx } from '@reazndev/ruby-ui/pixel';
// imports: [RubyPixelFx]
```

```html
<!-- Give the figure a size, and let the media fill it (see Dither, Patterns) -->
<figure rubyPixelFx class="fill">
  <img src="ring.jpg" alt="A ring around a red sphere" width="800" height="800" />
</figure>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyPixelFx]` | `rubyPixelFx:  \| 'pixelate' \| 'halftone' \| 'crt' \| 'glitch' \| 'vhs' \| 'film' \| 'chromatic' \| 'bloom' \| 'duotone' \| 'thermal' \| 'xray' \| 'sketch' \| 'paint' \| 'led' \| 'hex' \| 'zoom' \| 'liquid' \| 'kaleidoscope' = 'halftone'`<br>`cell: number = 7`<br>`color: string = '--fg'`<br>`pointer: boolean = true`<br>`trigger: 'none' \| 'hover' \| 'scroll' = 'none'` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
|---|---|---|
| `rubyPixelFx` (the look, as the attribute value) | One of the looks below. Default `halftone` | See [Looks](#looks) |
| `cell` | The look's scale in CSS px, default 7. What it scales differs per look (see the table below) | Start from the suggested value in the Looks table |
| `color` | A token, a CSS color, or `sampled` (the picture's own colors). Used by halftone, duotone and sketch; the other looks keep their own colors | `--fg` for ink, a ruby token for a brand look, `sampled` for a photo |
| `pointer` | `true` (default): the look reacts to the pointer (see the Looks table) | `[pointer]="false"` for a still effect |
| `trigger` | `none` (default): always on. `hover`: the effect is on at rest, and the pointer clears it from where it enters. `scroll`: clean at the center of the viewport, the effect toward the edges | `scroll` for long pages, `hover` for cards |

## Looks

`PIXEL_FX_MODES` lists them all in this order. Animated looks keep drawing while on screen and stand
still at Instant.

| Look | What it does | `cell` scales | Suggested `cell` | Pointer | Animated |
|---|---|---|---|---|---|
| `pixelate` | Square blocks | Block size | 12 to 16 | Clears a lens | |
| `halftone` | Dots that grow with tone | Dot pitch | 5 to 8 | Dots swell | |
| `hex` | Hexagon mosaic with a soft rim | Hexagon size | 12 to 16 | Clears a lens | |
| `led` | Round diodes on a dark panel, in the picture's colors | Diode pitch | 6 to 10 | Diodes grow | |
| `crt` | Scanlines, aperture grille and a barrel bend | Scanline height | 3 to 5 | Bulges | Yes |
| `vhs` | Line wobble, chroma bleed, a rolling tracking band and snow | Bleed width | 3 to 5 | Tears lines | Yes |
| `film` | Gate weave, grain, a warm light leak and scratches | Grain size | 5 to 8 | | Yes |
| `glitch` | Torn rows, RGB split and corrupt blocks, in bursts | Row and block size | 4 to 7 | More tearing | Yes |
| `chromatic` | Color channels pull apart toward the edges | Split strength | 3 to 6 | Becomes the centre | |
| `bloom` | Highlights glow outward | Glow radius | 6 to 12 | Brighter glow | |
| `duotone` | Shadows in the darker of ink and paper, highlights in the lighter | Softness | 4 to 8 | Shows the picture | |
| `thermal` | A heat-camera ramp from violet to white | Sensor blur | 5 to 10 | Shows the picture | |
| `xray` | Inverted tone with lit outlines, cold blue | Line weight | 4 to 8 | Shows the picture | |
| `sketch` | Outlines and cross-hatching in ink on paper | Hatch spacing | 5 to 8 | Shows the picture | |
| `paint` | Oil paint (Kuwahara): flat strokes, sharp edges | Brush size | 8 to 14 | Sharpens a lens | |
| `zoom` | Radial zoom blur | Blur strength | 5 to 10 | Becomes the centre | |
| `liquid` | The picture flows on slow noise | Wave size | 5 to 9 | Drops ripples | Yes |
| `kaleidoscope` | Mirrored slices turning around the centre | Slice count | 6 to 12 | Becomes the centre | Yes |

## Patterns

```html
<!-- Pixelate on hover, no lens -->
<figure rubyPixelFx="pixelate" cell="14" trigger="hover" [pointer]="false" class="fill">
  <img src="lake.jpg" alt="Boat on a glacier lake" width="960" height="640" />
</figure>

<!-- CRT over a video loop -->
<figure rubyPixelFx="crt" cell="4" class="fill">
  <video src="loop.webm" autoplay muted loop playsinline aria-label="Drifting light blobs"></video>
</figure>

<!-- VHS on a video loop -->
<figure rubyPixelFx="vhs" cell="4" class="fill">
  <video src="loop.webm" autoplay muted loop playsinline aria-label="Drifting light blobs"></video>
</figure>

<!-- Ruby duotone hero; the pointer shows the real picture -->
<figure rubyPixelFx="duotone" color="--ruby-700" class="fill">
  <img src="portrait.jpg" alt="" width="960" height="640" />
</figure>

<!-- Halftone in the picture's own colors, cleared on scroll -->
<figure rubyPixelFx color="sampled" cell="8" trigger="scroll" [pointer]="false" class="fill">
  <img src="valley.jpg" alt="Valley in evening light" width="960" height="640" />
</figure>
```

## Design advice

- Use halftone for a print or editorial look, pixelate or hex for a transition, CRT, VHS or film for
  a video loop, duotone for a branded hero.
- Pick one look per page. Mixing tape, thermal and sketch on one screen reads as a demo, not a design.
- Keep glitch and kaleidoscope for short moments. Their motion is loud next to type.
- Keep `cell` coarse for pixelate (12 to 16) and fine for halftone (about 7).
- Use a token for ink so the effect follows the theme. Use `sampled` only when the picture's colors
  are the point.
- Keep type off the treated picture. The effect makes small text hard to read.
- Use `scroll` on long pages and `hover` on cards. Keep `none` for a single hero that is always on.

## Accessibility and motion

- The effect is visual only. The media stays in the DOM, so its `alt` is what a screen reader hears.
  Write a real `alt` for art that means something; `alt=""` for decoration.
- Glitch, VHS and film flicker. Keep them off large areas for people sensitive to flashing, and give
  any looping one the pause button the video source adds.
- The pointer lens and the scroll mode move with input. Set `pointer` to false where motion would
  distract, and do not rely on hover for anything a keyboard or touch user must see.
- Animation follows the global speed. At Instant the effect draws one still frame.
- The effect stops drawing when it is off screen.
- A video needs a way to pause. A video inside the directive gets one; see [video-source](video-source.md).

## Gotchas

- For media on another origin, set `crossorigin="anonymous"` before `src` and allow your site in the server's `Access-Control-Allow-Origin` header. If the browser blocks pixel access, the original media stays visible.

- The media must be a direct child of the host, as for the other pixel effects.
- The host needs a size.
- Where WebGL2 is not available, the effect falls back to Canvas 2D. Pixelate, halftone and CRT keep
  their look per cell but drop the pointer lens and the barrel bend; every other look shows the clean
  picture.
- Thermal, X-ray and LED have fixed palettes: they ignore `color` and do not change with the theme.
- Each look compiles its own shader the first time it is shown, so the first frame after switching
  looks can take a few milliseconds.
- Each `rubyPixelFx` host is one WebGL context. Browsers keep about 16, so don't put a whole grid of
  them on one page.
- `cell` means a different thing per mode: a pixel, a dot or a scanline. Tune it per mode.
- `trigger` takes `none`, `hover` or `scroll`; there is no `view` for shaders.
- There is no `replay()`.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyAspectFrame } from '@reazndev/ruby-ui/layout';
import { RubyPixelFx } from '@reazndev/ruby-ui/pixel';

const DEMO = {
  lake: 'media/lake-after.jpg',
  peak: 'sig/cover-3.jpg',
  valley: 'media/hills-after.jpg',
  grass: 'demo/pixel-grass.jpg',
  loop: 'media/fog-loop.webm',
} as const;

@Component({
  selector: 'app-example',
  imports: [RubyAspectFrame, RubyPixelFx],
  templateUrl: './example.html',
})
export class Example {
  protected readonly demo = DEMO;
}
```

```html
<!-- Replace demo image paths with files in your app's public folder. -->
<ruby-aspect-frame ratio="1">
  <figure
    class="px-media"
    rubyPixelFx
  >
    <img
      [src]="demo.peak"
      alt="Snow peak at dusk"
      width="720"
      height="900"
    />
  </figure>
</ruby-aspect-frame>

<ruby-aspect-frame ratio="3/2">
  <figure
    class="px-media"
    rubyPixelFx="pixelate"
    cell="14"
    trigger="hover"
    [pointer]="false"
  >
    <img
      [src]="demo.lake"
      alt="Boat on a glacier lake"
      width="960"
      height="640"
    />
  </figure>
</ruby-aspect-frame>
```
