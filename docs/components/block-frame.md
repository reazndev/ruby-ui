---
name: Block frame
group: Page blocks
classes: [RuBlock]
selectors: [ru-block]
showcase: /blk-landing
summary: The section frame for landing pages: an optional eyebrow, heading and lede above any content, in a stacked or aside layout; reach for it first when building a page section
layer: none
related: [hero, feature-card, pricing, faq, call-to-action, footer]
---

# Block frame

A page section with an optional eyebrow, display heading and lede, then its content. Every other
page block (pricing, FAQ, project grid, quotes, CTA band) is built on it.

## Use it when / not when

- A section of a marketing or landing page that needs a heading above its content.
- Not for a card or panel in an app: use [card-and-notch-card](card-and-notch-card.md).
- Not for the top of a page: [hero](hero.md) has its own art stage.
- Not for a heading inside a dialog or form: use [section](section.md) or the form's own heading.

## Quick start

```ts
import { RuBlock } from '@reazndev/ruby-ui';
// imports: [RuBlock]
```

```html
<ru-block id="features" eyebrow="Features" heading="Small parts you feel everywhere">
  <ru-bento rowHeight="210px">…</ru-bento>
</ru-block>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-block` | `options: RuBlockOptions = –` |
<!-- api:end -->

The heading inputs (`heading`, `eyebrow`, `lede`, `layout`, `align`) come from `RuBlockOptions`,
which the block hosts. Set them directly on `<ru-block>`. Blocks such as `ru-cta-band` host the
same options and pass them to their inner `ru-block`.

## Options

| Input | Values | Effect |
| --- | --- | --- |
| `layout` `stacked` (default) | Heading above the content | Full-width sections, centred by default |
| `layout` `aside` | Heading in a left column | Heading takes the left column on containers 760px and wider; stacks above on narrower ones |
| `align` `center` (default) | Centred heading and controls | Marketing sections |
| `align` `start` | Start-aligned heading and content | Left-aligned layouts; an aside heading always starts |
| `eyebrow`, `lede` | Short text | Small label above the heading; one line under it |

## Patterns

```html
<!-- Aside layout: heading left, content right, with a button under the heading -->
<ru-block layout="aside" eyebrow="Work" heading="Selected projects" lede="Recent launches.">
  <a ruBlockHead ruButton variant="ghost" href="/work">All projects</a>
  <ru-project-grid [projects]="projects" look="covers" />
</ru-block>

```

`[ruBlockHead]` projects extra content into the heading area (a button under an aside heading).

## Design advice

- One heading per section. Use the eyebrow for a category ("Features", "Work"), not a second
  heading.
- Keep the lede to one line; longer copy belongs in the content.
- Use `aside` for dense content that reads as a list, and `stacked` for wide visuals.
- Alternate section content, not the frame: the same frame on every section keeps the page calm.
- Keep the page's sections on the same `align` so their headings line up.

## Accessibility and motion

- The eyebrow is a paragraph, the heading is an `h2`.
- The heading parts enter in sequence (stagger) and the content rises in the first time the block
  scrolls into view. Both scale with the global speed; at Instant everything shows at once.

## Gotchas

- The heading is an `h2`. The page's `h1` belongs in the [hero](hero.md) or the page header.
- `aside` is decided by the block's own container width (760px), not the window. A block in a
  narrow column stays stacked even on a wide screen.
- `[ruBlockHead]` is the only projection slot for the heading area; other content goes into the
  default slot.
