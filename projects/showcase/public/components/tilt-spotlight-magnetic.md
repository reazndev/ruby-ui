---
name: Tilt and spotlight
group: Effects
classes: [RubyTilt, RubySpotlight]
selectors: [[rubyTilt], [rubySpotlight]]
showcase: /spotlight
summary: Tilts a surface toward the pointer in 3D and draws a soft light that follows the pointer, for large decorative cards on mouse and pen
layer: none
related: [project-grid, shape, in-view-and-stagger]
---
# Tilt and spotlight

## Example structure

```text
article rubyShape rubyLayer rubySpotlight
  b
  span
  span
    ruby-icon
```

Two pointer effects for surfaces. `rubyTilt` tilts the element toward the pointer, and `rubySpotlight`
draws a soft light that follows it.

## Use it when / not when

- Large decorative cards on a showcase or landing page: project covers, feature tiles.
- A surface that should feel physical under a mouse or pen.
- Controls, dense lists or anything clicked often: no movement under the pointer.
- Text-heavy cards: tilted text is harder to read.
- Touch-only screens: both effects ignore touch.
- Magnetic pulls toward the cursor: not in the library.

## Quick start

```ts
import { RubyShape, RubyLayer } from '@reazndev/ruby-ui';
import { RubySpotlight, RubyTilt } from '@reazndev/ruby-ui/effects';
// imports: [RubyTilt, RubySpotlight, RubyShape, RubyLayer]
```

```html
<article class="card" rubyShape rubyLayer="1" rubySpotlight [rubyTilt]="3">…</article>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyTilt]` (RubyTilt) | `rubyTilt: number = 8` |
| `[rubySpotlight]` (RubySpotlight) | – |
<!-- api:end -->

## Options

| Input | Use it for |
|---|---|
| `[rubyTilt]` | Largest tilt in degrees. Default 8. `0` turns tilt off. The project grid uses 3 for its cover look. |
| `rubySpotlight` | No input. Set the glow size under [Restyling](#restyling). |

## Patterns

```html
<!-- Spotlight only: a project card -->
<article class="fx-card project" rubyShape rubyLayer="1" rubySpotlight>
  <b>Ruby Labs</b>
  <span class="fx-muted">Design system and motion for a tactile product.</span>
</article>

<!-- A larger glow -->
<article class="card" rubyShape rubyLayer="1" rubySpotlight style="--ruby-spot-size: 320px">…</article>

<!-- Tilt that depends on the card style -->
<article class="card" rubyShape rubyLayer="1" rubySpotlight [rubyTilt]="look() === 'covers' ? 3 : 0">…</article>
```

## Design advice

- Keep tilt small: 3 to 8 degrees. The default 8 is strong for a card that also holds text.
- Use the spotlight on a shape (`rubyShape` with a `rubyLayer`). Its highlight comes from the surface.
- Use both effects on a few featured cards, not on every card in a grid.
- Do not add a hover lift on top. Hover sinks, it does not lift.

## Accessibility and motion

- Both effects are decoration. Nothing in them conveys state, so no ARIA is added.
- Touch input is ignored. Pen counts as a pointer.
- Tilt follows the pointer on a quick ease-out and eases back when it leaves.
- The spotlight fades in over the hover duration.
- At Instant tilt does not move. The spotlight still follows the pointer and appears at once.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-spot-size` | Size of the spotlight glow | 220px |

Set it on the element itself; the directive sets its own default there. See [Restyling](../restyling.md).

## Gotchas

- Tilt writes the element's inline `transform` and `transition`. Do not bind `[style.transform]` on
  the same element.
- The spotlight sets `position: relative` and `isolation: isolate` on its host through its class.
  To place the host some other way, use more specific CSS.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubySpotlight } from '@reazndev/ruby-ui/effects';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyIcon, rubyArrowUpRight } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubySpotlight, RubyLayer, RubyShape, RubyIcon],
  templateUrl: './example.html',
})
export class Example {
  protected readonly rubyArrowUpRight = rubyArrowUpRight;
}
```

```html
<article
  class="fx-card project"
  rubyShape
  rubyLayer="-1"
  rubySpotlight
>
  <b>Ruby Labs</b>
  <span class="fx-muted">Design system and motion for a tactile product.</span>
  <span class="link">Open <ruby-icon [icon]="rubyArrowUpRight" /></span>
</article>
```
