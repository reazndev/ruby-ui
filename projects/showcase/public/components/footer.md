---
name: Footer
group: Page blocks
classes: [RubySiteFooter]
selectors: [ruby-site-footer]
showcase: /footer
summary: The closing site footer with a brand, link columns, a note and the theme and motion controls; reach for it at the bottom of a marketing site
layer: 0 (on the ground)
related: [block-frame, call-to-action, logos-and-quotes]
---

# Footer

## Example structure

```text
ruby-site-footer
  span rubyFooterBrand
    i
```

The site footer: a brand on one side, link columns beside it, and a bottom line with a note and
the appearance controls (theme and motion speed), which apply to the whole site and are remembered.

## Use it when / not when

- The bottom of a marketing or docs site.
- Not for an app's sidebar or navigation: use [sidebar](sidebar.md) or
  [navigation-menu](navigation-menu.md).
- Not for a single line of legal text inside a page: a plain paragraph is enough.

## Quick start

```ts
import { RubySiteFooter, RubyFooterColumn } from '@reazndev/ruby-ui/blocks';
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
| `ruby-site-footer` | `columns: readonly RubyFooterColumn[] = []`<br>`note: string = ''`<br>`appearance: boolean = true`<br>`layout: 'stacked' \| 'aside' = 'aside'` |
<!-- api:end -->

`RubyFooterColumn`: `heading` and `links`. `RubyFooterLink`: `label` and `href`.

## Options

- `layout` `aside` (default): the brand sits beside the columns; on narrow containers it stacks
  above them.
- `layout` `stacked`: the brand sits above the columns at every width.
- `note`: the bottom line text, such as a copyright.
- The brand goes in the `[rubyFooterBrand]` slot.
- The theme and motion controls load when the footer enters the viewport. Use
  `[appearance]="false"` to omit them and skip that download.

## Patterns

```html
<!-- Brand with a mark, stacked layout (the mark is styled by the page) -->
<ruby-site-footer layout="stacked" [columns]="columns" note="© 2026 Ruby Labs">
  <span rubyFooterBrand class="brand"><i></i>Ruby</span>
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
- The appearance controls change the theme and motion speed for the whole site and remember the
  choice. Motion speed set to Instant turns off motion everywhere, including the other blocks.
- No motion of its own beyond the appearance controls.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-footer-gap` | Space between link columns | `28px 24px` |
| `--ruby-footer-font-size` | Link size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Without `rubyFooterBrand` the brand area is empty; the footer still renders the columns.
- `columns` defaults to an empty list, so a footer with no links shows only the note and controls.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubySiteFooter, type RubyFooterColumn } from '@reazndev/ruby-ui/blocks';

const FOOTER: readonly RubyFooterColumn[] = [
  {
    heading: 'Product',
    links: [
      { label: 'Components', href: '#' },
      { label: 'Blocks', href: '#' },
      { label: 'Changelog', href: '#' },
    ],
  },
  {
    heading: 'Resources',
    links: [
      { label: 'Docs', href: '#' },
      { label: 'Figma kit', href: '#' },
      { label: 'GitHub', href: '#' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About', href: '#' },
      { label: 'Contact', href: '#' },
    ],
  },
];

@Component({
  selector: 'app-example',
  imports: [RubySiteFooter],
  templateUrl: './example.html',
})
export class Example {
  protected readonly columns = FOOTER;
}
```

```html
<ruby-site-footer
  class="wide"
  [columns]="columns"
  note="© 2026 Ruby Labs"
>
  <span
    rubyFooterBrand
    class="brand"
    ><i></i>Ruby</span
  >
</ruby-site-footer>
```
