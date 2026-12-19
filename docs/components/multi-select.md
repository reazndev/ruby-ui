---
name: Multi-select
group: Pickers
classes: [RubyMultiSelect]
selectors: [ruby-multi-select]
showcase: /multi-select
summary: A combobox that picks several values shown as removable chips or a count; reach for it for labels, tags or assignees
layer: −1 field with sunken chips, −2 suggestion well that slides out from under it
related: [combobox, listbox, chip, select]
---

# Multi-select

A combobox that picks several values on the ng-primitives combobox. Picked values sit in the field as
chips (the field grows to fit them), or as a rolling count.

## Use it when / not when

- Use it for several values from one known set, where each pick should stay visible: labels,
  assignees, tags.
- One value: [select](select.md) or [combobox](combobox.md).
- Several values that fit on screen as visible rows: [listbox](listbox.md) with `mode="multiple"`.
- Free-text tags the user invents: this picks from `options` only.

## Quick start

```ts
import { RubyMultiSelect, RubyPickOption } from '@reazndev/ruby-ui/pickers';
// imports: [RubyMultiSelect]

labels: RubyPickOption<string>[] = [
  { value: 'bug', label: 'Bug' },
  { value: 'design', label: 'Design' },
];
picked = signal<string[]>(['bug']);
```

```html
<ruby-multi-select [options]="labels" [(value)]="picked" placeholder="Labels" aria-label="Labels" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-multi-select` | `disabled: boolean = false`<br>`(touch): void`<br>`aria-label: string \| undefined = undefined`<br>`placement: 'top' \| 'top-start' \| 'top-end' \| 'bottom' \| 'bottom-start' \| 'bottom-end' = 'bottom-start'`<br>`options: readonly RubyPickOption<T>[] = required`<br>`[(value)]: T[] = []`<br>`look: 'chips' \| 'count' = 'chips'`<br>`placeholder: string = 'Add'`<br>`loading: boolean = false` |
<!-- api:end -->

## Options

| Option | Looks like | Use it for |
|---|---|---|
| `look="chips"` (default) | Chips in the field before the text; the field grows to fit them | Up to a handful of picks that the user should read |
| `look="count"` | A rolling count in the field; picked rows in the list share a tint | Many picks, or a narrow field |

- `placeholder` defaults to "Add", and hides once chips are shown.
- `loading` shows skeleton rows in the open list.
- `placement` opens the list below (`bottom-start`, the default) or above (`top-start`) the field. The list is as wide as the field, so `-start`, `-end` and centred look the same unless the field is narrower than the list.
  When you zoom in and pan, the list stays aligned with the field.

## Patterns

```html
<!-- Chips -->
<ruby-multi-select [options]="labels" [(value)]="picked" placeholder="Labels" aria-label="Labels" />

<!-- Count in a narrow filter bar -->
<ruby-multi-select look="count" [options]="labels" [(value)]="picked" placeholder="Labels" aria-label="Labels" />

<!-- Reactive form, or a signal form -->
<ruby-multi-select [options]="labels" formControlName="labels" aria-label="Labels" />
<ruby-multi-select [options]="labels" [formField]="issue.labels" aria-label="Labels" />
```

## Design advice

- Use chips when the picks are worth reading in place. Switch to `count` when the chips would push
  the text out of a narrow field.
- Keep labels short. Each chip shows its full label, so long names make the field grow.
- Pick the list order yourself if it matters: `value` keeps the order the user picked in.

## Accessibility and motion

- Chip labels and the count stay in place as their entrance finishes.
- Disabling the field hides the chip removal buttons and blocks Backspace. The current selection stays visible.
- Combobox keys come from ng-primitives. Backspace in an empty field removes the last chip.
- Each chip's remove button is named "Remove <label>".
- Name the field with `aria-label`.
- The field grows as chips wrap and shrinks as rows empty. The open list follows its edge
  without rounding the panel height to whole pixels.
  New chips scale in, removed chips fold away and their neighbours slide into place.
  Under `count` the number rolls. Reduced motion starts at Instant.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-multi-select-width` | Width of the field | 300px |
| `--ruby-multi-select-gap` | Space between chips in the `chips` look | 4px |

Set them on one element, a container or `:root`. The field takes the [field](field.md) variables,
and the panel and rows the [option list](option-list.md#restyling) variables. See
[Restyling](../restyling.md).

## Gotchas

- It works with `[(value)]`, reactive and template forms, and signal forms (`[formField]`). A form
  value of `null` clears it to an empty list.
- `value` is an array in pick order. It is never a single value.
- The query clears after each pick, so the user can type the next label at once.
- Not a form control. Bind `[(value)]`.
- Chips use the option's `label` only; an option's `hint` and `icon` are not shown in the field.

