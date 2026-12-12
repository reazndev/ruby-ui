# Pixel effects: research

Eleven Skiper UI pages were opened in Playwright, scrolled, hovered and typed into, and captured
frame by frame (2026-11-19). Skiper is inspiration only: no code was copied. Frames are in
[`pixel/`](pixel/).

Only skiper14 is a pixel effect. The others are scroll, text and input effects, so the table also
notes the idea we took into the pixel work.

| Page | What it does | Technique (from frames and the public demo usage) | What we build from it |
| --- | --- | --- | --- |
| [skiper14](https://skiper-ui.com/v1/skiper14) ASCII simulation | A 3D car model turns slowly, drawn in white characters on black. | three.js renders a `.glb` model; an ASCII pass samples the frame per cell and maps brightness to a ramp (` .:-+*=%@#`), shown as text. Props: ramp, invert, font size, colors, rotation speed. | `rubyAscii` (any image, video or canvas to characters) and `ruby-ascii-art` (generative scenes, including a z-buffered spinning torus, without a 3D engine). |
| [skiper31](https://skiper-ui.com/v1/skiper31) Text scroll | Letters and app icons fan out in 3D and settle as you scroll. | Scroll progress drives per-letter rotate/translate with `perspective`; the centre item moves least. | Scroll-linked effects measure the host against the viewport and scrub by position, not by time. |
| [skiper32](https://skiper-ui.com/v1/skiper32) Images reveal 001 | A wall of images tilts in from a vanishing point. | Scroll-driven 3D transforms with random per-image offsets. | Per-cell random offsets: our reveal fronts mix a noise threshold into the sweep so edges stay pixelated. |
| [skiper33](https://skiper-ui.com/v1/skiper33) Images reveal 002 | Two columns of images lean back in perspective and straighten at the centre. | Rotation and blur keyed to distance from the viewport centre. | `trigger="scroll"`: clean at the viewport centre, full effect toward the edges. |
| [skiper41](https://skiper-ui.com/v1/skiper41) Progressive blur | Text blurs as it nears the top and bottom edges. | Stacked `backdrop-filter: blur()` layers with gradient masks. | Progressive pixelation: the shader scales cell size by each pixel's screen position, so the effect thickens toward the edges. |
| [skiper44](https://skiper-ui.com/v1/skiper44) Vercel scroll with blur | A list of phrases scrolls under a fixed "We design" while out-of-focus rows blur. | Sticky heading plus per-row blur from distance to the focus line. | Same distance-to-focus idea as the scroll trigger. |
| [skiper60](https://skiper-ui.com/v1/skiper60) Side scroll navigation | Terms page with a side index that tracks the section in view. | Intersection observers per section. | Effects pause offscreen with an IntersectionObserver. |
| [skiper85](https://skiper-ui.com/v1/skiper85) AI input | Chat input with a thinking state and shimmering text. | Text shimmer while loading. | ASCII scramble-in: glyphs flicker through random ramp characters before they settle. |
| [skiper88](https://skiper-ui.com/v1/skiper88) 3D rolling text | Lines roll around a cylinder as you scroll. | Scroll progress maps to `rotateX` per line on a ring. | Torus and wave patterns read motion as rotation on a curved surface. |
| [skiper95](https://skiper-ui.com/v1/skiper95) Scroll progress 003 | A tick ruler on the left fills with a number as you scroll. | Scroll progress quantised into ticks. | Loaders built from quantised steps (`pattern="wave"` at one row). |
| [skiper100](https://skiper-ui.com/v1/skiper100) Draggable snap button | A floating button snaps to the edges and opens a menu. | Drag with spring snap. | Not used for pixel work. |

## What we built

- **Dither** (`rubyDither`): ordered Bayer 2/4/8, a 64×64 blue-noise map made at runtime with
  void-and-cluster, Floyd–Steinberg (serpentine) and Atkinson. Palettes are 2–4 tokens sorted dark to
  light, so shadows stay shadows in both themes. Reveal on view, a wipe from the pointer on hover,
  and scroll scrubbing, all driven by one cell mask.
- **ASCII** (`rubyAscii`, `ruby-ascii-art`): a glyph atlas blitted per cell and tinted in one pass.
  Density is the distance from the picture's own background tone, so the subject is drawn on empty
  paper in both themes. Scramble-in, a scramble wave from the pointer, a pointer ripple.
  Generative patterns: torus, noise field, wave loader.
- **Shaders** (`rubyPixelFx`): one WebGL2 fragment shader with pixelate, halftone and CRT modes, a
  pointer lens or bulge, a hover wipe through the same cell mask (uploaded as an R8 texture), and
  progressive scroll. A Canvas 2D fallback draws the same looks per cell.

Demo media in `projects/showcase/public/demo/pixel-*` are our own: raytraced and drawn
procedurally in the browser, and the video was recorded from a canvas with `MediaRecorder`.
