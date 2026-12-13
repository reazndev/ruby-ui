---
name: Selectable list
group: Disclosure and lists
classes: [RubySelectableList, RubyOption]
selectors: [ruby-selectable-list, [rubyOption]]
showcase: /selectable-list
summary: A list of rows the user picks with the mouse or keyboard, one or many, with Shift-click ranges and select-all; the base for pickers that show their options inline
layer: none (check look, a selected tint), −1 selected rows (thumb look)
related: [list, listbox, multi-select, table, tree]
---

# Selectable list

A vertical list where rows are selected by click, Shift-click, arrows and Space, on the
ng-primitives listbox, with neighbouring selected rows fused into one shape.

## Use it when / not when

- Use it for a list of items the user picks from, shown in full on the page: files to act on,
  people to assign, filters to toggle.
- Options inside a popover that opens from a field: [select](select.md) or
  [multi-select](multi-select.md).
- Navigation rows that go to a page: [list](list.md).
- Rows with many columns, sorting and paging: [table](table.md).
- Nested items: [tree](tree.md).

## Quick start

```ts
import { RubySelectableListImports } from '@reazndev/ruby-ui/data';
// imports: [RubySelectableListImports]
```

```html
<ruby-selectable-list [(value)]="picked" aria-label="Files">
  @for (f of files; track f.id) {
    <div rubyOption [value]="f.id">{{ f.name }}<span rubyMeta>{{ f.size }}</span></div>
  }
</ruby-selectable-list>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-selectable-list` (RubySelectableList) | `[(value)]: T[] = []`<br>`multiple: boolean = true`<br>`look: 'check' \| 'thumb' = 'check'` |
| `[rubyOption]` (RubyOption) | `value: T = required`<br>`disabled: boolean = false` |
<!-- api:end -->

## Options

| Look | Looks like | Use it for |
|---|---|---|
| `check` (default) | A check box leads each row; selected rows share one accent tint | Multi-select lists, bulk actions, filters |
| `thumb` | Selected rows share one sunken pill | Single or few picks where the choice should stand out |

- `multiple` (default true). `[multiple]="false"` gives single select: one row at a time, and a
  bare check mark instead of a box, since a box would promise more than one pick.
- `disabled` on `rubyOption` keeps the row visible but skips it for clicks, Shift-click ranges and
  select-all.

## Patterns

```html
<!-- Single pick with two lines per row -->
<ruby-selectable-list [multiple]="false" [(value)]="owner" aria-label="Owner">
  @for (p of people; track p.id) {
    <div rubyOption [value]="p.id">
      <ruby-avatar rubyOptionLead [name]="p.name" [size]="28" />
      <span rubyOptionLabel>{{ p.name }}</span>
      <span rubyOptionHint>{{ p.role }}</span>
    </div>
  }
</ruby-selectable-list>

<!-- Thumb look, with a locked row -->
<ruby-selectable-list look="thumb" [(value)]="picked" aria-label="Files">
  @for (f of files; track f.id) {
    <div rubyOption [value]="f.id" [disabled]="f.locked">{{ f.name }}</div>
  }
</ruby-selectable-list>
```

Set `value` to plain ids (`string[]`), not option objects. The `value` array is the source of truth:
the selection is whatever it holds, so seed it to preselect.

## Design advice

- Use `check` for bulk work and `thumb` when the picked row should be read at a glance.
- Put the selection's consequence next to the list (a count, a button "Delete 3"), not only
  inside it.
- Keep row labels to one line; use `rubyOptionHint` for the second line instead of wrapping.
- Use `rubyMeta` for a quiet trailing value (size, date). Don't put controls inside rows.
- Give the list a size: the showcase uses a max width so rows don't stretch across a page.

## Accessibility and motion

- A single choice shows a bare check. Multiple choices show boxes. Each row remains one keyboard target.
- Keyboard comes from the ng-primitives listbox: arrows move, Space toggles, typeahead jumps.
  In multi mode, Shift+arrows extend, Ctrl/⌘+A selects all and Escape clears.
- Click toggles a row; Shift-click selects from the last clicked row (in multi mode).
- Each option gets `aria-selected`; the list needs a name, so pass `aria-label` (or
  `aria-labelledby`) on `ruby-selectable-list`.
- Motion: the hover fill follows the pointer with no dead zones, and neighbouring selected rows
  fuse or split as selections change. A pressed row deepens its fill instead of pushing, so it stays
  with the fused selection. Long labels and hints fade out at the edge instead of ending in "…".
  Instant turns the transitions off.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-selectable-list-row-height` | Minimum row height | 38px |
| `--ruby-selectable-list-row-radius` | Row corner radius; the fused selection follows it | 10px |
| `--ruby-selectable-list-padding` | Left and right padding of each row | 12px |
| `--ruby-selectable-list-gap` | Space between rows | 2px |
| `--ruby-selectable-list-font-size` | Label size | 14px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `rubyOption` injects its parent list, so every option must sit inside `ruby-selectable-list`.
- `value` is `T[]` even in single mode; read `value()[0]` for the single pick.
- A two-line row needs `rubyOptionLabel` on the title. Typeahead and the accessible name read only
  that label, never the lead or meta.
