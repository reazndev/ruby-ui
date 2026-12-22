---
name: Footer
group: Page blocks
classes: [RubySiteFooter, RubyFooterLinkTemplate]
selectors: [ruby-site-footer, ng-template[rubyFooterLink]]
showcase: /footer
summary: A site footer with a brand, link columns, a note and an optional theme button
layer: 0 (on the ground)
related: [block-frame, call-to-action, logos-and-quotes, theme-toggle]
---

# Footer

The footer shows the brand beside the link columns. A note and a [theme toggle](theme-toggle.md)
sit below them.

## Use it when / not when

- The bottom of a marketing or docs site.
- Not for an app's sidebar or navigation: use [sidebar](sidebar.md) or
  [navigation-menu](navigation-menu.md).
- Not for a single line of legal text inside a page: a plain paragraph is enough.

## Quick start

```ts
import { RubySiteFooter } from '@reazndev/ruby-ui/site-footer';
import { RubyFooterColumn } from '@reazndev/ruby-ui/blocks';
// imports: [RubySiteFooter]

columns: RubyFooterColumn[] = [
  { heading: 'Product', links: [{ label: 'Pricing', href: '/pricing' }, { label: 'Docs', href: '/docs' }] },
  { heading: 'Company', links: [{ label: 'About', href: '/about' }] },
];
```

```html
<ruby-site-footer [columns]="columns" note="© 2026 Ruby Labs">
  <a rubyFooterBrand href="/">Ruby</a>
</ruby-site-footer>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-site-footer` (RubySiteFooter) | `columns: readonly RubyFooterColumn[] = []`<br>`note: string = ''`<br>`appearance: boolean = true`<br>`layout: 'stacked' \| 'aside' = 'aside'` |
| `ng-template[rubyFooterLink]` (RubyFooterLinkTemplate) | – |
<!-- api:end -->

`RubyFooterColumn`: `heading` and `links`. `RubyFooterLink`: `label` and `href`.

## Options

- `layout` `aside` (default): the brand sits beside the columns; on narrow containers it stacks
  above them.
- `layout` `stacked`: the brand sits above the columns at every width.
- `note`: the bottom line text, such as a copyright.
- The brand goes in the `[rubyFooterBrand]` slot.
- Use `[appearance]="false"` to hide the theme button.
- To draw your own link content, add an `ng-template rubyFooterLink`. The footer keeps the anchor
  and its `href`; the template fills it. The context is typed `RubyFooterLinkContext`: the link as
  `let-link`.

## Patterns

```html
<!-- Brand with a mark, stacked layout (the mark is styled by the page) -->
<ruby-site-footer layout="stacked" [columns]="columns" note="© 2026 Ruby Labs">
  <span rubyFooterBrand class="brand"><i></i>Ruby</span>
</ruby-site-footer>

<!-- Custom link content: a badge after one link -->
<ruby-site-footer [columns]="columns" note="© 2026 Ruby Labs">
  <a rubyFooterBrand href="/">Ruby</a>
  <ng-template rubyFooterLink let-link>
    {{ link.label }}
    @if (link.href === '/changelog') {
      <ruby-badge>New</ruby-badge>
    }
  </ng-template>
</ruby-site-footer>
```

## Design advice

- Use two to four columns with three to six links each. Longer lists belong on a sitemap page.
- Keep column headings short nouns ("Product", "Company").
- Put the copyright in `note`, not in a column.
- Use `aside` on wide pages and `stacked` for narrow marketing pages.

## Accessibility and motion

- The links are in a `nav` labelled "Footer". Each column heading is an `h3`.
- Links use the link component; focus rings come from it.
- With a `rubyFooterLink` template, each link takes `label` as its accessible name, whatever the
  template shows.
- The theme button switches the site between light and dark. At [Instant](../terms.md#speed-and-instant), the icon changes
  without animation.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-footer-gap` | Space between link columns | `28px 24px` |
| `--ruby-footer-font-size` | Link size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Without `rubyFooterBrand` the brand area is empty; the footer still renders the columns.
- `columns` defaults to an empty list, so a footer with no links shows only the note and theme button.
