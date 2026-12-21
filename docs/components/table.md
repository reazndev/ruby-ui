---
name: Table
group: Data display
classes: [RubyTable, RubyCell, RubyCellOf, RubyHeaderCell, RubyExpandedRow]
selectors: [ruby-table, ng-template[rubyCell], ng-template[rubyCell][rubyCellOf], ng-template[rubyHeaderCell], ng-template[rubyExpandedRow]]
showcase: /table
summary: A data table with sticky header, sorting, row selection and a loading state, for records people scan or compare
layer: 0 ground (lines, pills); −1 panel with a −2 header well (panel)
related: [description-list, sortable-list, listbox, list, status-dot, empty-state-block]
---

# Table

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
import { RubyTableImports } from '@reazndev/ruby-ui/table';
import { RubyColumn, RubySort } from '@reazndev/ruby-ui/data';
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
| `ruby-table` (RubyTable) | `data: readonly T[] = required`<br>`columns: ReadonlyArray<AnyColumn<T>> = required`<br>`look: 'lines' \| 'panel' \| 'pills' = 'lines'`<br>`density: 'regular' \| 'compact' = –`<br>`narrow: 'scroll' \| 'stack' = 'scroll'`<br>`selectable: boolean = false`<br>`selectionMode: 'single' \| 'multiple' = 'multiple'`<br>`selectOnRowClick: boolean = true`<br>`rowSelectable: (row: T) => boolean = () => true`<br>`trackBy: (index: number, row: T) => unknown = (_, row) => row`<br>`rowKey: (row: T) => unknown = (row) => row`<br>`sortMode: 'client' \| 'server' = 'client'`<br>`(rowActivate): T`<br>`[(selection)]: readonly T[] = []`<br>`[(sort)]: RubySort \| null = null`<br>`[(expanded)]: readonly unknown[] = []`<br>from primitive: loading, rubySkeletonDelay, rubySkeletonMinDuration, rubySkeletonFrom |
| `ng-template[rubyCell]` (RubyCell) | `rubyCell: string = required` |
| `ng-template[rubyCell][rubyCellOf]` (RubyCellOf) | `rubyCellOf: readonly T[] = required` |
| `ng-template[rubyHeaderCell]` (RubyHeaderCell) | `rubyHeaderCell: string = required` |
| `ng-template[rubyExpandedRow]` (RubyExpandedRow) | `rubyExpandedRowOf: readonly T[] = []` |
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
- `selectOnRowClick` (default `true`): set it to `false` so a row click only emits `rowActivate`.
  The checkboxes still select.
- `rowSelectable`: a function that returns `false` for rows that cannot be selected. Their checkbox
  is disabled, a row click leaves them alone, and the header box and Shift ranges skip them.
- `selectionMode`: `multiple` (default) or `single`. In `single`, the header box is gone and picking
  a row replaces the selection, on any page.
- Shift ranges: in `multiple`, Shift-click on a row or checkbox, or Shift+Space on a checkbox,
  selects every selectable row between the last row toggled alone and this one, in the order shown.
  Shrinking a range keeps what was selected before it, as in [listbox](listbox.md).
- `sort`: `{ key, dir }`. A header click cycles ascending, descending, none. Only columns with
  `sortable: true` respond. Client sorting only sees the rows in `data`. If the server returns one page at a time, use `sortMode="server"` to sort across pages.
- Column `compare`: `(a, b) => number` orders two rows ascending for a client sort; the table flips
  it for descending. Without it, the table compares `value`.
- Column `sticky`: `'start'` or `'end'` keeps the column in view while the table scrolls sideways.
  A sticky start column keeps the checkbox column pinned too. Stacked rows ignore it.
- `expanded`: the `rowKey` of each row that shows its `rubyExpandedRow` detail. The app owns the
  keys; see [Expandable rows](#expandable-rows).
- `loading`: keeps the column labels and sort buttons visible while the rows load. Bind `[loading]` to the request state when you
  import the table from `@reazndev/ruby-ui/data`; no separate skeleton import is needed. The
  `--table-max-h` CSS variable caps the height and scrolls the body under a sticky header.

## Patterns

Additional imports for the examples below

```ts
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
import { RubyStatusDot } from '@reazndev/ruby-ui/status-dot';
import { RubyEmptyState } from '@reazndev/ruby-ui/empty-state';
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
toggles selection unless `selectOnRowClick` is `false`. A Shift-click that extends a range does not
emit `rowActivate`.

### Computed and action columns

Name keys that are not row properties as the second type argument. Row keys stay checked, so a
typo in `'cost'` still fails the build.

```ts
protected readonly columns: RubyColumn<Order, 'total' | 'actions'>[] = [
  { key: 'title', label: 'Order', sticky: 'start' },
  { key: 'total', label: 'Total', numeric: true, sortable: true, value: (r) => r.qty * r.price },
  { key: 'status', label: 'Status', sortable: true, compare: (a, b) => rank(a) - rank(b) },
  { key: 'actions', label: 'Actions', sticky: 'end' },
];
```

```html
<ng-template rubyCell="actions" [rubyCellOf]="orders()" let-row>
  <button rubyButton variant="ghost" (click)="edit(row)">Edit</button>
</ng-template>
```

### Expandable rows

Project one `rubyExpandedRow` template and bind `expanded` to the keys of the open rows. The table
adds no toggle of its own: put a button in a cell and set `aria-expanded` on it.

```ts
protected readonly open = signal<readonly unknown[]>([]);
protected toggleOpen(row: Order): void {
  this.open.update((keys) => (keys.includes(row.id) ? keys.filter((k) => k !== row.id) : [...keys, row.id]));
}
```

```html
<ruby-table [data]="orders()" [columns]="columns" [rowKey]="rowId" [(expanded)]="open">
  <ng-template rubyCell="title" [rubyCellOf]="orders()" let-row>
    <button rubyButton variant="ghost" [attr.aria-expanded]="open().includes(row.id)" (click)="toggleOpen(row)">
      {{ row.title }}
    </button>
  </ng-template>
  <ng-template rubyExpandedRow [rubyExpandedRowOf]="orders()" let-row>{{ row.notes }}</ng-template>
</ruby-table>
```

The detail spans every column and wraps like text. It moves with its row when the rows sort, and
loading hides it. With the default `rowKey`, the keys are the row objects themselves.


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
  labelled "Select all rows" and "Select row". Rows that `rowSelectable` rejects get a disabled
  checkbox.
- Give every column a real `label`; it is the header text and, in stack mode, the cell label.
- Keyboard and focus come from the native buttons and checkboxes. Shift+Space on a row checkbox
  extends a range.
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
- `expanded` holds `rowKey` values, not rows. Set `rowKey` to an ID function so open rows stay open
  after a refetch.
- `rowSelectable` does not remove rows the app already put in `selection`; the header box leaves
  them as they are.
