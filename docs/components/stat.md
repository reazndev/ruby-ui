---
name: Stat
group: Data display
classes: [RubyStat]
selectors: [ruby-stat]
showcase: /disp-stat
summary: A metric with a label, a rolling value, a trend arrow and an optional goal bar; reach for it for one number people check at a glance
layer: none (sits in a card: −1 recessed, or 0 ground with a goal)
related: [card-and-notch-card, progress, sparkline, sliding-number]
---

# Stat

A single metric: a label, the value (it rolls to new values), an optional trend with an arrow and an
optional goal bar. It is a block of text, so put it in a `ruby-card`.

## Use it when / not when

- Use it for a KPI on a dashboard: revenue, visitors, signups, with its change.
- A trend over time: [sparkline](sparkline.md) or [line-chart](line-chart.md).
- A range that fills up, such as a quota: [meter](meter.md). Work that finishes: [progress](progress.md).
- Plain label and value pairs in a detail view: [description-list](description-list.md).

## Quick start

```ts
import { RubyCardImports, RubyStat } from '@reazndev/ruby-ui';
// imports: [RubyCardImports, RubyStat]

protected readonly eur: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 };
```

```html
<ruby-card><ruby-stat label="Revenue" [value]="12480" [format]="eur" [trend]="0.124" /></ruby-card>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-stat` | `label: string = –`<br>`value: number = required`<br>`format: Intl.NumberFormatOptions = –`<br>`trend: number = –`<br>`goal: number = –`<br>`goodWhen: 'up' \| 'down' = 'up'`<br>`locale: string = inject(LOCALE_ID)` |
<!-- api:end -->

## Options

- `trend`: a fraction, so `0.124` shows +12.4%. Positive points up; negative points down. The number
  shown is the size of the change.
- `goodWhen`: `up` (default) or `down`. It picks the success or danger colour for the trend. Use
  `down` when lower is better, such as churn or cost.
- `goal`: adds a bar from zero to the goal and a "Goal 500" line in the value's format.
- `format`: `Intl.NumberFormatOptions`, such as currency, percent or decimal places. Without it the
  value prints as a plain number.
- Card: `ruby-card` is recessed (−1) by default. The showcase puts a goal stat on the ground with
  `<ruby-card layer="0">`.

## Patterns

```html
<!-- Dashboard row: one stat per card, equal widths -->
<div class="grid">
  <ruby-card><ruby-stat label="Visitors" [value]="48210" [trend]="0.082" /></ruby-card>
  <ruby-card><ruby-stat label="Orders" [value]="1640" [trend]="0.21" /></ruby-card>
</div>

<!-- Goal on the ground -->
<ruby-card layer="0"><ruby-stat label="Signups" [value]="312" [goal]="500" /></ruby-card>

<!-- Lower is better: the colour follows the direction -->
<ruby-card><ruby-stat label="Churn" [value]="2" [trend]="-0.3" goodWhen="down" /></ruby-card>
```

## Design advice

- One number per stat. Keep the label short and the value large.
- Say the period in the surrounding text ("vs last week"); the component does not carry one.
- Use `goodWhen="down"` only when lower is better. Otherwise leave it on `up`.
- Put stats in a grid of equal cards so the values line up.
- Don't use a stat for a value that never changes; a description list reads better.

## Accessibility and motion

- The label is plain text and the value is real text, kept for screen readers by the sliding number.
- The trend's direction is an icon only. Screen readers hear the size of the change, not its sign.
  If the sign matters, say it in the text (for example "up 12.4% vs last week").
- The goal bar is a progressbar labelled "Goal"; the goal line is visible text.
- Motion: the value rolls to a new number, the arrow turns with ease-out when the direction flips, and
  the goal bar slides to its value. The global speed applies.

## Gotchas

- `trend` is a fraction. Passing `12.4` shows +1240%.
- A `trend` of `0` shows no colour and an up arrow. Leave `trend` unset to hide the trend.
- The goal bar fills to `value / goal` and stops at full when the value passes the goal.
- `value` is required and must be a number.
