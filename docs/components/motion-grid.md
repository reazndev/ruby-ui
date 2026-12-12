---
name: Motion grid
group: Showpieces
classes: [RubyMotionGrid]
selectors: [ruby-motion-grid]
showcase: /show2-motion-grid
summary: A canvas grid of dots, tiles or crosses that animates in a pattern (ripple, wave, twinkle); for loading states and hero decoration, not for data
layer: none
related: [preloaders, cursor]
---

# Motion grid

A canvas grid of cells that fills its own box and animates in one of three patterns, reacting to
the pointer and taps. It is decoration: hidden from screen readers.

## Use it when / not when

- A hero or section backdrop that should feel alive without content.
- A loading tray while data is fetched, where a [preloader](preloaders.md) is too heavy.
- Not for progress or values: use [progress](progress.md) or [donut-chart](donut-chart.md).
- Not for an ambient background behind text the user must read at high contrast.

## Quick start

```ts
import { RubyMotionGrid } from '@reazndev/ruby-ui';
// imports: [RubyMotionGrid]
```

```html
<ruby-motion-grid style="height: 220px" />
<ruby-motion-grid pattern="wave" cell="tile" [size]="14" />
```

The host has `min-height: 60px` and no height of its own; give it a height or it collapses to
the minimum.

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-motion-grid` | `pattern: 'wave' \| 'ripple' \| 'twinkle' = 'ripple'`<br>`cell: 'tile' \| 'dot' \| 'plus' = 'dot'`<br>`size: number = 12`<br>`gap: number = 6` |
<!-- api:end -->

## Options

| Option | Values | Look |
| --- | --- | --- |
| `pattern` `ripple` (default) | Rings spread from the pointer or tap; while the pointer is away the centre sends a ring about every 1.2 s | Cells glow along each ring and under the pointer |
| `pattern` `wave` | Diagonal swell | Smooth sweep across the grid, no interaction |
| `pattern` `twinkle` | Random cells flash and fade | Sparse, quiet sparkle |
| `cell` `dot` (default) | Dots that grow | Lightest look |
| `cell` `tile` | G2 squares that swell when lit | Bolder, reads as a surface |
| `cell` `plus` | Crosses that turn into an × | Technical or editorial |
| `size`, `gap` | px | Cell size and spacing; the grid fits and centres in the box |

Colours come from `--ruby-grid-base` (the unlit cell) and `--ruby-grid-lit` (the lit cell). The
defaults are `fg` at 8% and `accent-fg`.

## Patterns

```html
<!-- Hero backdrop: quiet, neutral lit cells -->
<div class="hero">
  <ruby-motion-grid class="bg" [gap]="8" />
</div>
<style>.bg { --ruby-grid-lit: var(--fg-2); }</style>

<!-- Loading tray -->
<div class="tray" style="height: 120px" rubyShape rubyLayer="-1">
  <ruby-motion-grid pattern="twinkle" cell="plus" [size]="16" />
</div>
```

## Design advice

- Put it in a well or a tray (`rubyLayer="-1"`) or on the page ground. The lit colour is accent-fg,
  so it reads in both themes without changes.
- Use `tile` on bigger trays and `dot` on heroes; keep one cell style per view.
- Lower the lit colour to `--fg-2` for neutral pages where ruby would compete with the call to
  action.
- Keep it behind content, not in front of it, and never as the only signal of loading.

## Accessibility and motion

- The host is `aria-hidden`; there is no role or label to set. Say what is loading in visible
  text or with a [preloader](preloaders.md).
- Keyboard and focus are unaffected; nothing to tab to.
- At Instant it draws one still frame (chosen per pattern) and stops. Grids scrolled out of view
  stop drawing.
- Pointer rings and the glow follow the global speed. Touch drags use `pan-y`, so scrolling the
  page still works over the grid.

## Gotchas

- No height means it collapses to 60px. Set one on the element or on its parent.
- Changing `pattern` restarts the animation from zero and clears rings.
