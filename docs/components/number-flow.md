---
name: Number flow
group: Effects
classes: [RuNumberFlow]
selectors: [ru-number-flow]
showcase: /show2-number-flow
summary: A formatted number that springs between values, with digits rolling and symbols like the sign, unit or K to M cross-fading in place, for prices and live figures
layer: none
related: [sliding-number, pricing, stat, text-scramble]
---
# Number flow

A formatted number that springs between values: digits roll on a spring, and symbols (sign, unit, K
to M) cross-fade in place.

## Use it when / not when

- Use it for a price, a signed change, a compact count or a unit that changes with the value. The
  [pricing](pricing.md) block uses it.
- A counter that needs a direction, wrap-around or announcements: [sliding-number](sliding-number.md).
- A stat card or badge that announces its changes: [sliding-number](sliding-number.md).
- Text that is not a number: [text-scramble](text-scramble.md).

## Quick start

```ts
import { RuNumberFlow } from '@reazndev/ruby-ui';
// imports: [RuNumberFlow]
```

```html
<ru-number-flow [value]="price()" [format]="{ style: 'currency', currency: 'EUR' }" />
<ru-number-flow [value]="change()" [format]="{ style: 'percent', signDisplay: 'exceptZero' }" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-number-flow` | `value: number = required`<br>`format: Intl.NumberFormatOptions = –`<br>`locale: string = inject(LOCALE_ID)` |
<!-- api:end -->

## Options

| Input | Use it for |
|---|---|
| `format` | Any `Intl.NumberFormatOptions`. The showcase uses currency, percent with `signDisplay: 'exceptZero'`, compact notation and kilometre-per-hour units. |
| `locale` | Defaults to `LOCALE_ID`. Set it to format for another locale. |

There are only these two inputs. The roll direction comes from the change itself: up rolls up,
down rolls down.

## Patterns

```html
<!-- Price with a signed change beneath it -->
<ru-number-flow class="price" [value]="price()" [format]="{ style: 'currency', currency: 'EUR' }" />
<span [class.down]="change() < 0">
  <ru-number-flow [value]="change()" [format]="{ style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 1 }" />
</span>

<!-- Compact follower count -->
<ru-number-flow [value]="followers()" [format]="{ notation: 'compact', maximumFractionDigits: 1 }" />

<!-- The same value in another locale -->
<ru-number-flow [value]="price()" locale="de-DE" [format]="{ style: 'currency', currency: 'EUR' }" />
```

## Design advice

- Set the font size and weight on the host. The row is 1.2em tall, so the font sets the size.
- Show the sign with `signDisplay` and colour the direction with a class on a wrapper (the showcase
  turns a negative change down-coloured), not with the format.
- Keep the value numeric. A pre-formatted string cannot roll.
- Use it where the number is the content: prices, deltas, totals. Inside a sentence, plain text
  is calmer.

## Accessibility and motion

- The formatted text sits in a visually hidden span, so screen readers read the formatted value.
- Changes are not announced: the component has no live region. If a change matters, announce it
  yourself, or wrap the element in one with `aria-live`.
- Motion: digits roll on the calm spring over the morph duration, in the direction of the change.
  Digits and group separators that come or go grow and shrink in width. Symbols swap through a
  short blur. At Instant the new value shows at once.

## Gotchas

- The minus sign is always drawn as a true minus (U+2212), the width of a plus, whatever the locale
  uses.
- There is no `direction`, `max` or `announce` input. Use [sliding-number](sliding-number.md) when
  you need one.
- Digits keep their place counted from the decimal point, so a value that gains a digit grows the
  row instead of re-rolling every column.
