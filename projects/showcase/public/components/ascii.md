---
name: ASCII
group: Pixel effects
classes: [RubyAscii]
selectors: [[rubyAscii]]
showcase: /ascii
summary: A directive that draws the image, video or canvas inside its host as characters, tinted by brightness; use it for a textured picture or backdrop with a retro terminal feel
layer: none
related: [dither, shaders, ascii-art, video-source, gradient]
---

# ASCII

## Example structure

```text
ruby-aspect-frame
  figure rubyAscii
    img
ruby-aspect-frame
  figure rubyAscii
    img
  span rubyFrameAction
    button rubyIconButton
```

A directive that renders the media inside a host as a grid of characters, each one picked by how
bright that part of the picture is.

## Use it when / not when

- Use it for a picture as texture: a hero backdrop, a feature card, a video loop with a terminal
  look.
- A picture people must read in detail: use [image](image.md) as it is.
- Pixels or dots instead of characters: [dither](dither.md), or [shaders](shaders.md).
- Characters generated with no picture (a spinning ring, noise): [ascii-art](ascii-art.md).

## Quick start

```ts
import { RubyAscii } from '@reazndev/ruby-ui/pixel';
// imports: [RubyAscii]
```

```html
<!-- Give the figure a size, and let the media fill it (see Dither, Patterns) -->
<figure rubyAscii class="fill">
  <img src="ring.jpg" alt="A ring around a red sphere" width="800" height="800" />
</figure>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyAscii]` as rubyAscii | `rubyAscii: string = built-in ramp`<br>`cell: number = 9`<br>`color: string = 'sampled'`<br>`trigger: 'none' \| 'view' \| 'hover' = 'none'`<br>`pointer: boolean = true` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
|---|---|---|
| `rubyAscii` (the ramp, as the attribute value) | Characters from empty to dense. Default ` .:-=+*#%@`, the first one a space. Any other string works, such as ` .·:░▒▓█` for blocks | The default for text-like texture; blocks for a heavier, graphic look |
| `cell` | Cell height in CSS px, default 9 | 6 to 8 for fine detail, 10 to 14 for a bold look |
| `color` | `sampled` (default, the picture's own colors), a token such as `--fg`, or a CSS color | `sampled` for photos; one token for a monochrome, ink or ruby look |
| `trigger` | `none` (default): always on. `view`: scrambles in the first time it is on screen. `hover`: a scramble wave from the pointer | `view` for a hero; `hover` for a card; `none` for a backdrop |
| `pointer` | `true` (default): a ripple follows the pointer and bends the picture around it | Turn it off with `[pointer]="false"` when the effect should stay still |

- `replay()` plays the `view` scramble-in again. Get the directive with `#ref="rubyAscii"`.

## Patterns

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';
// imports: [RubyButtonImports]

// In the component
protected readonly replayIcon = rubyRotateCcw;
```

```html
<!-- One ink color, no pointer ripple, scramble in on view -->
<figure rubyAscii trigger="view" color="--fg" cell="10" [pointer]="false" #ascii="rubyAscii" class="fill">
  <img src="valley.jpg" alt="Valley in evening light" width="960" height="640" />
</figure>
<button rubyIconButton round variant="float" [icon]="replayIcon" aria-label="Replay" (click)="ascii.replay()"></button>

<!-- A ruby video loop with the block ramp, scrambled on hover -->
<figure [rubyAscii]="blocks" trigger="hover" color="--ruby-900" cell="8" [pointer]="false" class="fill">
  <video src="loop.webm" autoplay muted loop playsinline aria-label="Drifting light blobs"></video>
</figure>
```

```ts
readonly blocks = ' .·:░▒▓█';
```

## Design advice

- Keep the default ramp for photos. Use the block ramp for a heavier look on a video or a hero.
- Use `sampled` color for a photo and a single token for a graphic.
- Use ruby (`--ruby-900`) for a single accent, not the whole picture.
- On a light page, sampled colors dim to a mid tone; choose a token if the picture must stay strong.

## Accessibility and motion

- The effect is visual only. The media stays in the DOM, hidden, so its `alt` is what a screen reader
  hears. Write a real `alt` for art that means something; `alt=""` for decoration.
- The `view` scramble and the `hover` wave animate on the global speed. At Instant the effect draws
  one still frame.
- The pointer ripple moves with the mouse. Set `pointer` to false for anything that should not move
  under the cursor.
- The effect stops drawing when it is off screen.

## Gotchas

- For media on another origin, set `crossorigin="anonymous"` before `src` and allow your site in the server's `Access-Control-Allow-Origin` header. If the browser blocks pixel access, the original media stays visible.

- The media must be a direct child of the host. A wrapper around it is not found.
- The host needs a size, like any pixel effect.
- `pointer` needs a binding for `false` (`[pointer]="false"`); a bare `pointer` attribute is `true`.
- `trigger` takes `none`, `view` or `hover` only; there is no `scroll` for ASCII.
- `replay()` only plays the `view` scramble; it does nothing for other triggers.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyAspectFrame } from '@reazndev/ruby-ui/layout';
import { RubyAscii } from '@reazndev/ruby-ui/pixel';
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
  imports: [RubyButtonImports, RubyAspectFrame, RubyAscii],
  templateUrl: './example.html',
})
export class Example {
  protected readonly demo = DEMO;
  protected readonly notch = NOTCH;
  protected readonly replayIcon = REPLAY_ICON;
}
```

```html
<!-- Replace demo image paths with files in your app's public folder. -->
<ruby-aspect-frame ratio="1">
  <figure
    class="px-media"
    rubyAscii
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
    rubyAscii
    trigger="view"
    color="--fg"
    cell="10"
    [pointer]="false"
    #scramble="rubyAscii"
  >
    <img
      [src]="demo.valley"
      alt="Valley in evening light"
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
      (click)="scramble.replay()"
    ></button>
  </span>
</ruby-aspect-frame>
```
