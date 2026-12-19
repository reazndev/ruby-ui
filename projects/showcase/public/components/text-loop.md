---
name: Text loop
group: Effects
classes: [RubyTextLoop]
selectors: [ruby-text-loop]
showcase: /text-loop
summary: Cycles through a list of words in one spot, the old word blurring out while the next one's letters rise in, for a rotating word in a headline
layer: none
related: [text-reveal, text-shimmer, content-swap, hero]
---
# Text loop

## Example structure

```text
p
  ruby-text-loop
```

Cycles through a list of words in one spot: the old word blurs out, the next one's letters rise in,
and the width follows each word.

## Use it when / not when

- Use it in a headline to rotate the one word that varies ("Feels quick").
- A placeholder example that cycles, or a short rotating list of benefits.
- A status that changes once: [content-swap](content-swap.md).
- A label that is still working: [text-shimmer](text-shimmer.md).
- Text the user must read in full or at their own pace: it moves every `interval`. Use plain text
  or a list.

## Quick start

```ts
import { RubyTextLoop } from '@reazndev/ruby-ui/effects';
// imports: [RubyTextLoop]

protected readonly words = ['tactile', 'quick', 'quiet'];
```

```html
<h1>Feels <ruby-text-loop [words]="words" /></h1>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-text-loop` | `words: readonly string[] = required`<br>`interval: number = 2600` |
<!-- api:end -->

## Options

| Input | Use it for |
|---|---|
| `words` | Required. The words to cycle through, in order. |
| `interval` | Milliseconds each word stays. Default 2600. Not scaled by motion speed, because it is reading time. The showcase offers 1400, 2600 and 4000. |

## Patterns

```html
<!-- Hero headline: the loop closes the sentence, so the line stays short -->
<h1>Feels <ruby-text-loop [words]="words" /></h1>

<!-- Longer words need more reading time -->
<h1>Built for <ruby-text-loop [words]="longWords" [interval]="4000" /></h1>
```

## Design advice

- Keep the words close in length and part of speech, so the sentence reads the same at every step.
- Put the loop at the end of a line. Its width follows each word, so text after it moves.
- Give the static words the same font, size and weight: the loop inherits the surrounding type.
- Keep the list short. The showcase uses three words.

## Accessibility and motion

- The visible word is hidden from screen readers. They read the whole list once, comma separated.
- Motion: the old word blurs out while the new letters rise one after another, 28 ms apart at the
  default speed. The width eases to the new word.
- The loop pauses while it is off screen or the tab is hidden.
- At Instant (and with reduced motion) it does not start: the first word stays.

## Gotchas

- At Instant it never advances. Make sure the first word reads well on its own.
- `interval` ignores the motion speed by design.
- Changing `words` keeps the current position, so the new list continues from the same index.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyTextLoop } from '@reazndev/ruby-ui/effects';

@Component({
  selector: 'app-example',
  imports: [RubyTextLoop],
  templateUrl: './example.html',
})
export class Example {
  protected readonly words = ['tactile', 'quick', 'quiet', 'precise', 'yours'];
}
```

```html
<p class="line"
  >Feels
  <ruby-text-loop
    class="word"
    [words]="words"
/></p>
```
