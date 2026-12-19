---
name: ASCII art
group: Pixel effects
classes: [RubyAsciiArt]
selectors: [ruby-ascii-art]
showcase: /ascii-art
summary: A generated character animation (noise, a spinning torus or a wave) with no picture behind it; use it for a loader, a hero art piece or an empty-state illustration
layer: none
related: [ascii, spinner, preloaders, hero]
---

# ASCII art

## Example structure

```text
ruby-ascii-art
ruby-ascii-art
```

A component that draws a generated character pattern (noise, a spinning torus or a wave) that loops
until you remove it.

## Use it when / not when

- Use it for a waiting state with character, an inline wave loader, or the art of a hero or an
  empty state.
- A picture turned into characters: [ascii](ascii.md).
- A plain waiting state: [spinner](spinner.md).
- A full-page splash: [preloaders](preloaders.md).
- Content or data: nothing here; it has no meaning beyond its label.

## Quick start

```ts
import { RubyAsciiArt } from '@reazndev/ruby-ui/pixel';
// imports: [RubyAsciiArt]
```

```html
<!-- Size it with CSS: the host is one line tall until you do -->
<ruby-ascii-art class="art" pattern="torus" label="Spinning ring" />
```

```css
.art { width: 100%; aspect-ratio: 4 / 3; }
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-ascii-art` | `pattern: 'torus' \| 'noise' \| 'wave' = 'noise'`<br>`ramp: string = built-in ramp`<br>`cell: number = 10`<br>`color: string \| readonly string[] = ['--fg-3', '--ruby-900']`<br>`label: string = required` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
|---|---|---|
| `pattern` `noise` (default) | Drifting, folded noise: soft clouds with contour-like edges | Backdrops, empty states, a calm loader |
| `pattern` `torus` | A ring spinning on two axes, lit from above | A spinning loader, a hero object |
| `pattern` `wave` | A wave of characters | A wide, thin loader: a bar or a line of text |
| `cell` | Cell height in CSS px, default 10 | 10 to 14 for a visible picture, 6 to 8 for fine texture |
| `color` | One color, or a list from sparse to dense cells | A single token for a quiet loader; a list (default `--fg-3`, `--ruby-900`) for depth |
| `ramp` | The characters from empty to dense | Blocks or dots for a heavier look |

- Colors are tokens or CSS colors. A list maps from the sparsest cells to the densest.

## Patterns

```html
<!-- A thin wave loader next to text -->
<span class="inline"><ruby-ascii-art class="wave" pattern="wave" cell="10" color="--fg-3" label="Syncing" />Syncing</span>

<!-- A hero object: a torus with a heat-style color list -->
<ruby-ascii-art class="art" pattern="torus" cell="11" [color]="heat" label="A spinning ring" />

<!-- A tweakable pattern -->
<ruby-ascii-art class="art" [pattern]="pattern()" [cell]="cell()" [color]="color()" label="Tweakable pattern" />
```

```ts
readonly heat = ['--fg-3', '--fg', '--ruby-900'];
```

```css
.inline { display: inline-flex; align-items: center; gap: 8px; }
.wave { width: 60px; height: 10px; }
```

## Design advice

- Use `wave` for inline and linear loaders, `torus` for a single spinning object, `noise` for
  backgrounds.
- Keep `cell` the same for all art on one screen. A different cell size per piece looks unplanned.
- Use one color for loaders and a list for hero art.
- Use the tokens for the ink and ruby colors; a hex value does not follow the theme.
- Keep art away from text it sits behind. The characters add texture that competes with reading.

## Accessibility and motion

- The host is `role="img"` and `aria-label` is `label`. `label` is required: set it to what the
  picture shows ("Loading", "Spinning ring").
- For a loader, say what it waits for in `label`, and announce the result in text.
- The pattern animates on the global speed. At Instant each pattern holds one still frame, so a
  loader stays visible without moving.
- It stops drawing when it is off screen.

## Gotchas

- The host has `min-height: 1em` and no width or height of its own. Size it with CSS, or it is one
  line tall.
- `label` is a required input with no default.
- `ramp` must start with a space for the empty cells; the built-in ramp does.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyAsciiArt } from '@reazndev/ruby-ui/pixel';

const HEAT = ['--fg-3', '--fg', '--ruby-900'];

@Component({
  selector: 'app-example',
  imports: [RubyAsciiArt],
  templateUrl: './example.html',
})
export class Example {
  protected readonly heat = HEAT;
}
```

```html
<ruby-ascii-art
  class="art"
  label="Drifting noise"
/>

<ruby-ascii-art
  class="art"
  pattern="torus"
  cell="11"
  [color]="heat"
  label="A spinning ring"
/>
```
