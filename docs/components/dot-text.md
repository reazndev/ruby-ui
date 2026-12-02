---
name: Dot text
group: Dot matrix
classes: [RuDotText]
selectors: [ru-dot-text]
showcase: /dot-text
summary: Short text set in a 5×7 or 3×5 dot font that animates per dot when it changes; use it for a status word, a clock or a counter that is a display, not body copy
layer: −2 well
related: [dot-matrix, dot-icon, dot-loader, text-scramble, text-loop]
---

# Dot text

Text drawn in a dot font on the dot matrix, where a change of text animates dot by dot.

## Use it when / not when

- Use it for a short display word or number that changes: a status, a clock, a counter, a label on a
  hero or a card.
- Running text, labels in forms, or anything people read at length: plain text. Dots are for
  display, not reading.
- Text that changes letter by letter without dots: [text-scramble](text-scramble.md) or
  [text-loop](text-loop.md).
- A picture that is not text: [dot-icon](dot-icon.md) for the named glyphs, or [dot-matrix](dot-matrix.md)
  for a custom frame.

## Quick start

```ts
import { RuDotText } from '@reazndev/ruby-ui';
// imports: [RuDotText]
```

```html
<ru-dot-text text="HELLO" />
<ru-dot-text [text]="status()" [cells]="7" align="center" [dot]="5" transition="travel" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-dot-text` | `text: string = ''`<br>`font: '5x7' \| '3x5' = '5x7'`<br>`cells: number \| undefined = undefined`<br>`align: 'start' \| 'center' \| 'end' = 'start'`<br>`color: number = 0`<br>`transition: 'auto' \| 'touch' \| 'dissolve' \| 'wave' \| 'scanline' \| 'travel' \| order function = 'auto'`<br>`dot: number = 6`<br>`gap: number \| undefined = undefined`<br>`shape: 'round' \| 'square' = 'round'` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
|---|---|---|
| `font` `5x7` (default) | Seven rows high; capitals, digits and punctuation | Headlines, status words, clocks |
| `font` `3x5` | Five rows high, small | Tight spaces, captions, digits inside a ring |
| `cells` | Width in characters | Fix it when the text changes length, so the dots do not reflow |
| `align` | `start`, `center`, `end` | Where the text sits in the fixed width. `end` keeps the last characters when it cuts |
| `color` | Palette index 0 to 3 (0 ruby, 1 teal, 2 orange, 3 ink) | Ink for quiet text, ruby for a status |
| `transition` | As the matrix; `auto` by default | `travel` for text that slides, `scanline` for a reveal |
| `dot` and `gap` | Dot size and gap in px | Scale the text to its context |

## Patterns

```html
<!-- Fixed-width counter: the dots do not jump when the digits change length -->
<ru-dot-text [text]="count()" [cells]="5" align="end" [dot]="6" [color]="2" />

<!-- A status word that changes on a timer or on a click -->
<ru-dot-text [text]="state()" [cells]="7" align="center" [dot]="5" (click)="next()" />

<!-- Small caption text in the 3x5 font -->
<ru-dot-text text="LIVE" font="3x5" [dot]="3" [color]="3" />
```

## Design advice

- Use it at display sizes. The showcase uses 5 px dots for 5×7 and 3 px for the 3×5 sets.
- Pick one `font` per view. Mixing 5×7 and 3×5 looks like two systems.
- Set `cells` for any text that changes, so the layout stays still.
- Keep it to one line. Dot text does not wrap.
- Use ruby (`color="0"`) for one status at a time. Ink (`color="3"`) for the rest.

## Accessibility and motion

- The host is `role="img"` with the text as its label, so a screen reader reads the words. The
  label follows `text`, so it updates with the value.
- The dots are not read individually; the canvas inside is hidden.
- Changes animate per dot with the matrix's transition and the global speed. At Instant they are
  immediate.
- The text is not a live region. If a change must be announced, put the same text in an
  `aria-live` element.

## Gotchas

- Text is uppercased. Lowercase letters show as capitals; unknown characters show as `?`.
- Without `cells`, the width is the text's length, so a changing value reflows the layout. Set `cells`.
- When `text` is longer than `cells`, the extra characters are cut: from the end with `start` and
  `center`, from the start with `end`.
- Characters are one dot column apart; there is no tracking input.
- The host is `inline-flex` and sizes itself from the font, `dot` and `gap`. Don't size it with CSS.
