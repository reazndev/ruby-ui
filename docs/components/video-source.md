---
name: Video source
group: Pixel effects
classes: [RubyPixelPlayback]
selectors: [ruby-pixel-playback]
showcase: /dither
summary: How a video feeds a pixel effect and gets its pause button; use it by putting a plain video inside a dither, ASCII or shader host, not by using the internal playback component
layer: +1 (the pause button, a `float` icon button)
related: [dither, ascii, shaders, video-player, image]
---

# Video source

A `<video>` placed directly inside a dither, ASCII or shader host becomes that effect's source, and
the effect adds a pause button for it.

## Use it when / not when

- Use it for a looping video shown as dither, ASCII or a shader: a hero loop, a textured card.
- A video with its own controls and a poster, on its own: [video-player](video-player.md).
- A picture, not a video: [image](image.md) inside the same effect.
- You never write the pause button yourself; it comes with the effect.

## Quick start

```ts
import { RubyDither } from '@reazndev/ruby-ui/dither';
// imports: [RubyDither]
```

```html
<!-- The video is a direct child of the effect's host -->
<figure rubyDither trigger="view" class="fill">
  <video src="loop.webm" autoplay muted loop playsinline aria-label="Drifting light blobs"></video>
</figure>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-pixel-playback` | `video: HTMLVideoElement = required` |
<!-- api:end -->

`ruby-pixel-playback` is internal: it is not exported from the public API and you do not use it in
templates. The effect creates it when the host holds a direct `<video>` child.

## Options

Nothing to configure on the video source. Set these on the video itself:

| Attribute | Why it matters |
|---|---|
| `autoplay` | Without it the video does not resume by itself after a speed change |
| `muted` | Lets the browser autoplay it |
| `loop` | A short loop reads as a texture |
| `playsinline` | Keeps it inline on phones |
| `aria-label` | Names the video, which the effect does not do for you |

## Patterns

```ts
import { RubyAscii } from '@reazndev/ruby-ui/ascii';
// imports: [RubyAscii]
```

```html
<!-- Dither on a loop, with the pause button added by the effect -->
<figure rubyDither="blue-noise" trigger="none" [palette]="twoTone" class="fill">
  <video src="loop.webm" autoplay muted loop playsinline aria-label="Drifting light blobs"></video>
</figure>

<!-- ASCII on a ruby video, scrambled on hover -->
<figure rubyAscii trigger="hover" color="--ruby-900" cell="8" [pointer]="false" class="fill">
  <video src="loop.webm" autoplay muted loop playsinline aria-label="Drifting light blobs"></video>
</figure>
```

```ts
readonly twoTone = ['--page', '--fg'];
```

## Design advice

- Use a short loop. A long video reads as a noisy texture, and a short one reads as art.
- Use `trigger="none"` for a looping video that should always show the effect, or `view` so it
  comes in on scroll.
- Keep the pause button clear of the picture's focal point. It sits in the bottom right corner.
- Keep the palette to two or three tones for video.

## Accessibility and motion

- The pause button is a `float` icon button with the label "Pause video" or "Play video". It is in
  the tab order and reflects the video's real state.
- A moving video that runs more than five seconds needs a way to pause (WCAG 2.2.2). The button is
  that way, so keep it on every looping video in a pixel effect.
- At [Instant](../terms.md#speed-and-instant), and under reduced motion, the video pauses on its current frame and waits for the user
  to press play. A video the user paused stays paused when the speed changes.
- The effect stops drawing when it is off screen.

## Gotchas

- The `<video>` must be a direct child of the host. A wrapper around it means no effect and no
  pause button.
- The button sits at the host's bottom right, inset 8 px, above the picture. Don't put your own
  control in that corner.
- Don't add a second pause control. The one from the effect is the one that syncs with the video.
- If the video element is swapped out (for example in an `@if`), the effect redraws and the button
  moves to the new video.
- A video without `autoplay` will not resume after Instant speed or a speed change, so add it for
  loops.
