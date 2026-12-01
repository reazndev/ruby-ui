---
name: Sliding number
group: Effects
classes: [RuSlidingNumber]
selectors: [ru-sliding-number]
showcase: /fx-sliding-number
summary: A number whose digits roll column by column to each new value, for stats, counters, badges and readouts that change while the user watches
layer: none
related: [number-flow, stat, badge, number-field, meter]
---
# Sliding number

A number whose digits roll column by column to each new value, with tabular figures and the formatted text read by screen readers.

## Use it when / not when

- Use it for a figure that changes while the user is looking: stat values, badge counts, quantity
  fields, meter and progress percentages.
- Use it for formatted numbers: currency, percent and compact notation through `format`.
- A number that changes rarely or only on load: plain text is enough.
- A roll where symbols change too (+ to −, K to M): [number-flow](number-flow.md).
- Text that is not a number: [text-scramble](text-scramble.md) or [content-swap](content-swap.md).

## Quick start

```ts
import { RuSlidingNumber } from '@reazndev/ruby-ui';
// imports: [RuSlidingNumber]
```

```html
<ru-sliding-number [value]="credits()" [format]="{ style: 'currency', currency: 'EUR' }" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-sliding-number` | `value: number = required`<br>`format: Intl.NumberFormatOptions = –`<br>`locale: string = inject(LOCALE_ID)`<br>`direction: number = –`<br>`max: number = –`<br>`announce: boolean = true` |
<!-- api:end -->

## Options

| Input | Use it for |
|---|---|
| `format` | Any `Intl.NumberFormatOptions`: currency, percent, compact, unit. Unset shows plain digits. |
| `locale` | Defaults to the app's `LOCALE_ID`. Set it when one view shows another locale. |
| `direction` | Forces the roll: 1 up, -1 down, 0 jump with no roll. Unset follows the value. |
| `max` | The largest value. Caps the leading digit so minutes (max 59) roll 5 to 0 in one step. |
| `announce` | Polite screen reader announcement on each change. Default true. |

## Patterns

```html
<!-- Currency and percent side by side -->
<ru-sliding-number [value]="revenue()" [format]="{ style: 'currency', currency: 'EUR' }" />
<ru-sliding-number [value]="share()" [format]="{ style: 'percent', maximumFractionDigits: 0 }" />

<!-- Clock minutes that wrap from 59 to 00 -->
<ru-sliding-number [value]="minutes()" [max]="59" [format]="{ minimumIntegerDigits: 2 }" />

<!-- A readout next to a control that already announces its value -->
<ru-sliding-number [value]="fraction()" [format]="{ style: 'percent' }" [announce]="false" />
```

## Design advice

- Set the font size and weight on the host or a parent, not on the digits. The row is 1.15em
  tall, so the roll follows the text size.
- Pass `format` instead of a pre-formatted string. A string cannot roll.
- Use plain text for IDs and codes. A roll on them reads as noise.
- Fast counters are fine: a column keeps its speed when its target changes mid-roll.

## Accessibility and motion

- The formatted text sits in a visually hidden span, so the screen reader gets "€1,284.00", not
  the separate digits.
- With `announce` on (the default), each change goes to the polite live announcer. For a counter
  that ticks often, set `announce="false"` and announce the final value yourself.
- Set `announce="false"` where a parent already exposes the value: a slider thumb, a spinbutton,
  a split pane divider.
- Motion: each changed digit rolls on the calm spring over the morph duration, in the direction of
  the change. Moving columns get a short vertical blur. Digits that appear or disappear grow and
  shrink in width. At Instant the new value shows at once.

## Gotchas

- `value` is required and must be a number. Strings do not roll.
- A wrap such as 59 to 00 looks like a fall to the value alone, so the digits roll the long way
  down. Pass `direction` or `max`.
- `direction="0"` jumps with no animation.
- Non-digit characters (group separators, units, signs) appear and leave instead of rolling.
