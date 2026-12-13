---
name: Listbox
group: Pickers
classes: [RubyListbox]
selectors: [ruby-listbox]
showcase: /listbox
summary: A list of options that stays visible on the page, for picking one or several values; reach for it when every choice should be seen at once
layer: −1 well with a sunken thumb (`thumb`) or a soft fill (`pill`), none when `bare`
related: [select, combobox, multi-select, option-list, selectable-list, segmented-control]
---

# Listbox

A vertical list on the ng-primitives listbox that picks one value or several, with one highlight
that slides between rows and follows the pointer.

## Use it when / not when

- Use it when all options should be visible at once in a fixed place: a settings panel, a filter
  column, an assignee list in a dialog.
- A value picked from a closed control in a form or toolbar: [select](select.md).
- Long lists the user searches by typing: [combobox](combobox.md), or [select](select.md) with `search`.
- Several values shown as removable chips in a field: [multi-select](multi-select.md).
- Use [Selectable list](selectable-list.md) for custom rows, Shift ranges or Select all. Both controls return an array.
- Two to four mutually exclusive views: [segmented-control](segmented-control.md).

## Quick start

```ts
import { RubyListbox, RubyPickOption } from '@reazndev/ruby-ui/pickers';
// imports: [RubyListbox]

statuses: RubyPickOption<string>[] = [
  { value: 'todo', label: 'Todo', hint: '8' },
  { value: 'progress', label: 'In progress', hint: '5' },
];
status = signal<string[]>(['progress']); // always an array, even for one value
```

```html
<ruby-listbox [options]="statuses" [(value)]="status" aria-label="Status" />
<ruby-listbox mode="multiple" [options]="labels" [(value)]="picked" aria-label="Labels" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-listbox` | `options: readonly RubyPickOption<T>[] = required`<br>`look: 'thumb' \| 'pill' = 'thumb'`<br>`bare: boolean = false`<br>from primitive: id, value, mode, disabled, compareWith<br>outputs from primitive: (valueChange) |
<!-- api:end -->

## Options

| Option | Looks like | Use it for |
|---|---|---|
| `look="thumb"` (default) | A sunken pill in a −1 well that slides to the picked row; while idle the thumb marks the pick | A short choice in a panel or dialog, like a vertical segmented control |
| `look="pill"` | A soft fill that slides between rows, in a −1 well | A list on the ground or in a popover |
| `mode="multiple"` | Each row shows a box that fills ruby when on | Several values; `value` holds all of them |
| `bare` | No surface of its own | A listbox inside another surface |

- `disabled`, `id`, `compareWith` and `mode` come from the ng-primitives listbox.

## Patterns

```html
<!-- Single choice in a settings panel -->
<ruby-listbox [options]="people" [(value)]="owner" aria-label="Owner" />

<!-- Several choices, soft look -->
<ruby-listbox look="pill" mode="multiple" [options]="labels" [(value)]="picked" aria-label="Labels" />

<!-- Read-only: shows the value and cannot change -->
<ruby-listbox disabled [options]="statuses" [value]="status()" aria-label="Status" />
```

## Design advice

- Use `thumb` on the ground, in a card or in a dialog. Use `pill` on the ground too.
- Keep labels short. Put quiet trailing text (a count, a shortcut) in `hint`, not in the label.
- Give the list one job per view. Two listboxes side by side compete; use one with clear groups.
- Pick one look per page. Do not mix `thumb` and `pill` lists in the same section.

## Accessibility and motion

- Selection marks are decorative. Keyboard focus stays on the listbox.
- Arrows, Home/End, type-ahead, Enter and Space come from ng-primitives; nothing to add.
- Name the list yourself with `aria-label` (or `aria-labelledby`). It has no default name.
- The highlight follows the pointer to the nearest row, so gaps between rows are never dead.
- Motion: the highlight slides from row to row; the sunken thumb moves with the picked value.
  Durations follow the global speed; nothing to configure.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-listbox-padding` | Padding around the rows | 4px (3px with `look="thumb"`) |
| `--ruby-listbox-radius` | Corner radius of the surface; the G2 shape follows it | `--r-float` (14px), 13px with `look="thumb"` |

Set them on one element, a container or `:root`. The rows take the [option
list](option-list.md#restyling) variables. See [Restyling](../restyling.md).

## Gotchas

- `value` is always an array, even for a single choice. Use `signal<string[]>`, not a string.
- A listbox is not a form control: there is no `formControl` or `ngModel`. Bind `[(value)]`.
- `aria-label` is not an input; pass it as a plain attribute, as the showcase does.
- With `thumb`, the thumb is drawn from the picked row when idle. A value that matches no option
  shows no thumb.
