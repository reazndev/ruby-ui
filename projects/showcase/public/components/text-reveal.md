---
name: Text reveal
group: Effects
classes: [RubyTextReveal]
selectors: [ruby-text-reveal]
showcase: /text-scramble
summary: Reveals a sentence word by word, each word fading in from a soft blur, once, when it scrolls into view
layer: none
related: [text-scramble, in-view-and-stagger, text-loop]
---
# Text reveal

## Example structure

```text
ruby-text-reveal
```

Splits a sentence into words and reveals them in sequence, once, when the element scrolls into view.

## Use it when / not when

- An intro line, a heading or a quote in a section the user scrolls to.
- Text that must be readable at once or inside a dense UI.
- A long paragraph: the delay grows with every word.
- Scrambled characters: [text-scramble](text-scramble.md).
- Text that changes and should animate each time: [text-scramble](text-scramble.md) replays on
  change, this one does not.

## Quick start

```ts
import { RubyTextReveal } from '@reazndev/ruby-ui/effects';
// imports: [RubyTextReveal]
```

```html
<ruby-text-reveal text="Components that feel tactile." />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-text-reveal` | `text: string = required`<br>`step: number = 60` |
<!-- api:end -->

## Options

| Input | Use it for |
|---|---|
| `text` | Required. Plain text, split on whitespace. Markup and links are not rendered. |
| `step` | Milliseconds between words at the default speed. Default 60. The showcase offers 30, 60 and 110. |

## Patterns

```html
<!-- Display heading: a quicker step suits big type -->
<h2 class="display"><ruby-text-reveal [text]="heading()" [step]="30" /></h2>

<!-- A quote with the default step -->
<blockquote><ruby-text-reveal [text]="quote" /></blockquote>
```

## Design advice

- Use it for one or two sentences. It is a moment on the page, not a way to set body text.
- Keep the text plain. Links and emphasis inside the sentence are lost, so put them outside.
- Use a short step for display type and the default for body-size quotes.

## Accessibility and motion

- The whole string sits in a visually hidden span and is read once. The visible words are hidden
  from screen readers.
- The reveal starts when the element enters the viewport, ignoring its bottom 15%.
- Motion: each word fades in from a 6 px blur and a 4 px drop, with an ease-out. The delay is the
  step times the word's position. It plays once.
- At Instant nothing is hidden and nothing animates.

## Gotchas

- Plain text only. `text` is a string input.
- It plays once. Changing `text` later swaps the words without a reveal.
- The delay adds up per word. Long text takes a long time to finish, so keep it to a sentence or
  two.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyTextReveal } from '@reazndev/ruby-ui/effects';

const QUOTE = 'Components that feel tactile, quick and quiet, in both themes and at every speed.';

@Component({
  selector: 'app-example',
  imports: [RubyTextReveal],
  templateUrl: './example.html',
})
export class Example {
  protected readonly quote = QUOTE;
}
```

```html
<ruby-text-reveal
  class="quote"
  [text]="quote"
/>
```
