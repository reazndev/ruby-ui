---
name: Table
group: Data display
classes: [RubyTable, RubyCell, RubyCellOf, RubyHeaderCell]
selectors: [ruby-table, ng-template[rubyCell], ng-template[rubyCell][rubyCellOf], ng-template[rubyHeaderCell]]
showcase: /table
summary: A data table with sticky header, sorting, row selection and a loading state, for records people scan or compare
layer: 0 ground (lines, pills); −1 panel with a −2 header well (panel)
related: [description-list, sortable-list, listbox, list, status-dot, empty-state-block]
---

# Table

## Example structure

```text
ng-container
ruby-table
  ng-container
span
  ruby-status-dot
```

A table of records on the CDK table: sticky header, sortable columns, row selection, tabular numbers
and a loading state.

## Use it when / not when

- Use it for records with the same columns that people scan, compare or sort: orders, usage, members.
- One record's label and value pairs: [description-list](description-list.md).
- Rows the user reorders by dragging: [sortable-list](sortable-list.md). Rows that are choices, not data
  to compare: [listbox](listbox.md).
- Rows with an icon or avatar and one line of text, no columns: [list](list.md).
- The table renders every row it gets, with no virtual scrolling. For thousands of rows, use
  [virtual-list](virtual-list.md).

## Quick start

```ts
import { CurrencyPipe } from '@angular/common';
import { signal } from '@angular/core';
import { RubyTableImports, RubyColumn, RubySort } from '@reazndev/ruby-ui/data';
// imports: [RubyTableImports, CurrencyPipe]

interface Usage {
  provider: string;
  tokens: number;
  cost: number;
}

// In the component
protected readonly rows: Usage[] = [{ provider: 'Example', tokens: 420, cost: 1.25 }];
protected readonly picked = signal<readonly Usage[]>([]);

protected readonly columns: RubyColumn<Usage>[] = [
  { key: 'provider', label: 'Provider', sortable: true },
  { key: 'tokens', label: 'Tokens', numeric: true, sortable: true },
  { key: 'cost', label: 'Cost', numeric: true, sortable: true, value: (r) => r.cost },
];
protected readonly sort = signal<RubySort | null>(null);
```

```html
<ruby-table [data]="rows" [columns]="columns" selectable [(selection)]="picked" [(sort)]="sort">
  <ng-template rubyCell="cost" [rubyCellOf]="rows" let-row>{{ row.cost | currency }}</ng-template>
</ruby-table>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-table` (RubyTable) | `data: readonly T[] = required`<br>`columns: ReadonlyArray<RubyColumn<T>> = required`<br>`look: 'lines' \| 'panel' \| 'pills' = 'lines'`<br>`density: 'regular' \| 'compact' = –`<br>`narrow: 'scroll' \| 'stack' = 'scroll'`<br>`selectable: boolean = false`<br>`trackBy: (index: number, row: T) => unknown = (_, row) => row`<br>`rowKey: (row: T) => unknown = (row) => row`<br>`sortMode: 'client' \| 'server' = 'client'`<br>`(rowActivate): T`<br>`[(selection)]: readonly T[] = []`<br>`[(sort)]: RubySort \| null = null`<br>from primitive: loading, rubySkeletonDelay, rubySkeletonMinDuration, rubySkeletonFrom |
| `ng-template[rubyCell]` (RubyCell) | `rubyCell: string = required` |
<!-- api:end -->

## Options

Leave `density` unset to inherit the app default. Set `density` to `regular` or `compact` for one table. A column’s `width` accepts a CSS length such as `12rem`. In stacked rows, sortable columns move their buttons above the list.

Bind `[rubyCellOf]="rows"` to let Angular check `let-row` against the row type. `RubySort` holds `{ key: string, dir: 'asc' | 'desc' }`. The default number, date and text comparison rules use Angular’s `LOCALE_ID`.

| Look | Looks like | Use it for |
|---|---|---|
| `lines` (default) | Rows on the ground, separated by lines; plain header | Most tables, in a page or a card's body |
| `panel` | Recessed panel; the header sits one step deeper that stays while rows scroll | A table that stands alone as a block |
| `pills` | No lines; hover and selection are rounded fills, neighbouring selected rows fuse | Dense data where selection is the main state |

- `density="compact"`: 32px rows and 12px text, against 44px regular. Use it for dense panels.
- `narrow`: below 520px wide, `scroll` (default) scrolls sideways with faded edges; `stack` turns each
  row into label and value blocks. Use `stack` when few columns matter on a phone.
- `selectable`: adds a checkbox column. `selection` holds the selected row objects; the header box
  toggles only rows in the current `data` array. Selections on other pages stay intact.
  Set `rowKey` to a stable ID function when a request returns fresh objects. The header shows a mixed state only when some of
  the current rows are selected. A click anywhere on a row selects it too, except on a link,
  button or field inside the row, or at the end of a text selection.
- `sort`: `{ key, dir }`. A header click cycles ascending, descending, none. Only columns with
  `sortable: true` respond. Client sorting only sees the rows in `data`. If the server returns one page at a time, use `sortMode="server"` to sort across pages.
- `loading`: keeps the column labels and sort buttons visible while the rows load. Bind `[loading]` to the request state when you
  import the table from `@reazndev/ruby-ui/data`; no separate skeleton import is needed. The
  `--table-max-h` CSS variable caps the height and scrolls the body under a sticky header.

## Patterns

Additional imports for the examples below

```ts
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyStatusDot, RubyEmptyState } from '@reazndev/ruby-ui/feedback';
// imports: [DecimalPipe, RouterLink, RubyButtonImports, RubyStatusDot, RubyEmptyState]
```

### Server paging

Import `RubyPagination` from `@reazndev/ruby-ui/navigation` beside `RubyTableImports`.
With `sortMode="server"`, clicking a header emits `sortChange` and keeps the supplied order.
Load a page when either the sort or the page changes. Use a stable `rowKey` such as
`rowId = (row: Order) => row.id`. Returning to a page keeps its rows checked.

```html
<ruby-table [columns]="columns" [data]="orders()" [rowKey]="rowId"
  selectable [(selection)]="picked" sortMode="server"
  [sort]="sort()" (sortChange)="loadPage(1, $event)">
  <ng-template rubyHeaderCell="cost" let-column>{{ column.label }} (USD)</ng-template>
</ruby-table>
<ruby-pagination [page]="page()" [pageCount]="pageCount()" (pageChange)="loadPage($event, sort())" />
```

`(rowActivate)` emits the row when someone clicks outside its controls without selecting text.
Keep a link or button in a cell for keyboard users. With `selectable`, the same row click also
toggles selection.


```html
<!-- Selection with a bulk action: the model holds the row objects -->
<ruby-table [data]="rows" [columns]="cols" selectable [(selection)]="picked" />
<button rubyButton variant="danger" [disabled]="!picked().length">Delete {{ picked().length }}</button>

<!-- Custom cells: a status dot and a formatted number -->
<ruby-table [data]="rows" [columns]="cols">
  <ng-template rubyCell="status" let-row><ruby-status-dot [status]="tone(row)" />{{ row.status }}</ng-template>
  <ng-template rubyCell="cost" let-row>{{ row.cost | number: '1.2-2' }}</ng-template>
</ruby-table>

<!-- Loading: bones until the data lands -->
<ruby-table [data]="rows()" [columns]="cols" [loading]="loading()" />

<!-- Empty: project your own state, else "No rows yet" shows -->
<ruby-table [data]="[]" [columns]="cols"><ruby-empty-state text="No orders match" /></ruby-table>

<!-- A row that opens something: stretch its one link over the row, so the row's hover, the
     cursor and the click all belong to the link -->
<ng-template rubyCell="title" let-row><a class="row-link" [routerLink]="row.url">{{ row.title }}</a></ng-template>

```

```css
.ruby-table-row { position: relative; cursor: pointer; }
.row-link::after { content: ''; position: absolute; inset: 0; }
.ruby-table-row[data-hot] .row-link { color: var(--fg); }
```

## Design advice

- Use `lines` by default. Reach for `panel` when the table is the whole block, and `pills` when hover
  and selection must read as fills in dense data.
- Mark numbers with `numeric: true` so they right-align with tabular figures.
- Keep cells on one line (cells do not wrap). Past six or so columns, let the table scroll sideways.
- Show status as a dot and a word through `rubyCell`, not as coloured text.
- Make sortable only the columns people compare. One sort key at a time.

## Accessibility and motion

- Semantics come from the CDK table. Sort buttons set `aria-sort` on their header; checkboxes are
  labelled "Select all rows" and "Select row".
- Give every column a real `label`; it is the header text and, in stack mode, the cell label.
- Keyboard and focus come from the native buttons and checkboxes; nothing to add.
- Motion: after a sort, rows glide to their new places, blurred along the way. Hover follows the
  nearest row. Loading shows bones. All of it follows the global speed.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-table-row-height` | Row height, at every density | 44px, 32px (compact) |
| `--ruby-table-row-radius` | Row corner radius in the panel and pills looks | 10px |
| `--ruby-table-padding` | Left and right padding of each cell | 12px, 10px (compact) |
| `--ruby-table-font-size` | Cell text size | 13px, 12px (compact) |

On touch screens rows stay at least 40px tall. Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Selection uses object identity by default. `rowKey` controls selection and `trackBy` controls
  row rendering. With `rowKey`, a refetch replaces selected objects on the current page and keeps selections on other pages.
- Client sorting applies only to the rows in `data`. For server paging, set `sortMode="server"`.
- Without a `rubyCell`, numbers print with `toLocaleString()` and dates with `toLocaleDateString()`. Use
  a `rubyCell` for currency or other formats.
- A `rubyCell` only applies to a column whose `key` matches its `rubyCell` name; other names are ignored.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import {
  RubyTableImports,
  type RubyColumn,
  type RubySort,
  type RubyTableLook,
  type RubyTableNarrow,
} from '@reazndev/ruby-ui/data';
import { RubyStatusDot } from '@reazndev/ruby-ui/feedback';
import { NgTemplateOutlet, DecimalPipe } from '@angular/common';

interface Usage {
  id: number;
  provider: string;
  model: string;
  sessions: number;
  tokens: number;
  cost: number;
  status: 'active' | 'idle' | 'paused';
}

const USAGE: Usage[] = [
  {
    id: 1,
    provider: 'codex',
    model: 'gpt-5.2',
    sessions: 24,
    tokens: 1483200,
    cost: 18.42,
    status: 'active',
  },
  {
    id: 2,
    provider: 'cursor',
    model: 'composer',
    sessions: 12,
    tokens: 642800,
    cost: 7.51,
    status: 'active',
  },
  {
    id: 3,
    provider: 'opencode',
    model: 'sonnet',
    sessions: 8,
    tokens: 318400,
    cost: 3.19,
    status: 'idle',
  },
  {
    id: 4,
    provider: 'claude',
    model: 'opus 5.5',
    sessions: 31,
    tokens: 2210900,
    cost: 41.07,
    status: 'active',
  },
  {
    id: 5,
    provider: 'zed',
    model: 'haiku',
    sessions: 5,
    tokens: 94100,
    cost: 0.62,
    status: 'paused',
  },
  {
    id: 6,
    provider: 'aider',
    model: 'deepseek',
    sessions: 9,
    tokens: 401300,
    cost: 2.4,
    status: 'idle',
  },
  {
    id: 7,
    provider: 'cline',
    model: 'gemini',
    sessions: 14,
    tokens: 712050,
    cost: 6.88,
    status: 'active',
  },
  {
    id: 8,
    provider: 'warp',
    model: 'fable',
    sessions: 3,
    tokens: 51700,
    cost: 0.9,
    status: 'paused',
  },
];

const STATUS = { active: 'success', idle: 'neutral', paused: 'warning' } as const;

@Component({
  selector: 'app-example',
  imports: [RubyTableImports, RubyStatusDot, NgTemplateOutlet, DecimalPipe],
  templateUrl: './example.html',
})
export class Example {
  protected readonly rows = USAGE;
  protected readonly columns: Array<RubyColumn<Usage>> = [
    { key: 'provider', label: 'Provider', sortable: true },
    { key: 'model', label: 'Model' },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'sessions', label: 'Sessions', numeric: true, sortable: true },
    { key: 'tokens', label: 'Tokens', numeric: true, sortable: true },
    { key: 'cost', label: 'Cost', numeric: true, sortable: true, value: (r) => r.cost },
  ];
  protected readonly pickedA = signal<readonly Usage[]>([USAGE[1]]);
  protected readonly sortA = signal<RubySort | null>({ key: 'tokens', dir: 'desc' });
  protected readonly look = signal<RubyTableLook>('lines');
  protected readonly density = signal<'regular' | 'compact'>('regular');
  protected readonly narrow = signal<RubyTableNarrow>('scroll');
  protected tone(row: Usage): (typeof STATUS)[Usage['status']] {
    return STATUS[row.status];
  }
}
```

```html
<ng-container
    *ngTemplateOutlet="
      lookTable;
      context: {
        look: 'lines',
        density: 'regular',
        narrow: 'scroll',
        sel: pickedA,
        sort: sortA,
      }
    "
  />

<ng-template
  #lookTable
  let-look="look"
  let-density="density"
  let-narrow="narrow"
  let-sel="sel"
  let-sort="sort"
>
  <ruby-table
    class="demo"
    [look]="look"
    [density]="density"
    [narrow]="narrow"
    [data]="rows"
    [columns]="columns"
    selectable
    [selection]="sel()"
    (selectionChange)="sel.set($event)"
    [sort]="sort()"
    (sortChange)="sort.set($event)"
  >
    @if (look !== 'pills') {
      <ng-template
        rubyCell="status"
        let-row
        ><ng-container *ngTemplateOutlet="status; context: { $implicit: row }"
      /></ng-template>
    }
    <ng-template
      rubyCell="cost"
      let-row
      >{{ row.cost | number: '1.2-2' }}</ng-template
    >
  </ruby-table>
</ng-template>

<ng-template
  #status
  let-row
>
  <span class="status"><ruby-status-dot [status]="tone(row)" />{{ row.status }}</span>
</ng-template>
```
