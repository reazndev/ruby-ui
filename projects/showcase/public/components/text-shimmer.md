---
name: Text shimmer
group: Effects
classes: [RubyTextShimmer]
selectors: [[rubyTextShimmer]]
showcase: /text-shimmer
summary: A soft light band that sweeps across a label, for text that is still working (thinking, searching, generating)
layer: none
related: [text-loop, skeleton, reasoning-and-tool-call, spinner]
---
# Text shimmer

## Example structure

```text
span
  ruby-icon
  span rubyTextShimmer
```

A soft light band sweeps across text without a break. Its colours come from the text tokens, so it
works in both themes.

## Use it when / not when

- A label that shows work in progress: "Thinking", "Searching 14 files…", "Generating".
- A whole block that is loading: [skeleton](skeleton.md).
- A known amount of progress: [progress](progress.md).
- A status that changes once: [content-swap](content-swap.md).
- Text that is done: no shimmer.

## Quick start

```ts
import { RubyTextShimmer } from '@reazndev/ruby-ui/effects';
// imports: [RubyTextShimmer]
```

```html
<span rubyTextShimmer>Thinking</span>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyTextShimmer]` | – |
<!-- api:end -->

## Options

The directive has no inputs. Change the colours under [Restyling](#restyling), and keep them on
tokens.

## Patterns

```ts
import { RubyShape, RubyLayer } from '@reazndev/ruby-ui';
import { RubyIcon, rubySparkles } from '@reazndev/ruby-ui/icons';
// imports: [RubyShape, RubyLayer, RubyIcon]

// In the component
protected readonly rubySparkles = rubySparkles;
```

```html
<!-- Status line: the icon sits outside the shimmering span -->
<span class="status"><ruby-icon [icon]="rubySparkles" /><span rubyTextShimmer>Thinking</span></span>

<!-- A sentence inside a card -->
<div class="fx-card" rubyShape rubyLayer="1">
  <span rubyTextShimmer>Searching 14 files for "useShape"…</span>
</div>
```

## Design advice

- Use it on one short label at a time. Several shimmering labels on one screen compete.
- Pair it with a visible icon or action. A shimmer alone is easy to miss.
- Do not put a background behind the text. The band is drawn by clipping the text to a gradient.
- Keep the label short and in sentence case, like the other status text.

## Accessibility and motion

- The directive adds no ARIA. The label must say what is happening. If the status changes, put it in
  a live region yourself.
- Motion: a 2.2 s sweep that loops. The speed scales the loop.
- At Instant it stops and the label shows in its resting colour.
- It is a CSS animation, so the browser skips it off screen; unlike the text loop it needs no
  observer. Still keep the number of shimmering labels in a long list small.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-shimmer-base` | Resting colour of the text | `--fg-3` |
| `--ruby-shimmer-peak` | Colour of the band as it passes | `--fg` |

Set them on the element itself; the directive sets its own defaults there. See [Restyling](../restyling.md).

## Gotchas

- It only works on inline text. An icon or other element inside the span is not shimmered.
- It loops forever. To stop it, remove the directive.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyTextShimmer } from '@reazndev/ruby-ui/effects';
import { RubyIcon, rubySparkles } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyTextShimmer, RubyIcon],
  templateUrl: './example.html',
})
export class Example {
  protected readonly rubySparkles = rubySparkles;
}
```

```html
<span class="status"
  ><ruby-icon
    class="fx-muted"
    [icon]="rubySparkles"
  /><span rubyTextShimmer>Thinking</span></span
>
```
