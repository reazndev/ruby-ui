---
name: Virtual list
group: Disclosure and lists
classes: [RubyVirtualList, RubyVirtualItem]
selectors: [ruby-virtual-list, ng-template[rubyVirtualItem]]
showcase: /virtual-list
summary: A scrolling list that renders only the rows in view, for thousands of uniform rows such as logs or search results
layer: −1 (well look), none (lines look)
related: [list, listbox, table, sortable-list]
---

# Virtual list

## Example structure

```text
ng-container
ng-container
ruby-virtual-list
  ng-container
span
span
span
span rubyScrollFade
```

A fixed-height list on the CDK virtual scroll viewport: it draws only the rows in view, and its
well fades at the top and bottom edges while it scrolls.

## Use it when / not when

- Use it for a long list of rows with one height: logs, events, search results, a long command
  menu.
- A short list (a few dozen rows) that needs no scroll engine: [list](list.md).
- Rows the user picks from: [listbox](listbox.md). It does not virtualize, so keep
  the picked set small.
- Columns, sorting and paging: [table](table.md).
- Rows the user reorders: [sortable-list](sortable-list.md), which also does not virtualize.

## Quick start

```ts
import { RubyVirtualListImports } from '@reazndev/ruby-ui/data';
// imports: [RubyVirtualListImports]
```

```html
<ruby-virtual-list [items]="logs" [itemSize]="34">
  <ng-template rubyVirtualItem let-log>
    <span class="at">{{ log.at }}</span>
    <span class="msg">{{ log.message }}</span>
  </ng-template>
</ruby-virtual-list>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-virtual-list` (RubyVirtualList) | `items: readonly T[] = required`<br>`itemSize: number = 36`<br>`look: 'well' \| 'lines' = 'well'`<br>`trackBy: (index: number, item: T) => unknown = (i) => i`<br>from primitive: loading, rubySkeletonDelay, rubySkeletonMinDuration, rubySkeletonFrom |
| `ng-template[rubyVirtualItem]` (RubyVirtualItem) | – |
<!-- api:end -->

## Options

Supply a `rubyVirtualItem` template whenever the list has items. Its root element stretches across the row, including when you use a CSS grid. Inside a flex layout, let the list shrink with `min-width: 0`.

| Look | Looks like | Use it for |
|---|---|---|
| `well` (default) | Rows inside one recessed well; the top and bottom fade as the list scrolls | A list that is the main content of a panel or card |
| `lines` | Rows on the surrounding ground, with a hairline under each | Dense logs and tables without a panel |

- `itemSize` is the row height in px. The rows take it as their height, so it must match what the
  row template draws (the showcase uses 28, 34 and 44).
- The list's height comes from `--vlist-h` (default 320px). Set it on the element:
  `style="--vlist-h: 480px"`, or in CSS on a wrapper.

## Patterns

Additional imports for these examples

```ts
import { RubyEmptyState } from '@reazndev/ruby-ui/feedback';
// imports: [RubyEmptyState]
```

```html
<!-- Loading: bones over sample rows until the first items arrive -->
<!-- Bind loading directly when using the Virtual List import from @reazndev/ruby-ui/data. -->
<ruby-virtual-list [items]="rows()" [loading]="loading()" [itemSize]="36">
  <ng-template rubyVirtualItem let-row>{{ row.name }}</ng-template>
</ruby-virtual-list>

<!-- Stable rows with trackBy on an id, so updates do not redraw every row -->
<ruby-virtual-list [items]="events" [trackBy]="byId" [itemSize]="44">
  <ng-template rubyVirtualItem let-e let-i="index">{{ i + 1 }}. {{ e.title }}</ng-template>
</ruby-virtual-list>

<!-- Own empty state -->
<ruby-virtual-list [items]="results" [itemSize]="36">
  <ruby-empty-state text="No matches" />
  <ng-template rubyVirtualItem let-r>{{ r.title }}</ng-template>
</ruby-virtual-list>
```

`byId` is `(_: number, item: Event) => item.id`, defined on the component.

## Design advice

- Keep every row the same height. A row taller than `itemSize` is clipped; a shorter one leaves a gap.
- Use `well` in a card or panel, and `lines` for dense data that sits on the page.
- Keep rows to one line. Truncate the long part with an ellipsis instead of wrapping.
- Give the list a clear empty state with `ruby-empty-state` when a filter can return nothing.
- Put the column labels above the list, not inside it; the rows scroll and the labels must not.

## Accessibility and motion

- The list adds no role or label of its own. Give the host a role and name when it is a list of
  items (`role="list"` and `aria-label`) and set roles on the rows you render.
- Rows are plain content, so they are not focusable by default. Any button or link you put in a
  row joins the tab order and needs its own name.
- Motion: the hover fill follows the pointer over rows, at the hover speed. The well's edges fade
  while it scrolls.
- Loading draws skeleton bones over sample rows, with the global delay and minimum duration.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-virtual-list-row-radius` | Row corner radius in the well look | 8px |
| `--ruby-virtual-list-padding` | Left and right padding of each row | 12px |
| `--ruby-virtual-list-font-size` | Row text size | 13px |

Row height is the `itemSize` input, because the scroller measures with it. Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `items` is required. The list shows its empty state only when there are no items and it is not
  loading.
- `trackBy` defaults to the index. With a list that changes order or gets new rows at the top, pass
  `trackBy` on a stable id, or rows are reused for the wrong data.
- `itemSize` sets the row height through `--row-h`; changing the template's height without changing
  `itemSize` breaks the scroll math.
- The template is a single `ng-template[rubyVirtualItem]`. Only the first one is used.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyVirtualListImports, type RubyVirtualListLook } from '@reazndev/ruby-ui/data';
import { RubyScrollFade } from '@reazndev/ruby-ui/layout';
import { NgTemplateOutlet } from '@angular/common';

const LEVELS = ['info', 'warn', 'debug', 'info', 'info'] as const;

const EVENTS = [
  'GET /api/usage',
  'cache miss',
  'shape redraw',
  'POST /api/sessions',
  'websocket ping',
  'render 16ms',
];

interface LogRow {
  id: number;
  at: string;
  level: (typeof LEVELS)[number];
  message: string;
}

const LOGS: LogRow[] = Array.from({ length: 10000 }, (_, i) => ({
  id: i + 1,
  at: new Date(Date.UTC(2026, 10, 19, 21, 0, 0) + i * 1370).toISOString().slice(11, 19),
  level: LEVELS[(i * 7) % LEVELS.length],
  message: `${EVENTS[(i * 5) % EVENTS.length]} #${(i * 2654435761) % 9973}`,
}));

@Component({
  selector: 'app-example',
  imports: [RubyVirtualListImports, RubyScrollFade, NgTemplateOutlet],
  templateUrl: './example.html',
})
export class Example {
  protected readonly logs = LOGS;
  protected readonly look = signal<RubyVirtualListLook>('well');
}
```

```html
<ng-container *ngTemplateOutlet="list; context: { look: 'well' }" />

  <ng-container *ngTemplateOutlet="list; context: { look: 'lines' }" />

<ng-template
  #list
  let-look="look"
>
  <ruby-virtual-list
    class="demo"
    [look]="look"
    [items]="logs"
    [itemSize]="34"
  >
    <ng-template
      rubyVirtualItem
      let-log
      ><ng-container *ngTemplateOutlet="row; context: { $implicit: log }"
    /></ng-template>
  </ruby-virtual-list>
</ng-template>

<ng-template
  #row
  let-log
>
  <span class="no">{{ log.id }}</span>
  <span class="at">{{ log.at }}</span>
  <span
    class="lvl"
    [attr.data-level]="log.level"
    >{{ log.level }}</span
  >
  <span
    class="msg"
    rubyScrollFade
    >{{ log.message }}</span
  >
</ng-template>
```
