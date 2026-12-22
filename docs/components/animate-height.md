---
name: Animate height
group: Effects
classes: [RubyAnimateHeight]
selectors: [[rubyAnimateHeight]]
showcase: /animate-height
summary: Eases a box's height to its new size when its children are added, removed or resized, and fades new children in, for messages, banners and expanding content
layer: none
related: [collapsible, form-field, layout-transition, banner]
---
# Animate height

> **Experimental.** This API can change in a minor release. See the [release policy](../changelog.md#release-policy).

Eases the host's height to its new size whenever its children are added, removed or resized, and
fades new children in.

## Use it when / not when

- Content that appears or disappears inside a box: an error under a field, a banner, a details panel,
  a list that grows.
- A disclosure section: [collapsible](collapsible.md) already uses it.
- The position of an element moving rather than its height: [layout-transition](layout-transition.md).
- A width change: it applies at once, it is not tweened.

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyAnimateHeight } from '@reazndev/ruby-ui/animate-height';
// imports: [RubyAnimateHeight]

readonly error = signal(false);
```

```html
<div rubyAnimateHeight>
  @if (error()) {
    <p class="error">That address is taken</p>
  }
</div>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyAnimateHeight]` | – |
<!-- api:end -->

## Options

No inputs. What the directive does for each change:

| Change | Result |
|---|---|
| A child is added or removed | The height eases to the new size. A new child fades in from a 4 px drop and a 2 px blur; a removed one fades out in place. |
| A child resizes (text, an image loading, a nested transition) | The height follows the child. |
| The host's width changes (a window resize) | Applies at once. |

## Patterns

```ts
import { RubyShape, RubyLayer } from '@reazndev/ruby-ui';
// imports: [RubyShape, RubyLayer]
```

```html
<!-- Field messages: the wrapper animates, the message appears inside it -->
<div class="messages" rubyAnimateHeight aria-live="polite">
  @if (error()) {
    <p>{{ error() }}</p>
  }
</div>

<!-- Card that grows with its rows -->
<div class="card" rubyShape rubyLayer="1" rubyAnimateHeight>
  @for (row of rows(); track row.id) {
    <div class="row">{{ row.label }}</div>
  }
</div>
```

## Design advice

- Put the directive on the box that must grow, and put the changing content inside it.
- Do not give the host a fixed height. The height is what it animates.
- Nested regions work: the inner one moves itself and the outer one follows.
- Use it for messages and panels, not for whole pages.

## Accessibility and motion

- The height follows the unscaled box, even inside a panel that scales as it opens.
- The directive hides nothing and announces nothing. For messages that appear, set `aria-live` on
  the host, as the form field does.
- The clip during the tween keeps a focused field's ring inside the box while it grows.
- Motion: the height eases out over the move duration. New children fade and drop in. A removed
  child leaves a copy in its place that fades out at hover speed while the space closes over it.
  At [Instant](../terms.md#speed-and-instant) every change applies at once.

## Gotchas

- Give the host `position: relative` when children can be removed. The fading copy is absolutely
  placed, and an unpositioned host does not clip it, so it paints over what slides up below.

- The first layout sets the starting height. Later changes animate.
- Only direct children are watched for resizing. The host also animates when content is
  added or removed anywhere inside it.
- A child with its own CSS transition or its own `rubyAnimateHeight` moves itself; the host follows.
  If the host is already moving, it adjusts its target on the next frame.
- Set no `height` in CSS on the host.
