---
name: Logos and quotes
group: Page blocks
classes: [RubyLogoStrip, RubyQuotes]
selectors: [ruby-logo-strip, ruby-quotes]
showcase: /marquee
summary: A looping logo strip and two rows of testimonial cards for social proof on a landing page; reach for them under the hero or near the pricing
layer: 0 (logos on the ground); quote cards are −1 cards
related: [block-frame, hero, pricing, marquee]
---

# Logos and quotes

## Example structure

```text
ruby-logo-strip
```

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
import { RubyLogoStrip, RubyQuotes, RubyLogo, RubyQuote } from '@reazndev/ruby-ui/blocks';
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
<!-- api:end -->

- `RubyLogo` always shows the company name (`label`). Pass an SVG path string (`path`) for a custom
  mark or `icon` for a library icon. The path uses a 24 × 24 viewBox and fills with the text colour.
  If you set both, the path wins. Screen readers announce the name once.
- `RubyQuote`: `text`, `name`, `role`, optional `avatar` (image URL, shown beside the name).
- `speed`: pixels per second at the default speed, scaled by the global speed (see
  [marquee](marquee.md)). Logo default 32, quotes default 24.
- Both take the block heading (`heading`, `eyebrow`, `lede`, `layout`, `align`).

## Options

- `ruby-logo-strip` with only an `eyebrow` ("Trusted by") and `layout="aside"` reads well beside the
  strip.
- `ruby-quotes` splits `quotes` into two rows of about equal length; the second row runs in reverse.
- Add `equalHeight` to match every card in both rows to the tallest quote and align author details
  at the bottom. By default, each card sizes to its own content.

## Patterns

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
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

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyLogoStrip, type RubyLogo } from '@reazndev/ruby-ui/blocks';

const LOGOS: readonly RubyLogo[] = [
  {
    label: 'Parcel Club',
    path: 'M2 6.5 12 1l10 5.5L12 12zM2 8.6l9 5V23l-9-5zM13 13.6l9-5v5.8l-9 5z',
  },
  {
    label: 'Rubylabs',
    path: 'M12 5.66C13.42 5.66 14.56 6.81 14.56 8.22C14.56 9.31 13.89 10.23 12.94 10.61V23L22.98 8.58L17.58 1H6.44L1.02 8.6L11.08 23V10.62C10.12 10.25 9.44 9.31 9.44 8.22C9.44 6.81 10.58 5.66 12 5.66Z',
  },
  {
    label: 'Riso 13',
    path: 'M2 12A10 10 0 0 1 12 2zM2 14.6 14.6 2a10 10 0 0 1 4 2L4 18.6a10 10 0 0 1-2-4zM5.4 20 20 5.4a10 10 0 0 1 2 4L9.4 22a10 10 0 0 1-4-2zM12 22l10-10a10 10 0 0 1-10 10z',
  },
  {
    label: 'Socket 9',
    path: 'M12 1a9 9 0 0 0-1.4 17.9L8 23h7l5-8A9 9 0 0 0 12 1Zm0 5.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7',
  },
  {
    label: 'Radio Miso',
    path: 'M1 11a2 2 0 0 1 4 0v3a2 2 0 0 1-4 0zM7 5a2 2 0 0 1 4 0v14a2 2 0 0 1-4 0zM13 8a2 2 0 0 1 4 0v8a2 2 0 0 1-4 0zM19 6a2 2 0 0 1 4 0v7a2 2 0 0 1-4 0z',
  },
  {
    label: 'ruu.by',
    path: 'M6.92 1.01L17.1 1.01C16.95 1.26 16.77 1.48 16.63 1.71L18.57 1.72C19.01 2.66 19.5 3.58 19.96 4.51C19.99 4.52 20.77 4.12 20.87 4.09L22.98 8.32L22.98 8.35L19.87 12.5C19.88 12.51 19.83 12.5 19.84 12.5L19.05 12.08C18.14 13.26 17.25 14.47 16.35 15.66L16.86 16.51L12.02 22.97L12 22.97L7.16 16.51L7.66 15.68L4.96 12.09L4.95 12.09L4.16 12.51L1.03 8.34L1.03 8.33L3.15 4.09C3.16 4.1 3.15 4.08 3.16 4.09L4.01 4.5L5.4 1.71L7.4 1.71C7.4 1.71 7.4 1.7 7.4 1.7C7.4 1.7 6.99 1.12 6.95 1.07C6.95 1.06 6.93 1.04 6.92 1.01ZM5.63 2.08L4.35 4.65L4.35 4.66L12 8.33C12 8.34 12 8.32 12 8.33L7.66 2.08L5.63 2.08ZM16.37 2.08L12.02 8.32C14.56 7.12 17.11 5.88 19.65 4.67L18.36 2.08L16.37 2.08ZM12 8.35C9.76 9.53 7.51 10.73 5.29 11.92L7.86 15.34L12 8.35L12 8.35ZM12.01 8.35L16.15 15.32C17 14.19 17.87 13.04 18.71 11.9C16.48 10.72 14.25 9.52 12.01 8.35Z',
  },
  { label: 'Gleis 7', path: 'M2 3h21L12 21H6l8.3-13H2zm0 7h8.6l-3.2 5H2z' },
  {
    label: 'Puddle',
    path: 'M1 14C1 8 9 2 16 2c4 0 7 3 7 8 0 6-7 12-14 12-5 0-8-3-8-8Zm6 0c0 4 10 0 10-4 0-4-10 0-10 4Z',
  },
  {
    label: 'Wet Paint',
    path: 'M2 4h20v8a2.5 2.5 0 0 1-5 0v-1a1 1 0 0 0-2 0v8a3 3 0 0 1-6 0v-5a1 1 0 0 0-2 0v1a2.5 2.5 0 0 1-5 0z',
  },
];

@Component({
  selector: 'app-example',
  imports: [RubyLogoStrip],
  templateUrl: './example.html',
})
export class Example {
  protected readonly logos = LOGOS;
}
```

```html
<ruby-logo-strip
  class="wide"
  eyebrow="Trusted by teams at"
  [logos]="logos"
/>
```
