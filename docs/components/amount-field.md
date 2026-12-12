---
name: Amount field
group: Form controls
classes: [RubyAmountField, RubyAutoFit]
selectors: [ruby-amount-field, [rubyAutoFit]]
showcase: /sig-amount
summary: Enter an amount in one currency and see it converted to another, with a swap button that exchanges the two
layer: −1 (well and cards variants)
related: [number-field, select, smooth-caret, field]
---

# Amount field

A large amount entry that converts as you type: the typed currency on one side, the converted
value on the other, and a swap button that sends both across to each other's place.

## Use it when / not when

- Use it for a currency conversion or any "amount in A, equivalent in B" entry: transfers, quotes,
  a payment in another currency.
- A plain number with no conversion: [number-field](number-field.md).
- Choosing a currency on its own: [select](select.md). The amount field takes its currencies as
  data and has no picker of its own.

## Quick start

```ts
import { RubyAmountCurrency, RubyAmountField } from '@reazndev/ruby-ui';
// imports: [RubyAmountField]
const EUR: RubyAmountCurrency = { code: 'EUR', symbol: '€', rate: 1.08, balance: 2480, hue: 'indigo' };
const USD: RubyAmountCurrency = { code: 'USD', symbol: '$', rate: 1, balance: 920, hue: 'green' };

protected readonly pair = signal<readonly [RubyAmountCurrency, RubyAmountCurrency]>([EUR, USD]);
protected readonly amount = signal<number | null>(1280);
```

```html
<ruby-amount-field [(pair)]="pair" [(amount)]="amount" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-amount-field` (RubyAmountField) | `[(pair)]: readonly [RubyAmountCurrency, RubyAmountCurrency] = required`<br>`[(amount)]: number \| null = null`<br>`variant: 'well' \| 'cards' = 'well'`<br>`decimals: number = 2`<br>`locale: string = inject(LOCALE_ID)` |
| `[rubyAutoFit]` (RubyAutoFit) | `rubyAutoFit: string = required`<br>`rubyAutoFitMax: number = 44`<br>`rubyAutoFitMin: number = 18` |
<!-- api:end -->

## Options

| `variant` | Look | Use it for |
|---|---|---|
| `well` (default) | One −1 well: the amount on top, the converted line below, the swap button at the end | Compact entry in a form |
| `cards` | Two stacked −1 cards, with the swap button in a notch cut into both | A converter page, where both sides matter equally |

Other inputs:

- `decimals`: the decimal places, applied to both sides. Use `0` for currencies without minor units.
- `locale`: number format (grouping and decimal separator). Defaults to the app's `LOCALE_ID`.

Each currency is an object:

- `code` and `symbol`: the code (`EUR`) and the coin symbol (one or two characters).
- `rate`: the value of one unit in a shared base, so any two currencies convert.
- `balance` (optional): what the user holds. It enables the Max button in the `cards` variant and
  the "Over balance" message in both.
- `hue` (optional): a palette hue for the coin, such as `indigo` or `green`. Default gray.

## Patterns

```html
<!-- Balance-aware converter -->
<ruby-amount-field variant="cards" [(pair)]="pair" [(amount)]="amount" />

<!-- German format, no decimals -->
<ruby-amount-field [(pair)]="pair" [(amount)]="amount" locale="de-DE" [decimals]="0" />
```

```html
<!-- Auto-fit any single line of text: the font shrinks to stay on one line -->
<span class="title" [rubyAutoFit]="title()" [rubyAutoFitMax]="40" [rubyAutoFitMin]="16">{{ title() }}</span>
```

## Design advice

- Use `well` for compact forms, and `cards` when both currencies deserve their own weight.
- `decimals` is one value for both sides. Use `2` unless every currency in the pair uses the same
  count.
- Give a currency a `hue` only to help the user tell them apart, not for decoration.
- Set `balance` only when you know it. Without it there is no Max button and no balance line.

## Accessibility and motion

- The amount is a native input in decimal mode, labelled "Amount in" plus the currency code.
- The swap button is labelled "Swap currencies". The Max button is text ("Max").
- Typing keeps the caret in place across inserted group separators, and the caret glides as in
  [smooth-caret](smooth-caret.md).
- The converted value rolls digit by digit. Swap turns the icon half a turn and both sides cross
  over to each other's place. Timings follow the global speed.
- The over-balance message is text in the field. Announce it yourself if the form needs it.

## Gotchas

- The Max button shows only in the `cards` variant, and only when `balance` is set. The `well`
  variant has no Max button.
- Typing above `balance` is allowed. The component only shows "Over balance"; enforce a limit in
  your own code.
- `pair` is required. Bind it and `amount` two-way (`[(pair)]`, `[(amount)]`), so swap and typing
  update your state.
- `amount` is `null` while the field is empty, not `0`.
- `[rubyAutoFit]` is used inside the amount field for the big figure. It fits any text in its
  parent, or an input itself, and is exported for other single-line text.
