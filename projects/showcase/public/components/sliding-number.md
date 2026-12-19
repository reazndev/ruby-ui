---
name: Sliding number
group: Effects
classes: [RubySlidingNumber]
selectors: [ruby-sliding-number]
showcase: /sliding-number
summary: A formatted number whose digits roll to each new value while signs and symbols cross-fade in place, for stats, counters, prices and readouts that change while the user watches
layer: none
related: [badge, number-field, meter]
---
# Sliding number

## Example structure

```text
div
  button rubyIconButton
  button rubyIconButton
  button rubyButton
  button rubyButton
  button rubyButton
ruby-sliding-number
```

A formatted number whose digits roll to each new value, with tabular figures and the formatted text read by screen readers. Signs and symbols (+ to −, K to M) cross-fade in place.

## Use it when / not when

- Use it for a figure that changes while the user is looking: stat values, badge counts, quantity
  fields, meter and progress percentages.
- Use it for formatted numbers: currency, percent, compact notation, units and sign display through `format`.
- A number that changes rarely or only on load: plain text is enough.
- Text that is not a number: [text-scramble](text-scramble.md) or [content-swap](content-swap.md).

## Quick start

```ts
import { RubySlidingNumber } from '@reazndev/ruby-ui/effects';
// imports: [RubySlidingNumber]
```

```html
<ruby-sliding-number [value]="credits()" [format]="{ style: 'currency', currency: 'EUR' }" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-sliding-number` | `value: number = required`<br>`format: Intl.NumberFormatOptions = –`<br>`locale: string = inject(LOCALE_ID)`<br>`direction: number = –`<br>`max: number = –`<br>`announce: boolean = true`<br>`centered: boolean = false` |
<!-- api:end -->

## Options

| Input | Use it for |
|---|---|
| `format` | Any `Intl.NumberFormatOptions`: currency, percent, compact, unit. Unset shows plain digits. |
| `locale` | Defaults to the app's `LOCALE_ID`. The columns use the locale's digits. Set `format.numberingSystem` to override them. |
| `direction` | Forces the roll: 1 up, -1 down, 0 jump with no roll. Unset follows the value. |
| `max` | The largest value. Caps the leading digit so minutes (max 59) roll 5 to 0 in one step. |
| `announce` | Polite screen reader announcement on each change. Default true. |
| `centered` | Centres the digits' capitals in their window, for a number alone in a pill or box: a badge, a count chip, a readout. Leave it off when the number lines up with text beside it. Default false. |

## Patterns

```html
<!-- Currency and percent side by side -->
<ruby-sliding-number [value]="revenue()" [format]="{ style: 'currency', currency: 'EUR' }" />
<ruby-sliding-number [value]="share()" [format]="{ style: 'percent', maximumFractionDigits: 0 }" />

<!-- Clock minutes that wrap from 59 to 00 -->
<ruby-sliding-number [value]="minutes()" [max]="59" [format]="{ minimumIntegerDigits: 2 }" />

<!-- A change that crosses zero: the sign cross-fades from + to − -->
<ruby-sliding-number [value]="delta()" [format]="{ style: 'percent', signDisplay: 'exceptZero' }" />

<!-- A readout next to a control that already announces its value -->
<ruby-sliding-number [value]="fraction()" [format]="{ style: 'percent' }" [announce]="false" />
```

## Design advice

- Set the font size and weight on the host or a parent, not on the digits. The row is 1.15em
  tall, so the roll follows the text size.
- Pass `format` instead of a pre-formatted string. A string cannot roll.
- Use plain text for IDs and codes. A roll on them reads as noise.
- Fast counters are fine: a column keeps its speed when its target changes mid-roll.

## Accessibility and motion

- New digits use their unscaled width even when a parent button is pressed.
- The formatted text sits in a visually hidden span, so the screen reader gets "€1,284.00", not
  the separate digits.
- With `announce` on (the default), each change goes to the polite live announcer. For a counter
  that ticks often, set `announce="false"` and announce the final value yourself.
- Set `announce="false"` where a parent already exposes the value: a slider thumb, a spinbutton,
  a split pane divider.
- Motion: each changed digit rolls with ease-out over the morph duration, in the direction of
  the change. Moving columns get a short vertical blur. Digits that appear or disappear grow and
  shrink in width. Symbols that change in place (sign, K to M, currency) swap through a short blur
  while the width eases. At Instant the new value shows at once.

## Gotchas

- `value` is required and must be a number. Strings do not roll.
- A wrap such as 59 to 00 looks like a fall to the value alone, so the digits roll the long way
  down. Pass `direction` or `max`.
- `direction="0"` jumps with no animation.
- Digits are matched by their place around the decimal point, so 9.5 to 10.25 rolls the ones
  digit and adds a tens and a second fraction digit. Group separators, units and signs never roll:
  they appear, leave or cross-fade.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubySlidingNumber } from '@reazndev/ruby-ui/effects';
import { rubyMinus, rubyPlus, rubyShuffle } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports, RubySlidingNumber],
  templateUrl: './example.html',
})
export class Example {
  protected readonly value = signal(1284);
  private readonly step = signal(0);
  protected readonly rubyMinus = rubyMinus;
  protected readonly rubyPlus = rubyPlus;
  protected readonly rubyShuffle = rubyShuffle;
  protected add(n: number): void {
    this.set(Math.max(0, this.value() + n));
  }
  protected shuffle(): void {
    this.set(Math.floor(Math.random() * 99000) + 10);
  }
  private set(next: number): void {
    this.step.set(next - this.value());
    this.value.set(next);
  }
}
```

```html
<div class="actions">
  <button
    rubyIconButton
    variant="secondary"
    round
    [icon]="rubyMinus"
    aria-label="Subtract 1"
    (click)="add(-1)"
  ></button>
  <button
    rubyIconButton
    variant="secondary"
    round
    [icon]="rubyPlus"
    aria-label="Add 1"
    (click)="add(1)"
  ></button>
  <button
    rubyButton
    variant="secondary"
    (click)="add(25)"
    >+25</button
  >
  <button
    rubyButton
    variant="secondary"
    (click)="add(-480)"
    >−480</button
  >
  <button
    rubyButton
    variant="secondary"
    [icon]="rubyShuffle"
    (click)="shuffle()"
    >Shuffle</button
  >
</div>
<ruby-sliding-number
  class="big"
  [value]="value()"
/>
```
