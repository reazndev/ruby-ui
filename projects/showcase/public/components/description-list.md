---
name: Description list
group: Disclosure and lists
classes: [RubyDescriptionList]
selectors: [ruby-description-list]
showcase: /description-list
summary: Label and value pairs for details, settings and summaries, drawn as a well of rows or a grid of tiles
layer: −1 (well surface), none (surface none)
related: [accordion, table, card-and-notch-card, settings]
---

# Description list

## Example structure

```text
ruby-description-list
  div
    dt
    dd
```

A semantic `<dl>` of label and value pairs, drawn on a recessed well as rows with hairlines or as
a responsive grid of tiles.

## Use it when / not when

- Use it for facts about one thing: an order, an account, a profile, a plan, a summary of a form.
- Several items compared across the same columns: [table](table.md).
- For one short pair in a header, use inline text.
- Editable settings with inputs and labels: [settings](settings.md) or [field](field.md).
- Sections that expand to hold more facts: [accordion](accordion.md).

## Quick start

```ts
import { RubyDescriptionList } from '@reazndev/ruby-ui/display';
// imports: [RubyDescriptionList]
```

```html
<ruby-description-list>
  <div><dt>Plan</dt><dd>Pro, yearly</dd></div>
  <div><dt>Seats</dt><dd>18 of 25</dd></div>
  <div><dt>Renews</dt><dd>Dec 1, 2026</dd></div>
</ruby-description-list>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-description-list` | `layout: 'rows' \| 'tiles' = 'rows'`<br>`surface: 'well' \| 'none' = 'well'` |
<!-- api:end -->

## Options

| Option | Looks like | Use it for |
|---|---|---|
| `layout="rows"` (default) | Label left, value right, hairlines between rows | Settings, details, anything read top to bottom |
| `layout="tiles"` | Label above a larger value, in responsive columns | Summaries and dashboards of a few key numbers |
| `surface="well"` (default) | The list sits in its own recessed well | A details list on the page ground |
| `surface="none"` | No surface | A list inside a card, section or panel that already has one |

- In `rows`, a container narrower than 300px stacks each label above its value, left aligned.
- In `tiles`, the values are 18px semibold; columns fill the width at 140px minimum.

## Patterns

```ts
import { RubyCardImports } from '@reazndev/ruby-ui/layout';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
// imports: [RubyCardImports, RubyAutoSkeleton]
```

```html
<!-- Details inside a card: no second surface -->
<ruby-card>
  <ruby-description-list surface="none">
    @for (p of pairs; track p.label) {
      <div><dt>{{ p.label }}</dt><dd>{{ p.value }}</dd></div>
    }
  </ruby-description-list>
</ruby-card>

<!-- Summary tiles -->
<ruby-description-list layout="tiles" surface="none">
  <div><dt>Revenue</dt><dd>$12.4k</dd></div>
  <div><dt>Orders</dt><dd>248</dd></div>
</ruby-description-list>

<!-- Loading: bones in the same layout, until the data arrives -->
<ruby-description-list [rubySkeleton]="loading()">
  @for (p of pairs(); track p.label) {
    <div><dt>{{ p.label }}</dt><dd>{{ p.value }}</dd></div>
  }
</ruby-description-list>
```

## Design advice

- Keep labels short nouns in sentence case ("Renews", "Seats"); let the value carry the detail.
- Put the most important pair first. Lists are read top to bottom.
- Use `tiles` for a few key values; for many values side by side, use a table.
- Inside a card or panel, always `surface="none"`; a well inside a card is a second surface for no
  reason.
- In `rows`, long values (URLs, names) wrap anywhere; don't truncate the only copy of a value.

## Accessibility and motion

- The inner element is a `<dl>` with `dt` and `dd` pairs wrapped in `div`s, which is valid HTML.
  Screen readers announce each label with its value. Nothing to add.
- Keep the labels as `dt` and the values as `dd`; don't swap them for styled spans.
- The list has no motion of its own. Its loading state draws skeleton bones in the same layout.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-description-list-padding` | Well padding: left and right in rows, all round in tiles | 16px |
| `--ruby-description-list-radius` | Well corner radius | `--r-card` (20px) |
| `--ruby-description-list-font-size` | Value size, in both layouts | 14px (rows), 18px (tiles) |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Wrap each `dt` and `dd` pair in a `div`. The component projects each child into the inner `<dl>`,
  so a bare `dt` or `dd` directly inside the list is invalid HTML and breaks the layout.
- The well is drawn on the host element, so the list has no room for content other than its pairs.
  Put headings and buttons outside it.
- The container's width decides the layout, not the viewport: the rows and tiles respond to the
  space the list has, so a narrow sidebar gets stacked pairs automatically.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyDescriptionList } from '@reazndev/ruby-ui/display';

interface Pair {
  k: string;
  v: string;
}

const PAIRS: Pair[] = [
  { k: 'Plan', v: 'Pro, yearly' },
  { k: 'Seats', v: '18 of 25' },
  { k: 'Region', v: 'Frankfurt' },
  { k: 'Renews', v: 'Dec 1, 2026' },
];

@Component({
  selector: 'app-example',
  imports: [RubyDescriptionList],
  templateUrl: './example.html',
})
export class Example {
  protected readonly pairs = PAIRS;
}
```

```html
<ruby-description-list class="demo">
  @for (p of pairs; track p.k) {
    <div
      ><dt>{{ p.k }}</dt
      ><dd>{{ p.v }}</dd></div
    >
  }
</ruby-description-list>
```
