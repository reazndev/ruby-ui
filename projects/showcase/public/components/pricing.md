---
name: Pricing
group: Page blocks
classes: [RubyPricing, RubyPriceTierCard]
selectors: [ruby-pricing, ruby-price-tier]
showcase: /pricing
summary: A pricing section with a monthly/yearly switch and tier cards, where one tier can carry a raised edge badge; reach for it on a landing page that sells plans
layer: 0 (tiers on the ground); the badged tier is −1
related: [block-frame, accordion, call-to-action]
---

# Pricing

## Example structure

```text
ruby-pricing
```

A pricing section: a monthly/yearly switch above a row of tier cards. Prices animate to their new
value when the period changes, and one tier can carry a badge cut into its top edge.

## Use it when / not when

- A landing page or settings page that shows two to four plans side by side.
- Not for a single price with one button: use a [call-to-action](call-to-action.md) band.
- Not for a plan picker inside an app's billing page: use [settings](settings.md) rows or a
  [radio-group](radio-group.md).
- Not for a price in running text: write it in copy.

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyPricingImports, RubyPriceTier, RubyPricingPeriod } from '@reazndev/ruby-ui/blocks';
// imports: [RubyPricingImports]

tiers: RubyPriceTier[] = [
  { name: 'Starter', monthly: 0, yearly: 0, features: ['Five projects'], cta: 'Start free' },
  { name: 'Team', monthly: 24, yearly: 19, features: ['Unlimited projects', 'SSO'], cta: 'Start trial', badge: 'Popular' },
];
period = signal<RubyPricingPeriod>('month');
```

```html
<ruby-pricing
  heading="Pick a plan"
  [tiers]="tiers"
  [(period)]="period"
  yearlyNote="−20%"
  (choose)="start($event)" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-pricing` (RubyPricing) | `tiers: readonly RubyPriceTier[] = required`<br>`currency: string = 'EUR' (or the app's provideRuby dates.currency)`<br>`yearlyNote: string = ''`<br>`[(period)]: 'month' \| 'year' = 'month'`<br>`(choose): RubyPriceTier`<br>`heading: string = ''`<br>`eyebrow: string = ''`<br>`lede: string = ''`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`align: 'center' \| 'start' = 'center'` |
| `ruby-price-tier` (RubyPriceTierCard) | `tier: RubyPriceTier = required`<br>`period: 'month' \| 'year' = 'month'`<br>`currency: string = 'EUR' (or the app's provideRuby dates.currency)`<br>`(choose): void` |
<!-- api:end -->

`RubyPriceTier` fields: `name`, `monthly`, `yearly` (both per month), `features`, `cta` (button label,
starting with a verb), optional `blurb` and `badge`. `ruby-pricing` also takes the block heading
inputs (`heading`, `eyebrow`, `lede`, `layout`, `align`).

## Options

- `[(period)]`: `month` (default) or `year`. The switch is a segmented control; prices show the
  `monthly` or `yearly` value.
- `yearlyNote`: a short label on the yearly switch, such as "−20%".
- `currency`: ISO code for the price format (default `EUR`).
- `badge` on a tier: sets that tier on a −1 card with the badge on its top edge, cut into the card. The
  badged tier's button becomes a primary (ruby) button; the others are secondary.
- `(choose)` on `ruby-pricing` emits the tier; on `ruby-price-tier` it emits with no payload.

## Patterns

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
// imports: [RubyButtonImports]
```

```html
<!-- Standalone tier row without the section frame -->
<div class="plans">
  @for (t of tiers; track t.name) {
    <ruby-price-tier [tier]="t" [period]="period()" currency="USD" (choose)="start(t)" />
  }
</div>

<!-- Heading action above the plans -->
<ruby-pricing heading="Pick a plan" [tiers]="tiers" [(period)]="period">
  <a rubyBlockHead rubyButton variant="ghost" href="/compare">Compare plans</a>
</ruby-pricing>
```

## Design advice

- Put at most one badge in a row. The badged tier is the recommended plan; two badges say no
  recommendation.
- Keep two to four tiers. The row gets narrow fast; a fifth tier needs a different layout.
- Keep the same number of features in each tier's list where you can; uneven lists look uneven.
- Use `cta` verbs that match the action ("Start trial", "Contact sales"). Keep them short.
- Show the yearly saving in `yearlyNote` only when the yearly price is actually lower.

## Accessibility and motion

- The period switch is labelled "Billing period" by the component.
- Each tier's button is a normal button; `(choose)` is the only action the block adds.
- The badge is visible text on the tier. Do not rely on its colour to mark the recommendation.
- Motion: prices roll to the new value (number flow), tiers stagger in (70 ms at ×1), the badged
  tier sits on its own card. All scale with the global speed; at Instant the change is immediate.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-pricing-radius` | Corner radius of each tier card; the G2 shape and badge notch follow it | `--r-card` (20px) |
| `--ruby-pricing-padding` | Padding inside each tier card | `24px 22px 22px` |
| `--ruby-pricing-gap` | Space between tiers side by side | 16px |
| `--ruby-pricing-font-size` | Size of the price | 40px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `tiers` is required, and every tier needs both `monthly` and `yearly` numbers.
- `ruby-price-tier` draws a card only when the tier has a `badge`; the surface is −1 only then.
- The currency is formatted with no decimals (`maximumFractionDigits: 0`); enter prices in whole
  units or format them yourself.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import {
  RubyPricingImports,
  type RubyPricingPeriod,
  type RubyPriceTier,
} from '@reazndev/ruby-ui/blocks';

const TIERS: readonly RubyPriceTier[] = [
  {
    name: 'Starter',
    blurb: 'For side projects.',
    monthly: 0,
    yearly: 0,
    cta: 'Start free',
    features: ['All components', 'Light and dark', 'Community help'],
  },
  {
    name: 'Pro',
    blurb: 'For one product team.',
    monthly: 24,
    yearly: 19,
    cta: 'Start trial',
    badge: 'Popular',
    features: ['Everything in Starter', 'Page blocks', 'Figma kit', 'Priority help'],
  },
  {
    name: 'Studio',
    blurb: 'For agencies.',
    monthly: 59,
    yearly: 47,
    cta: 'Talk to us',
    features: ['Everything in Pro', 'Unlimited clients', 'Custom themes'],
  },
];

@Component({
  selector: 'app-example',
  imports: [RubyPricingImports],
  templateUrl: './example.html',
})
export class Example {
  protected readonly tiers = TIERS;
  protected readonly shown = signal<RubyPricingPeriod>('month');
}
```

```html
<ruby-pricing
  class="wide"
  heading="Pick a plan"
  lede="Change or cancel any time."
  [tiers]="tiers"
  [(period)]="shown"
  yearlyNote="−20%"
/>
```
