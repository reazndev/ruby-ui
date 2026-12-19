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

## Example structure

```text
ruby-multi-select
ruby-multi-select
```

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
import { signal } from '@angular/core';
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
| `ruby-multi-select` | `disabled: boolean = false`<br>`(touch): void`<br>`aria-label: string \| undefined = undefined`<br>`placement: 'top' \| 'top-start' \| 'top-end' \| 'bottom' \| 'bottom-start' \| 'bottom-end' = 'bottom-start'`<br>`id = uniqueId('ruby-multi-select')`<br>`emptyText: string \| null = null`<br>`filter: boolean = true`<br>`(queryChange): string`<br>`compareWith: (a: T \| undefined, b: T \| undefined) => boolean = Object.is`<br>`options: ReadonlyArray<RubyPickOption<T>> = required`<br>`[(value)]: T[] = []`<br>`look: 'chips' \| 'count' = 'chips'`<br>`placeholder: string = 'Add'`<br>`loading: boolean = false` |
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

### Server search

Listen to `(queryChange)` and set `[filter]="false"` to keep server order. Set `loading` while
the request runs and ignore stale responses. Clearing the query emits an empty string.
For object values, compare stable keys with `[compareWith]="sameUser"`, where
`sameUser = (a?: User, b?: User) => a?.id === b?.id`. Keep selected options in the options
array so the field can show their labels. Pass `id` for the inner input or call `focus()`
on the component to send focus there.


```html
<!-- Chips -->
<ruby-multi-select [options]="labels" [(value)]="picked" placeholder="Labels" aria-label="Labels" />

<!-- Count in a narrow filter bar -->
<ruby-multi-select look="count" [options]="labels" [(value)]="picked" placeholder="Labels" aria-label="Labels" />

<!-- Reactive form, or a signal form -->
<ruby-multi-select [options]="labels" formControlName="labels" aria-label="Labels" />
<ruby-multi-select [options]="labels" [formField]="issue.labels" aria-label="Labels" />
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-multi-select [options]="labels" name="labels" [(ngModel)]="picked" aria-label="Labels" />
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
- The field grows as chips wrap and shrinks as rows empty. The open list follows its edge.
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

- If the current results omit a selected value, the chips view shows its string value
  with a remove button. Supply matching options with labels for object values.

- Set `emptyText` to change the message shown when there are no matches.
- Give options unique values. See [grouped options and custom rows](select.md#grouped-options-and-custom-rows).
- Long labels and queries use exact, prefix, substring and ordered-letter matches to keep search responsive.
  The literal value `'all'` selects only its own row.

- It works with `[(value)]`, reactive and template forms, and signal forms (`[formField]`). A form
  value of `null` clears it to an empty list.
- `value` is an array in pick order. It is never a single value.
- The query clears after each pick, so the user can type the next label at once.
- Chips use the option's `label` only; an option's `hint` and `icon` are not shown in the field.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyMultiSelect, type RubyPickOption } from '@reazndev/ruby-ui/pickers';

const LABELS: Array<RubyPickOption<string>> = [
  { value: 'bug', label: 'Bug', keywords: ['defect', 'broken'] },
  { value: 'feature', label: 'Feature', keywords: ['new'] },
  { value: 'design', label: 'Design', keywords: ['ui', 'visual'] },
  { value: 'perf', label: 'Performance', keywords: ['speed', 'slow'] },
  { value: 'a11y', label: 'Accessibility', keywords: ['a11y', 'screen reader'] },
  { value: 'docs', label: 'Documentation', keywords: ['readme'] },
  { value: 'infra', label: 'Infrastructure', keywords: ['ci', 'deploy'] },
  { value: 'security', label: 'Security', keywords: ['auth', 'cve'] },
];

@Component({
  selector: 'app-example',
  imports: [RubyMultiSelect],
  templateUrl: './example.html',
})
export class Example {
  protected readonly labels = LABELS;
  protected readonly chips = signal(['bug', 'design']);
  protected readonly count = signal(['feature', 'security']);
}
```

```html
<ruby-multi-select
  [options]="labels"
  [(value)]="chips"
  placeholder="Labels"
  aria-label="Labels"
/>

<ruby-multi-select
  look="count"
  [options]="labels"
  [(value)]="count"
  placeholder="Labels"
  aria-label="Labels"
/>
```
