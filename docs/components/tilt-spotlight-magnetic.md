---
name: Tilt, spotlight, magnetic
group: Effects
classes: [RuTilt, RuSpotlight]
selectors: [[ruTilt], [ruSpotlight]]
showcase: /fx-pointer
summary: Tilts a surface toward the pointer in 3D and draws a soft light that follows the pointer, for large decorative cards on mouse and pen
layer: none
related: [feature-card, project-grid, shape, in-view-and-stagger]
---
# Tilt, spotlight, magnetic

Two pointer effects for surfaces. `ruTilt` tilts the element toward the pointer, and `ruSpotlight`
draws a soft light that follows it. Magnetic hover was cut, so this guide covers tilt and spotlight.

## Use it when / not when

- Large decorative cards on a showcase or landing page: project covers, feature tiles.
- A surface that should feel physical under a mouse or pen.
- Controls, dense lists or anything clicked often: no movement under the pointer.
- Text-heavy cards: tilted text is harder to read.
- Touch-only screens: both effects ignore touch.
- Magnetic pulls toward the cursor: not in the library.

## Quick start

```ts
import { RuSpotlight, RuTilt } from '@reazndev/ruby-ui';
// imports: [RuTilt, RuSpotlight]
```

```html
<article class="card" ruShape ruLayer="1" ruSpotlight [ruTilt]="3">…</article>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[ruTilt]` (RuTilt) | `ruTilt: number = 8` |
| `[ruSpotlight]` (RuSpotlight) | – |
<!-- api:end -->

## Options

| Input | Use it for |
|---|---|
| `[ruTilt]` | Largest tilt in degrees. Default 8. `0` turns tilt off. The project grid uses 3 for its cover look. |
| `ruSpotlight` | No input. Glow size is the `--ru-spot-size` custom property on the host, default 220px. |

## Patterns

```html
<!-- Spotlight only: a project card -->
<article class="fx-card project" ruShape ruLayer="1" ruSpotlight>
  <b>Ruby Labs</b>
  <span class="fx-muted">Design system and motion for a tactile product.</span>
</article>

<!-- A larger glow -->
<article class="card" ruShape ruLayer="1" ruSpotlight style="--ru-spot-size: 320px">…</article>

<!-- Tilt that depends on the card style -->
<article class="card" ruShape ruLayer="1" ruSpotlight [ruTilt]="look() === 'covers' ? 3 : 0">…</article>
```

## Design advice

- Keep tilt small: 3 to 8 degrees. The default 8 is strong for a card that also holds text.
- Use the spotlight on a shape (`ruShape` with a `ruLayer`). Its highlight comes from the surface.
- Use both effects on a few featured cards, not on every card in a grid.
- Do not add a hover lift on top. Hover sinks, it does not lift.

## Accessibility and motion

- Both effects are decoration. Nothing in them conveys state, so no ARIA is added.
- Touch input is ignored. Pen counts as a pointer.
- Tilt follows the pointer on a quick ease-out and springs back when it leaves.
- The spotlight fades in over the hover duration.
- At Instant tilt does not move. The spotlight still follows the pointer and appears at once.

## Gotchas

- Tilt writes the element's inline `transform` and `transition`. Do not bind `[style.transform]` on
  the same element.
- The spotlight sets `position: relative` and `isolation: isolate` on its host through its class.
  To place the host some other way, use more specific CSS.
