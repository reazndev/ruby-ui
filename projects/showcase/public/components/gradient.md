---
name: Gradient
group: Pixel effects
classes: [RubyGradient]
selectors: [canvas[rubyGradient]]
showcase: /gradient
summary: An animated melt gradient of soft color folds on its own canvas, for a decorative backdrop behind a hero or a section; it can also be the source for a pixel effect
layer: none
related: [hero, dither, ascii, shaders, image]
---

# Gradient

## Example structure

```text
div
  div
    ruby-aspect-frame
      div
        canvas rubyGradient
    div
```

An animated, decorative color field drawn into a canvas, with folds that rise from the ground
color and melt back into it.

## Use it when / not when

- Use it as a backdrop behind a hero, a section header, an empty state or a feature card.
- Use it as the source of a pixel effect: a gradient dithered or turned into characters.
- A plain surface color with nothing moving: use a token background, not a canvas.
- A picture: [image](image.md). A picture with a treatment: [dither](dither.md), [ascii](ascii.md) or
  [shaders](shaders.md).
- A full hero with its own headline and actions: [hero](hero.md), which can sit on a gradient.

## Quick start

```ts
import { RubyGradient } from '@reazndev/ruby-ui/gradient';
// imports: [RubyGradient]
```

```html
<!-- The canvas fills its parent, so the parent needs a size -->
<div class="backdrop">
  <canvas rubyGradient></canvas>
</div>
```

```css
.backdrop { position: relative; height: 320px; }
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `canvas[rubyGradient]` | `colors: readonly string[] = page to ruby tokens`<br>`grain: number = 0.16`<br>`resolution: number \| undefined = undefined` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
|---|---|---|
| `colors` | 2 to 8 tokens or CSS colors, ground first, then toward the brightest light. Default `--page`, `--ruby-deep`, `--ruby-800`, `--ruby-700`, `--ruby-bright` | 2 stops for a soft wash, 3 for a calm glow, 5 by default, 8 for a rich field |
| `grain` | 0 to 1, film grain at device-pixel size. Default 0.16 | 0.16 for a backdrop; 0 when it is a source for a pixel effect |
| `resolution` | Backing pixels per CSS pixel. Unset means full device resolution | 0.5 or 0.25 for a soft field that is cheaper to draw; 0.5 when it is a source |

## Patterns

```ts
import { RubyDither } from '@reazndev/ruby-ui/pixel';
// imports: [RubyDither]
```

```html
<!-- A soft wash, 3 stops, for a card -->
<div class="card">
  <canvas rubyGradient [colors]="wash" [resolution]="0.5"></canvas>
  <h3 class="title">Ship it</h3>
</div>

<!-- A gradient as the source of a dither: no grain, half resolution -->
<div rubyDither class="fill" [palette]="ditherPalette">
  <canvas rubyGradient [resolution]="0.5" [grain]="0"></canvas>
</div>
```

```ts
readonly wash = ['--page', '--ruby-800', '--ruby-bright'];
readonly ditherPalette = ['--page', '--ruby-deep', '--ruby-700', '--ruby-bright'];
```

The pixel effect reads a canvas that is a direct child of its host. See [dither](dither.md) for the
`fill` class.

## Design advice

- Pick stops that keep their value in both themes. The showcase's 8-stop set uses only steps that
  do not flip; the light end of some color scales flips in dark mode.
- Keep the first stop as the page ground, so the field melts into the surface around it.
- Put text on a gradient only where the contrast holds at the brightest stop.
- Use the default 5 stops for most backdrops. Use more stops for a richer look, not for more motion.
- Keep the gradient in one area per view. Two fields on one page compete.

## Accessibility and motion

- The canvas is `aria-hidden="true"`. It is decoration; give the text on top its own name and
  contrast.
- It animates on the global speed. At Instant, and under reduced motion, it draws one still frame.
- It pauses when it is off screen, so a long page does not keep it running.

## Gotchas

- The host is 100% by 100%, so the parent must have a size; the canvas takes its size from it.
- As a pixel-effect source, set `[grain]="0"`, as the showcase does.
- `resolution` caps the canvas's backing pixels. Leave it unset for a hero that must look sharp on a
  high-DPI screen.
- Colors are tokens or CSS colors. A hex value does not follow the theme.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyGradient } from '@reazndev/ruby-ui/gradient';
import { RubyAspectFrame } from '@reazndev/ruby-ui/layout';

const STOPS: Record<string, readonly string[]> = {
  '2': ['--page', '--ruby-700'],
  '3': ['--page', '--ruby-800', '--ruby-bright'],
  '5': ['--page', '--ruby-deep', '--ruby-800', '--ruby-700', '--ruby-bright'],
  // Only steps that stay the same in both themes: the scales flip their light end in dark mode.
  '8': [
    '--page',
    '--ruby-deep',
    '--ruby-800',
    '--ruby-700',
    '--ruby-bright',
    '--orange-800',
    '--orange-700',
    '--amber-700',
  ],
};

@Component({
  selector: 'app-example',
  imports: [RubyGradient, RubyAspectFrame],
  templateUrl: './example.html',
})
export class Example {
  protected readonly stopSets = STOPS;
  protected readonly stopCounts = Object.keys(STOPS);
}
```

```html
<div class="px-grid">
  @for (n of stopCounts; track n) {
    <div>
      <ruby-aspect-frame ratio="16/9">
        <div class="px-media"
          ><canvas
            rubyGradient
            [colors]="stopSets[n]"
            [resolution]="0.5"
          ></canvas
        ></div>
      </ruby-aspect-frame>
      <div class="px-cap">{{ n }} stops</div>
    </div>
  }
</div>
```
