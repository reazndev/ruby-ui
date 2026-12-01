---
name: Typography
group: Data display
classes: [RuProse, RuBlockquote, RuMark]
selectors: [ru-prose, "[ruProse]", ru-blockquote, "mark[ruMark]"]
showcase: /disp-prose
summary: Styles for long-form HTML (docs, changelogs, rendered markdown), a notched pull-quote card and a sweeping highlight
layer: 0 text, +1 quote card
related: [code-block, kbd, section, page-header]
---

# Typography

Prose styles for HTML you don't style by hand, plus two shaped pieces: `ru-blockquote`, a pull
quote whose card is notched around a round ruby badge, and `mark[ruMark]`, a highlight that sweeps
across its text the first time it scrolls into view.

## Use it when / not when

- Rendered markdown, docs pages, changelogs, help articles, legal text.
- UI copy in components: their own styles. Code: [code block](code-block.md).

## Quick start

```ts
import { RuProse, RuBlockquote, RuMark } from '@reazndev/ruby-ui';
// imports: [RuProse, RuBlockquote, RuMark]
```

```html
<article ruProse [innerHTML]="html"></article>

<ru-blockquote cite="Ada Lovelace" source="Notes, 1843">The engine weaves algebraical patterns…</ru-blockquote>

<p>Ship the <mark ruMark>smallest change that works</mark>.</p>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-prose, [ruProse]` (RuProse) | `size: 'sm' \| 'md' \| 'lg' = 'md'` |
| `ru-blockquote` (RuBlockquote) | `cite: string = –`<br>`source: string = –`<br>`href: string = –` |
| `mark[ruMark]` (RuMark) | `tone: 'accent' \| 'warning' \| 'info' \| 'success' = 'accent'`<br>`sweep: boolean = true` |
<!-- api:end -->

## Options

| Piece | Input | Use it for |
| --- | --- | --- |
| `ruProse` | `size`: `sm`, `md` (default), `lg` | 13.5 / 15 / 17px body; headings scale with it |
| `ru-blockquote` | `cite`, `source`, `href` | Who said it, where, and a link kept on `<blockquote cite>` |
| `mark[ruMark]` | `tone`: `accent` (default), `info`, `success`, `warning`; `sweep` (true) | A highlight; `[sweep]="false"` shows it at once |

What `ruProse` styles: `h1`–`h4`, `p`, `strong`, `small`, links, `ul` / `ol` with quiet markers,
inline `code` (a sunken −1 chip), `kbd` (a raised key), `pre` (a −2 well), `blockquote` (a quiet
pull quote with a ruby opening mark), `hr` (a short groove), tables, figures with captions, `dl`
and plain `mark`. Components placed inside keep their own look.

## Design advice

- Keep prose at 68 characters a line (the default `max-width`).
- One `ru-blockquote` per page section at most; it is a highlight, not a container.
- Highlights work best on a few words that carry the point.

## Accessibility and motion

- Plain semantic HTML; colours pass 4.5:1 in both themes (`--fg`, `--fg-2`, `--accent-fg`).
- Motion: a highlight sweeps once in reading direction when it enters the viewport; at Instant it
  is simply there.

## Gotchas

- Plain HTML gets CSS corners (it cannot hold the shape engine); for a shaped quote use `ru-blockquote`.
- Headings get `scroll-margin-top`, so anchors land below a sticky top bar.
