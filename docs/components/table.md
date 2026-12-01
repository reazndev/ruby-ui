---
name: Table
group: Data display
classes: [RuTable, RuCell]
selectors: [ru-table, ng-template[ruCell]]
showcase: /data-table
summary: A data table with sticky header, sorting, row selection and a loading state, for records people scan or compare
layer: 0 ground (lines, pills); +1 panel with a −2 header well (panel)
related: [description-list, sortable-list, selectable-list, list, status-dot, empty-state-block]
---

# Table

A table of records on the CDK table: sticky header, sortable columns, row selection, tabular numbers
and a loading state.

## Use it when / not when

- Use it for records with the same columns that people scan, compare or sort: orders, usage, members.
- One record's label and value pairs: [description-list](description-list.md).
- Rows the user reorders by dragging: [sortable-list](sortable-list.md). Rows that are choices, not data
  to compare: [selectable-list](selectable-list.md).
- Rows with an icon or avatar and one line of text, no columns: [list](list.md).
- The table renders every row it gets, with no virtual scrolling. For thousands of rows, use
  [virtual-list](virtual-list.md).

## Quick start

```ts
import { RuCell, RuColumn, RuSort, RuTable } from '@reazndev/ruby-ui';
// imports: [RuTable, RuCell]

protected readonly columns: RuColumn<Usage>[] = [
  { key: 'provider', label: 'Provider', sortable: true },
  { key: 'tokens', label: 'Tokens', numeric: true, sortable: true },
  { key: 'cost', label: 'Cost', numeric: true, sortable: true, value: (r) => r.cost },
];
protected readonly sort = signal<RuSort | null>(null);
```

```html
<ru-table [data]="rows" [columns]="columns" selectable [(selection)]="picked" [(sort)]="sort">
  <ng-template ruCell="cost" let-row>{{ row.cost | currency }}</ng-template>
</ru-table>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-table` (RuTable) | `data: readonly T[] = required`<br>`columns: readonly RuColumn<T>[] = required`<br>`look: 'lines' \| 'panel' \| 'pills' = 'lines'`<br>`density: 'regular' \| 'compact' = 'regular'`<br>`narrow: 'scroll' \| 'stack' = 'scroll'`<br>`selectable: boolean = false`<br>`trackBy: (index: number, row: T) => unknown = (_, row) => row`<br>`[(selection)]: readonly T[] = []`<br>`[(sort)]: RuSort \| null = null`<br>`[(hiddenColumns)]: readonly string[] = []`<br>`columnMenu: boolean = false`<br>`filterable: boolean = false`<br>`filterPlaceholder: string = 'Filter'`<br>`[(filter)]: string = ''`<br>`resizable: boolean = false`<br>`[(widths)]: Readonly<Record<string, number>> = –`<br>`[(expanded)]: readonly T[] = []`<br>from primitive: loading, ruSkeletonDelay, ruSkeletonMinDuration |
| `ng-template[ruCell]` (RuCell) | `ruCell: string = required` |
| `ng-template[ruRowDetail]` (RuRowDetail) | – |
| `[ruTableToolbar]` (RuTableToolbar) | – |
<!-- api:end -->

## Options

| Look | Looks like | Use it for |
|---|---|---|
| `lines` (default) | Rows on the ground, separated by lines; plain header | Most tables, in a page or a card's body |
| `panel` | Raised panel; the header sits in a recessed well that stays while rows scroll | A table that stands alone as a block |
| `pills` | No lines; hover and selection are rounded fills, neighbouring selected rows fuse | Dense data where selection is the main state |

- `density="compact"`: 32px rows and 12px text, against 44px regular. Use it for dense panels.
- `narrow`: below 520px wide, `scroll` (default) scrolls sideways with faded edges; `stack` turns each
  row into label and value blocks. Use `stack` when few columns matter on a phone.
- `selectable`: adds a checkbox column. `selection` holds the selected row objects; the header box
  selects all rows or clears them.
- `sort`: `{ key, dir }`. A header click cycles ascending, descending, none. Only columns with
  `sortable: true` respond.
- `loading`: draws skeleton bones over the rows. The `--table-max-h` CSS variable caps the height and
  scrolls the body under a sticky header.

Extras, each off by default:

| Input or part | Values | Use it for |
| --- | --- | --- |
| `filterable`, `[(filter)]` | boolean, string | A filter field in a toolbar above the table; rows that contain the text in a visible column stay (`filterable: false` on a column skips it). No match shows "Nothing matches" |
| `columnMenu`, `[(hiddenColumns)]` | boolean, keys | A Columns button with a checkable row per column. `hideable: false` keeps a column always shown |
| `resizable`, `[(widths)]` | boolean, px by key | A grip on each header edge: drag, or focus it and use ← / → (Shift: ×4); double-click or Enter resets. `width` / `minWidth` on a column set the start and the floor; sized cells cut long text with an ellipsis |
| `pin` on a column | `start`, `end` | Stays in view while the table scrolls sideways; the inner edge of a pinned group casts a soft shadow while rows pass under it. The checkbox and expand columns stay with a start pin |
| `ng-template ruRowDetail`, `[(expanded)]` | template, rows | Makes rows expandable: a chevron column, and a −2 well under the row that unrolls. The detail stays in view while columns scroll sideways |
| `[ruTableToolbar]` | your controls | Extra toolbar controls between the filter and the column menu (bulk actions, export) |

## Patterns

```html
<!-- Selection with a bulk action: the model holds the row objects -->
<ru-table [data]="rows" [columns]="cols" selectable [(selection)]="picked" />
<button ruButton variant="danger" [disabled]="!picked().length">Delete {{ picked().length }}</button>

<!-- Custom cells: a status dot and a formatted number -->
<ru-table [data]="rows" [columns]="cols">
  <ng-template ruCell="status" let-row><ru-status-dot [status]="tone(row)" />{{ row.status }}</ng-template>
  <ng-template ruCell="cost" let-row>{{ row.cost | number: '1.2-2' }}</ng-template>
</ru-table>

<!-- Loading: bones until the data lands -->
<ru-table [data]="rows()" [columns]="cols" [loading]="loading()" />

<!-- Empty: project your own state, else "No rows yet" shows -->
<ru-table [data]="[]" [columns]="cols"><ru-empty-state text="No orders match" /></ru-table>

<!-- Toolbar, column menu, resize, pins and row details -->
<ru-table [data]="rows" [columns]="cols" filterable columnMenu resizable [(expanded)]="open">
  <button ruTableToolbar ruButton size="sm">Export</button>
  <ng-template ruRowDetail let-row><p>{{ row.notes }}</p></ng-template>
</ru-table>
<!-- cols: { key: 'name', label: 'Name', pin: 'start', hideable: false, width: 160 }, { key: 'cost', …, pin: 'end' } -->
```

## Design advice

- Use `lines` by default. Reach for `panel` when the table is the whole block, and `pills` when hover
  and selection must read as fills in dense data.
- Mark numbers with `numeric: true` so they right-align with tabular figures.
- Keep cells on one line (cells do not wrap). Past six or so columns, let the table scroll sideways.
- Show status as a dot and a word through `ruCell`, not as coloured text.
- Make sortable only the columns people compare. One sort key at a time.

## Accessibility and motion

- Semantics come from the CDK table. Sort buttons set `aria-sort` on their header; checkboxes are
  labelled "Select all rows" and "Select row".
- Give every column a real `label`; it is the header text and, in stack mode, the cell label.
- Keyboard and focus come from the native buttons and checkboxes; nothing to add.
- Motion: after a sort, rows glide to their new places, blurred along the way. Hover follows the
  nearest row. Loading shows bones. All of it follows the global speed.

## Gotchas

- Selection matches row objects by identity. Reloading `data` with new objects unchecks them. Keep
  the same objects, or select by a stable key in your own code. `trackBy` only changes row rendering,
  not selection.
- Sorting always runs in the table, on the data it receives. The `sort` model reports the order; it
  does not ask a server to sort.
- Without a `ruCell`, numbers print with `toLocaleString()` and dates with `toLocaleDateString()`. Use
  a `ruCell` for currency or other formats.
- A `ruCell` only applies to a column whose `key` matches its `ruCell` name; other names are ignored.
