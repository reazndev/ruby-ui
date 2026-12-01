---
name: Dot matrix
group: Dot matrix
classes: [RuDotMatrix]
selectors: [ru-dot-matrix]
showcase: /dot-matrix
summary: A grid of equal dots that morphs between frames; the base of every dot component, and the one to reach for for a custom dot picture or animation
layer: −2 well
related: [dot-text, dot-loader, dot-progress, dot-chart, dot-icon]
---

# Dot matrix

A grid of dot cells drawn on one canvas, where each dot animates on its own toward the next frame
or runs a procedural loop.

## Use it when / not when

- Use it for a custom dot picture (a frame you draw) or a dot animation (a `loop`).
- Text in dots: [dot-text](dot-text.md). A waiting state: [dot-loader](dot-loader.md). A bar or ring
  of progress: [dot-progress](dot-progress.md). Columns of values: [dot-chart](dot-chart.md). One of
  the 20 named glyphs: [dot-icon](dot-icon.md).
- A plain waiting state or progress bar: [spinner](spinner.md), [progress](progress.md).
- A photo or video in dots or pixels: use a pixel effect, [shaders](shaders.md) or [dither](dither.md).

## Quick start

```ts
import { DOT_LOOPS, DotFrame, RuDotMatrix } from '@reazndev/ruby-ui';
// imports: [RuDotMatrix]

readonly heart = DotFrame.parse([
  '.##.##.',
  '#######',
  '#######',
  '.#####.',
  '..###..',
  '...#...',
]);
```

```html
<ru-dot-matrix [cols]="7" [rows]="6" [dot]="8" [frame]="heart" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-dot-matrix` | `cols: number = 8`<br>`rows: number = 8`<br>`dot: number = 8`<br>`gap: number \| undefined = undefined`<br>`shape: 'round' \| 'square' = 'round'`<br>`mask: DotMask \| null = null`<br>`frame: DotFrame \| null = null`<br>`loop: DotLoop \| null = null`<br>`transition: 'auto' \| 'touch' \| 'dissolve' \| 'wave' \| 'scanline' \| 'travel' \| order function = 'auto'`<br>`duration: number = RU_DURATION.morph`<br>`stagger: number = RU_DURATION.morph` |
<!-- api:end -->

## Options

`transition` sets how a frame change plays:

| Value | Plays as | Use it for |
|---|---|---|
| `auto` (default) | `touch` when a pointer on this grid caused the change, `dissolve` otherwise | Most cases: clicks ripple out from the pointer, timers and data dissolve |
| `touch` | Outward from the pointer, or from the middle with no input | Reactions to a click or a key |
| `dissolve` | Dots change in a stable random order | Refreshes and timers |
| `wave` | Left to right | Sweeps and reveals |
| `scanline` | Top to bottom | Line-by-line changes |
| `travel` | Lit dots move to their new cells | Things that move from place to place |
| `DotOrder` function | `(x, y, cols, rows) => number`, the start time of each dot from 0 to 1 | A custom stagger |

- `frame` shows a static picture and animates each change. `loop` runs a procedural animation (a
  `DotLoop`; `DOT_LOOPS` in the package holds the loaders' loops).
- `duration` and `stagger` are base ms, scaled by the global speed.
- `shape="square"` for a LED-panel look; `gap` defaults to a third of `dot`.

## Patterns

```html
<!-- A custom frame -->
<ru-dot-matrix [cols]="7" [rows]="6" [dot]="8" [frame]="heart" />

<!-- A procedural loop from the package -->
<ru-dot-matrix [cols]="7" [rows]="7" [dot]="5" [loop]="rings" />

<!-- Square dots, a wave on change -->
<ru-dot-matrix [cols]="8" [rows]="8" [dot]="6" [gap]="2" shape="square" [frame]="level" transition="wave" />
```

```ts
readonly rings = DOT_LOOPS.pulse(7);
```

To change a frame with a transition other than the matrix's own, call `show()`:

```ts
readonly matrix = viewChild.required(RuDotMatrix);

onDone(): void {
  this.matrix().show(this.doneFrame, { transition: 'scanline', duration: 400 });
}
```

## Design advice

- Use the gap default (a third of `dot`) unless the grid must look like a LED panel.
- Keep the default `transition="auto"`. Use `travel` only for things that really move between cells.
- Colors are palette indexes (0 ruby, 1 teal, 2 orange, 3 ink) set in the frame or by a wrapper.
  Retint with the `--dot-c0` to `--dot-c3` tokens on an ancestor, never with hardcoded colors.
- Wells and glow come from `--dot-well-*` and `--dot-glow`. Override them on an ancestor.
- Size a grid to its layout. The showcase's 64 × 32 grid is a stress test, not a pattern to copy.

## Accessibility and motion

- The canvas is `aria-hidden` and the host has no role or label. Put the meaning in visible text
  beside it, or use a wrapper that has a role: dot-text, dot-loader, dot-icon, dot-progress and
  dot-chart all add one.
- A frame change animates per dot over `duration`, staggered by `stagger`, both scaled by the
  global speed. At Instant the change is immediate.
- A `loop` holds its still frame at Instant and reduced motion.
- The grid stops drawing when it is off screen or the tab is hidden.

## Gotchas

- `cols` and `rows` must match the frame's size. The frame does not set them.
- The host sets its own width and height in px from `cols`, `rows`, `dot` and `gap`. Don't size it
  with CSS.
- `auto` only picks `touch` for a pointer on the grid or on a control that holds it. A change from
  a timer, new data, a key or a control elsewhere dissolves.
