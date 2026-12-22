---
name: Text scramble
group: Effects
classes: [RubyTextScramble]
selectors: [ruby-text-scramble]
showcase: /text-scramble
summary: Scrambles each character before it settles on the final text, for a heading or status label that arrives or changes
layer: none
related: [text-reveal, text-loop, sliding-number]
---
# Text scramble

> **Experimental.** This API can change in a minor release. See the [release policy](../changelog.md#release-policy).

Shows random glyphs in each character's place before it settles on `text`, left to right. Each
character settles at its own moment.

## Use it when / not when

- A heading or label that arrives on load.
- A status label that changes and should replay each time.
- A short code, name or ID revealed on screen.
- A paragraph: the total time is fixed, so a long line flickers fast. Use [text-reveal](text-reveal.md).
- A number: [sliding-number](sliding-number.md).
- Text that changes many times a second: each change replays the scramble.

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyTextScramble } from '@reazndev/ruby-ui/text-scramble';
// imports: [RubyTextScramble]

protected readonly title = signal('Deployments');
```

```html
<ruby-text-scramble [text]="title()" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-text-scramble` | `text: string = required` |
<!-- api:end -->

## Options

One input, `text`. The scramble lasts about 1.8 times the morph duration at the current speed.
Glyphs are mid-width letters and digits, so scrambled characters stay close to the width they reserve.

## Patterns

```html
<!-- Heading on load -->
<h1><ruby-text-scramble text="Ruby UI" /></h1>

<!-- A label that replays when its state changes -->
<ruby-text-scramble class="line" [text]="line()" />
```

## Design advice

- Use it for one short line. Long lines get very little time per character.
- Trigger it on real changes only. Do not change `text` on every render or from a timer.
- Keep the scrambled text in the same font and size as the final text. Scrambling changes letters,
  not the type.

## Accessibility and motion

- The final text sits in a visually hidden span and is read once. The scrambling characters are
  hidden from screen readers.
- Motion: for the first 30% of the duration every character scrambles. Then each character settles
  in turn, left to right. Glyphs swap about every 45 ms.
- At [Instant](../terms.md#speed-and-instant) the text shows at once.

## Gotchas

- It replays on any change of `text`, including a one-letter edit. There is no trigger input.
- Whitespace is skipped. Only visible characters scramble.
