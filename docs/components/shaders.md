---
name: Shaders
group: Pixel effects
classes: [RuPixelFx]
selectors: [[ruPixelFx]]
showcase: /pixel-shader
summary: A directive that runs a WebGL pixelate, halftone or CRT shader over the image or video inside its host, with a pointer lens and a scroll mode; use it for a treated picture, not for one that must stay clear
layer: none
related: [dither, ascii, gradient, video-source, image]
---

# Shaders

A directive that draws a pixelate, halftone or CRT shader over the media inside its host, reacting
to the pointer or the scroll position.

## Use it when / not when

- Use it for a picture with a graphic treatment: a halftone print look, a pixel transition on hover,
  a CRT-style video loop.
- A picture that must stay clear (a product shot, a face, a diagram): use [image](image.md).
- Characters or dots instead: [ascii](ascii.md) or [dither](dither.md).
- A color field with no picture behind it: [gradient](gradient.md).

## Quick start

```ts
import { RuPixelFx } from '@reazndev/ruby-ui';
// imports: [RuPixelFx]
```

```html
<!-- Give the figure a size, and let the media fill it (see Dither, Patterns) -->
<figure ruPixelFx class="fill">
  <img src="ring.jpg" alt="A ring around a red sphere" width="800" height="800" />
</figure>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[ruPixelFx]` | `ruPixelFx: 'pixelate' \| 'halftone' \| 'crt' = 'halftone'`<br>`cell: number = 7`<br>`color: string = '--fg'`<br>`pointer: boolean = true`<br>`trigger: 'none' \| 'hover' \| 'scroll' = 'none'` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
|---|---|---|
| `ruPixelFx` (the mode, as the attribute value) | `halftone` (default): dots that vary in size with brightness. `pixelate`: square blocks. `crt`: scanlines with a barrel bend | Halftone for print-like art, pixelate for a block transition, CRT for video |
| `cell` | Pixel, dot or scanline size in CSS px, default 7 | 3 to 8 for halftone and CRT, 12 to 16 for pixelate, as in the showcase |
| `color` | A token, a CSS color, or `sampled` (the picture's own colors). Documented as the halftone ink | `--fg` for ink, a ruby token for a brand look, `sampled` for a photo |
| `pointer` | `true` (default): a lens follows the pointer. Pixelate clears a lens around it, halftone dots swell, CRT bulges | `[pointer]="false"` for a still effect |
| `trigger` | `none` (default): always on. `hover`: the effect is on at rest, and the pointer clears it from where it enters. `scroll`: clean at the center of the viewport, the effect toward the edges | `scroll` for long pages, `hover` for cards |

## Patterns

```html
<!-- Pixelate on hover, no lens -->
<figure ruPixelFx="pixelate" cell="14" trigger="hover" [pointer]="false" class="fill">
  <img src="orbs.jpg" alt="Three spheres on a floor" width="960" height="640" />
</figure>

<!-- CRT over a video loop -->
<figure ruPixelFx="crt" cell="4" class="fill">
  <video src="loop.webm" autoplay muted loop playsinline aria-label="Drifting light blobs"></video>
</figure>

<!-- Halftone in the picture's own colors, cleared on scroll -->
<figure ruPixelFx color="sampled" cell="8" trigger="scroll" [pointer]="false" class="fill">
  <img src="dunes.jpg" alt="Dunes under a low sun" width="960" height="640" />
</figure>
```

## Design advice

- Use halftone for a print or editorial look, pixelate for a transition, CRT for a video loop.
- Keep `cell` coarse for pixelate (12 to 16) and fine for halftone (about 7).
- Use a token for ink so the effect follows the theme. Use `sampled` only when the picture's colors
  are the point.
- Keep type off the treated picture. The effect makes small text hard to read.
- Use `scroll` on long pages and `hover` on cards. Keep `none` for a single hero that is always on.

## Accessibility and motion

- The effect is visual only. The media stays in the DOM, so its `alt` is what a screen reader hears.
  Write a real `alt` for art that means something; `alt=""` for decoration.
- The pointer lens and the scroll mode move with input. Set `pointer` to false where motion would
  distract, and do not rely on hover for anything a keyboard or touch user must see.
- Animation follows the global speed. At Instant the effect draws one still frame.
- The effect stops drawing when it is off screen.
- A video needs a way to pause. A video inside the directive gets one; see [video-source](video-source.md).

## Gotchas

- The media must be a direct child of the host, as for the other pixel effects.
- The host needs a size.
- Where WebGL2 is not available, the effect falls back to Canvas 2D. The fallback keeps the look per
  cell but drops the pointer lens and the CRT barrel bend, so `pointer` does nothing there.
- `cell` means a different thing per mode: a pixel, a dot or a scanline. Tune it per mode.
- `trigger` takes `none`, `hover` or `scroll`; there is no `view` for shaders.
- There is no `replay()`.
