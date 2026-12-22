---
name: Logos and quotes
group: Page blocks
classes: [RubyLogoStrip, RubyQuotes, RubyQuoteTemplate]
selectors: [ruby-logo-strip, ruby-quotes, ng-template[rubyQuote]]
showcase: /marquee
summary: A looping logo strip and two rows of testimonial cards for social proof on a landing page; reach for them under the hero or near the pricing
layer: 0 (logos on the ground); quote cards are −1 cards
related: [block-frame, hero, pricing, marquee]
---

# Logos and quotes

Two social-proof blocks: a `ruby-logo-strip` of client names and marks that loops slowly, and
`ruby-quotes`, two rows of testimonial cards looping in opposite directions. Both take the shared
block heading.

## Use it when / not when

- Under a hero or above pricing, to show who uses the product and what they say.
- Not for a single testimonial inside a page: use a [card](card-and-notch-card.md) with a quote.
- Not for a looping feed of arbitrary content: use [marquee](marquee.md) directly.
- Not for a grid of client photos with names that must be read: use a [list](list.md) or a grid.

## Quick start

```ts
import { RubyLogoStrip } from '@reazndev/ruby-ui/logo-strip';
import { RubyQuotes } from '@reazndev/ruby-ui/quotes';
import { RubyLogo, RubyQuote } from '@reazndev/ruby-ui/blocks';
// imports: [RubyLogoStrip, RubyQuotes]

clients: RubyLogo[] = [
  { label: 'Ruby Labs' },
  { label: 'Gleis 7', path: 'M2 3h21L12 21H6l8.3-13H2zm0 7h8.6l-3.2 5H2z' },
];
quotes: RubyQuote[] = [{ text: 'It just works.', name: 'Tess Ruby', role: 'CTO, Gleis 7' }];
```

```html
<ruby-logo-strip eyebrow="Trusted by" [logos]="clients" />
<ruby-quotes eyebrow="Kind words" heading="Teams ship with it" [quotes]="quotes" equalHeight />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-logo-strip` (RubyLogoStrip) | `logos: readonly RubyLogo[] = required`<br>`speed: number = 32`<br>`heading: string = ''`<br>`eyebrow: string = ''`<br>`lede: string = ''`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`align: 'center' \| 'start' = 'center'` |
| `ruby-quotes` (RubyQuotes) | `quotes: readonly RubyQuote[] = required`<br>`equalHeight: boolean = false`<br>`speed: number = 24`<br>`heading: string = ''`<br>`eyebrow: string = ''`<br>`lede: string = ''`<br>`layout: 'stacked' \| 'aside' = 'stacked'`<br>`align: 'center' \| 'start' = 'center'` |
| `ng-template[rubyQuote]` (RubyQuoteTemplate) | – |
<!-- api:end -->

- `RubyLogo` always shows the company name (`label`). Pass an SVG path string (`path`) for a custom
  mark or `icon` for a library icon. The path uses a 24 × 24 viewBox and fills with the text colour.
  If you set both, the path wins. Screen readers announce the name once.
- `RubyQuote`: `text`, `name`, `role`, optional `avatar` (image URL, shown beside the name).
- `speed`: pixels per second at the default speed, scaled by the [global speed](../terms.md#speed-and-instant) (see
  [marquee](marquee.md)). Logo default 32, quotes default 24.
- Both take the block heading (`heading`, `eyebrow`, `lede`, `layout`, `align`).

## Options

- `ruby-logo-strip` with only an `eyebrow` ("Trusted by") and `layout="aside"` reads well beside the
  strip.
- `ruby-quotes` splits `quotes` into two rows of about equal length; the second row runs in reverse.
- Add `equalHeight` to match every card in both rows to the tallest quote and align author details
  at the bottom. By default, each card sizes to its own content.

## Custom content

`ng-template rubyQuote` replaces what each testimonial card shows: the quote, the avatar, the name
and the role. Its context, `RubyQuoteContext`, has the quote as `let-quote`, plus `index` (its place
in `quotes`). The card keeps its surface and its place in the looping rows.

The rows loop by copying their cards, and the copies are static. Keep buttons and links out of the
template.

```ts
import { RubyQuotes } from '@reazndev/ruby-ui/quotes';
import { RubyQuoteTemplate } from '@reazndev/ruby-ui/quote-template';
// imports: [RubyQuotes, RubyQuoteTemplate]
```

```html
<ruby-quotes heading="Teams ship with it" [quotes]="quotes">
  <ng-template rubyQuote let-quote>
    <app-review [stars]="5" [text]="quote.text" [author]="quote.name" />
  </ng-template>
</ruby-quotes>
```

## Patterns

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
// imports: [RubyButtonImports]
```

```html
<!-- Logo strip beside its label, with a quiet link -->
<ruby-logo-strip layout="aside" eyebrow="Trusted by" [logos]="clients">
  <a rubyBlockHead rubyButton variant="ghost" href="/customers">All customers</a>
</ruby-logo-strip>

<!-- Quote rail under the hero, stacked -->
<ruby-quotes eyebrow="Kind words" heading="Teams ship with it" [quotes]="quotes" [speed]="28" />
```

## Design advice

- Give each quote a name and a role line; the role carries the proof.
- Keep company names short and use marks that read clearly at 20px.
- Keep quotes to one or two sentences; long quotes make the cards uneven in height.
- Do not put pricing or a call to action inside the quote block; keep it proof, not pitch.

## Accessibility and motion

- The strips loop. Pointing at a row eases it to a stop, so the text is readable on hover; there is
  no pause button. If the content is important, also list it in static text elsewhere.
- Quotes are `figure`/`blockquote` with a `figcaption`; the avatar is decorative beside the name.
- Motion: the rows loop at their speed and ease to a stop under the pointer; at Instant they hold
  still. All scale with the global speed.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-logos-and-quotes-width` | Width of each quote card | 300px |
| `--ruby-logos-and-quotes-padding` | Padding inside each quote card | `18px 18px 16px` |
| `--ruby-logos-and-quotes-gap` | Space between quote cards and between the two rows | 14px |
| `--ruby-logos-and-quotes-font-size` | Size of the quote text | 14px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Pass only the SVG path’s `d` value. The strip uses one colour for the whole mark.
- With one quote, the second row is empty and is not rendered; the block shows one loop only.
- Quote text and role are plain text; any markup in them is not rendered.
