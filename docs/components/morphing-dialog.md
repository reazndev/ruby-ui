---
name: Morphing dialog
group: Showpieces
classes: [RubyMorphDialog]
selectors: [ruby-morph-dialog]
showcase: /morphing-dialog
summary: A cover card that expands into a modal dialog with its image and title travelling along; for project or media detail views, not for forms or confirmations
layer: −1 card, +1 dialog
related: [morphing-popover, dialog-and-alert-dialog, lightbox]
---

# Morphing dialog

> **Experimental.** This API can change in a minor release. See the [release policy](../changelog.md#release-policy).

A card with a cover, title and meta that expands into a modal dialog: the cover, title and meta
travel to their places in the dialog while the page blurs behind it.

## Use it when / not when

- A gallery, project or album card where the detail view should feel continuous with the card.
- Not for a confirmation or form: use [dialog-and-alert-dialog](dialog-and-alert-dialog.md).
- Not for a bare image zoom with no text: [lightbox](lightbox.md).
- Not for a small anchored card: [morphing-popover](morphing-popover.md).

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
import { rubyArrowUpRight } from '@reazndev/ruby-ui/icons';
import { RubyMorphDialog } from '@reazndev/ruby-ui/morph-dialog';
// imports: [RubyMorphDialog, RubyButtonImports]
protected readonly rubyArrowUpRight = rubyArrowUpRight;
```

```html
<ruby-morph-dialog src="/covers/summit.jpg" title="Summit" meta="Photo series · 2026">
  <p>A dithered landscape drawn one dot at a time.</p>
  <button rubyButton variant="primary" [iconEnd]="rubyArrowUpRight">Open project</button>
</ruby-morph-dialog>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-morph-dialog` | `variant: 'stack' \| 'split' = 'stack'`<br>`src: string = required`<br>`title: string = required`<br>`meta: string = ''`<br>`[(open)]: boolean = false`<br>`coverTemplate: TemplateRef<unknown> = –`<br>`titleTemplate: TemplateRef<unknown> = –`<br>`metaTemplate: TemplateRef<unknown> = –`<br>`templateContext: object \| null = null` |
<!-- api:end -->

## Options

| `variant` | Card | Dialog | Use it for |
| --- | --- | --- | --- |
| `stack` (default) | Tall card: cover on top, title and meta below | Tall dialog with the same stack | Portrait covers, project cards |
| `split` | Compact row: thumbnail beside title and meta | Wide dialog with the cover filling its left half | Albums, list rows, wide content |

- Below 640px wide both variants open into a full-height sheet that you can drag down to close.
- `src` is the cover image; `title` and `meta` are shown on the card and in the dialog.
- `[(open)]` is two-way, so the parent can open or close it.
- The body is the projected content. Put text and actions there.
- `coverTemplate`, `titleTemplate` and `metaTemplate` take an `ng-template` that replaces the
  cover image, title text or meta text. Each is stamped on the card and again in the dialog and
  travels like the default. `templateContext` is the context they are stamped with. A custom cover
  fills the cover box and is decorative; the title and meta sit inside the card button and the
  dialog heading, so they take text and inline elements only. With `metaTemplate` the meta shows
  even when `meta` is empty. `src` and `title` stay required: `title` is the fallback text.

## Patterns

```html
<!-- Project grid of morphing cards -->
@for (p of projects; track p.slug) {
  <ruby-morph-dialog [src]="p.cover" [title]="p.name" [meta]="p.year">
    <p>{{ p.summary }}</p>
    <a rubyButton variant="primary" [href]="p.url" [iconEnd]="rubyArrowUpRight">Open project</a>
  </ruby-morph-dialog>
}

<!-- Split row for a list of albums -->
<ruby-morph-dialog variant="split" [src]="album.cover" [title]="album.name" [meta]="album.meta">
  <button rubyButton variant="primary" [iconEnd]="rubyArrowUpRight">Listen</button>
</ruby-morph-dialog>
```

## Design advice

- Keep the projected body short: one paragraph and one primary action. The dialog is a detail view,
  not a second page.
- Use one primary action in the body; the close button is already there.
- Pick `stack` for portrait covers and `split` for square thumbnails or rows. Do not mix them in
  one grid.
- Keep `title` short; it is set large in the dialog and is the first thing read on the card.

## Accessibility and motion

- The card is a button with `aria-haspopup="dialog"` and `aria-expanded`. The dialog is
  `role="dialog"`, `aria-modal`, labelled by its title.
- Focus is trapped (CDK) while it is open and returns to the card on close. Escape, the backdrop
  and the close button all close it. As a sheet (below 640px) it also closes when dragged down by
  its cover past 30% of its height or flicked down; a shorter drag eases back.
- Page scroll is locked while it is open.
- `src` images are decorative (`alt=""`), so the title carries the meaning. If the cover adds
  information, put it in the body text.
- Pressing scales the cover and text with the card.
- The card surface, cover, title and meta travel to their places in the dialog (the body
  and close button fade in once there is room), the page scrim fades in, and the dialog returns
  to the card faster along the same path. Everything scales with the [global speed](../terms.md#speed-and-instant); at Instant it opens at once.

## Gotchas

- `src`, `title` are required; `meta` is optional and is omitted from the card when empty.
- The cover is cropped with `object-fit: cover` on both the card and the dialog, so any aspect ratio works.
- The dialog is measured at its resting size on each open. Content that changes height while
  open is not re-measured until the next open.
- Below 640px it is a sheet, so the body must work at full width with no fixed widths.
