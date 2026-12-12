---
name: FAQ
group: Page blocks
classes: [RubyFaq]
selectors: [ruby-faq]
showcase: /blk-faq
summary: A centred accordion of questions and answers with one open at a time; reach for it on a landing or support page where visitors need short answers
layer: 0 (items on the ground; open item splits off its neighbours)
related: [block-frame, accordion, pricing, call-to-action]
---

# FAQ

A centred question list on the accordion's split stack: closed questions sit fused into one card,
and the open one splits away from its neighbours. Takes the shared block heading.

## Use it when / not when

- Short answers to the questions visitors ask first, on a landing or pricing page.
- Not for long documentation or articles: link to a page instead.
- Not for an in-app help panel with many sections: use [accordion](accordion.md) or
  [collapsible](collapsible.md) inside the app layout.
- Not for a search-driven help centre: use [search-field](search-field.md) with a results list.

## Quick start

```ts
import { RubyFaq, RubyFaqItem } from '@reazndev/ruby-ui';
// imports: [RubyFaq]

faq: RubyFaqItem[] = [
  { question: 'Can I cancel any time?', answer: 'Yes. Cancel in settings and keep access until the period ends.' },
  { question: 'Is there a free plan?', answer: 'The starter plan is free for five projects.' },
];
open = signal<number | null>(0);
```

```html
<ruby-faq heading="Questions" [items]="faq" [(value)]="open" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-faq` | `items: readonly RubyFaqItem[] = required`<br>`[(value)]: number \| null = null` |
<!-- api:end -->

`RubyFaqItem`: `question` (the title) and `answer` (the text shown when open).

## Options

- `[(value)]`: the open question's index, or `null` when all are closed (the default). Set it to
  `0` to start with the first question open.
- Block heading inputs (`heading`, `eyebrow`, `lede`, `layout`, `align`) and the `rubyBlockHead`
  slot for a link or button beside the heading.
- The list is at most 640px wide (`--faq-width`) and lines up with the heading's alignment.

## Patterns

```html
<!-- Heading with an action, first answer open -->
<ruby-faq heading="Questions" lede="Short answers to what people ask first." [items]="faq" [(value)]="open">
  <a rubyBlockHead rubyButton variant="secondary" href="/contact">Ask us</a>
</ruby-faq>

<!-- Open a question from outside, for example from a link in the hero -->
<a href="#pricing-faq" (click)="open.set(2)">Pricing questions</a>
```

## Design advice

- Keep questions to one line and answers to one or two short sentences.
- Use the real questions people ask. Repeating marketing claims as questions reads as filler.
- Keep the list to about six to eight items; a longer list needs a search or a separate page.
- Open the first item only when the first question is the one most visitors need.

## Accessibility and motion

- Each question is an accordion header with its answer as the panel, from the accordion's
  ng-primitives behaviour: keyboard and `aria-expanded` need nothing from you.
- One item is open at a time; opening another closes the current one.
- Motion: items split and fuse on the stack, and the open answer's height animates. All scale with
  the global speed; at Instant it changes at once.

## Gotchas

- `items` is required; the answer is plain text. Line breaks and links in `answer` are not rendered
  as markup.
- `value` is an index, not an id. If you reorder `items`, the open answer changes with it.
