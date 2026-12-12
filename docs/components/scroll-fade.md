---
name: Scroll fade
group: Layout and surfaces
classes: [RuScrollFade]
selectors: [[ruScrollFade]]
showcase: /lay-scroll-area
summary: A directive that masks the edges of any scroller where more content hides; reach for it on a scroller you style yourself when you don't need the full scroll area
layer: none
related: [scroll-area, surface-and-well]
---

# Scroll fade

A directive that fades the edges of a scroll container. The fade grows with the distance left to scroll that way, up to 28px.

## Use it when / not when

- A scroller you built (a tab row, an option list, a dialog body) that needs the fade but not the
  thumb and focus: `ruScrollFade`.
- A text input: `ruInput` and `ruPasswordInput` already carry it, so a long value fades at the
  edge where it is cut. It measures again when the value changes, including values set by forms and
  bindings.
- A panel that also needs the thumb, drag and a focusable viewport: [scroll-area](scroll-area.md).
  It uses this directive internally.
- Content that fits its box: nothing to fade, no directive needed.

## Quick start

```ts
import { RuScrollFade } from '@reazndev/ruby-ui';
// imports: [RuScrollFade]
```

```html
<div class="tabs" ruScrollFade>…tabs…</div>
<div class="list" ruScrollFade="y">…items…</div>
```

```css
/* The directive does not set overflow: do it yourself */
.tabs { overflow-x: auto; }
.list { overflow-y: auto; max-height: 240px; }
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[ruScrollFade]` as ruScrollFade | `ruScrollFade: 'x' \| 'y' = 'x'`<br>`ruScrollFadeMask: boolean = true` |
<!-- api:end -->

## Options

| Input | Values, default | Meaning |
|---|---|---|
| `ruScrollFade` | `x` (default), `y` | The axis to fade. Attribute only, no value means `x` |
| `ruScrollFadeMask` | `true` (default), `false` | `false` measures only: it writes the fade variables and draws no mask |

While the element can scroll that way, the host gets `--fade-start` and `--fade-end` (px, up to 28)
and `data-fade-start` / `data-fade-end`.

## Patterns

```html
<!-- An overlay outside the masked element reads the fade lengths -->
<div class="row" ruScrollFade #fade="ruScrollFade">…tabs…</div>
<span class="more" [style.opacity]="fade.end() ? 1 : 0">More</span>

<!-- Measure the edges without a mask -->
<div class="list" ruScrollFade="y" [ruScrollFadeMask]="false">…</div>
```

## Design advice

- Use it on scrollers whose edge items matter, such as a tab row or a horizontal chip list.
- The mask is transparent, so the fade shows the background behind it. Match it to the surface
  behind the scroller.
- Use `y` for vertical lists; `x` is the default.

## Accessibility and motion

- Purely visual: no roles, no focus. The scroller keeps its own keyboard and scroll behavior. Make it
  focusable (`tabindex="0"`) if keyboard users need to scroll it.
- No animation of its own. The fade length follows the scroll position on each scroll or resize, so it
  eases in as the content moves.

## Gotchas

- The directive does not set `overflow`. Without `overflow-x` or `overflow-y` nothing scrolls.
- It sets `mask-image` inline, so a `mask-image` in your CSS is overridden.
- The fade caps at 28px. Longer content gets the same fade length.
