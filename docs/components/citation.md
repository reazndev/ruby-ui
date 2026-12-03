---
name: Citation
group: AI
classes: [RuCitation]
selectors: [ru-citation]
showcase: /ai-citation
summary: An inline source marker for an AI answer that shows the source in a hover card; also a source chip
layer: +1 marker, card +2
related: [message, hover-card, link, chip]
---

# Citation

A small raised marker in the text of an answer. Resting on it (or focusing it) shows a card with
the site, the title, the passage the statement relies on and the address. With `href` the marker
is a link that opens the source in a new tab.

## Use it when / not when

- Grounded AI answers, research notes, anything that cites sources inline.
- A list of sources under an answer: `look="chip"`.
- A plain link in text: [link](link.md).

## Quick start

```ts
import { RuCitation, RuCitationSource } from '@reazndev/ruby-ui';
// imports: [RuCitation]
```

```html
Ruby is red corundum<ru-citation [index]="1" [source]="sources[0]" />.

@for (s of sources; track s.href; let i = $index) {
  <ru-citation look="chip" [index]="i + 1" [source]="s" />
}
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-citation` | `source: RuCitationSource = required`<br>`index: number = 1`<br>`look: 'number' \| 'chip' = 'number'` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
| --- | --- | --- |
| `source` | `RuCitationSource`: `title`, `href`, `site`, `snippet`, `icon` | The source. `site` defaults to the link's host; without `icon` the card shows the site's first letter |
| `index` | number (1) | The number on the marker |
| `look` | `number` (default), `chip` | A footnote-sized number in text, or a pill with the site's name |

## Design advice

- Put the marker right after the claim it supports, before the punctuation.
- Give a `snippet`: the passage is what makes a citation checkable.
- Number sources in order of first use, and reuse a number for the same source.

## Accessibility and motion

- The marker is a link (or a button without `href`) named "Source 1: title, site". The card opens on
  pointer rest and on keyboard focus (ng-primitives preview card).
- Motion: hover sinks the marker and turns it ruby; the card grows from it.

## Gotchas

- Without `href` the marker is a button that only shows the card.
- `icon` is loaded as an image; use your own proxy for site logos rather than calling a third party
  from the browser.
