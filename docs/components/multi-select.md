---
name: Multi-select
group: Pickers
classes: [RubyMultiSelect, RubySelectValueTemplate, RubyOptionTemplate, RubyOptionGroupTemplate, RubyOptionEmptyTemplate]
selectors: [ruby-multi-select, ng-template[rubySelectValue], ng-template[rubyOption], ng-template[rubyOptionGroup], ng-template[rubyOptionEmpty]]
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
import { signal } from '@angular/core';
import { RubyMultiSelect } from '@reazndev/ruby-ui/multi-select';
import { RubyPickOption } from '@reazndev/ruby-ui/pickers';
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
| `ruby-multi-select` (RubyMultiSelect) | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`aria-label: string \| undefined = undefined`<br>`id = uniqueId('ruby-multi-select')`<br>`placement: 'top' \| 'top-start' \| 'top-end' \| 'bottom' \| 'bottom-start' \| 'bottom-end' = 'bottom-start'`<br>`emptyText: string \| null = null`<br>`filter: boolean = true`<br>`(queryChange): string`<br>`compareWith: (a: T \| undefined, b: T \| undefined) => boolean = Object.is`<br>`options: ReadonlyArray<RubyPickOption<T>> = required`<br>`[(value)]: T[] = []`<br>`look: 'chips' \| 'count' = 'chips'`<br>`placeholder: string = 'Add'`<br>`loading: boolean = false`<br>`selectedOptions: ReadonlyArray<RubyPickOption<T>> = []`<br>`clearable: boolean = false`<br>`[(open)]: boolean = false`<br>`openOnFocus: boolean = false`<br>`searchIcon: boolean \| undefined = undefined`<br>`maxChips: number \| null = null`<br>`maxSelected: number \| null = null`<br>`(scrollEnd): void` |
| `ng-template[rubySelectValue]` (RubySelectValueTemplate) | `rubySelectValue: ReadonlyArray<RubyPickOption<T>> \| '' = ''` |
| `ng-template[rubyOption]` (RubyOptionTemplate) | `rubyOption: ReadonlyArray<RubyPickOption<T>> \| '' = ''` |
| `ng-template[rubyOptionGroup]` (RubyOptionGroupTemplate) | – |
| `ng-template[rubyOptionEmpty]` (RubyOptionEmptyTemplate) | – |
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
- `placement` can start from an app default. See [Component defaults](../configuration.md#component-defaults).
- `maxChips` shows that many chips and folds the rest into one "2 more" chip. Backspace still
  removes the last picked value, hidden or not.
- `maxSelected` caps the number of picks. At the cap, the options not picked are disabled until
  the user removes one.
- `clearable` (off by default) adds a button that removes every pick.
- `openOnFocus` (off by default) opens the list when the field takes focus, including by Tab.
- `searchIcon` shows the magnifier at the start of the field. Unset, only `look="count"` shows it.
- Bind `[(open)]` to open or close the list from code, or to follow it.
- `readonly` shows the chips without remove buttons, keeps the list closed and ignores typing.
- `selectedOptions` labels saved values that `options` does not hold yet, and `(scrollEnd)` asks
  for the next page. See [a saved value and paged results](select.md#a-saved-value-and-paged-results).

## Patterns

### Custom chips

A `rubySelectValue` template replaces the text of each chip. Add `RubySelectValueTemplate` from
`@reazndev/ruby-ui/multi-select` to your imports. The chip keeps its shape and its
remove button, named "Remove <label>". Pass the options to type the variable.

```html
<ruby-multi-select [options]="people" [(value)]="watchers" aria-label="Watchers">
  <ng-template [rubySelectValue]="people" let-person>
    {{ person.label }} · {{ person.value.team }}
  </ng-template>
</ruby-multi-select>
```

### Server search

Listen to `(queryChange)` and set `[filter]="false"` to keep server order. Set `loading` while
the request runs and ignore stale responses. Clearing the query emits an empty string.
For object values, compare stable keys with `[compareWith]="sameUser"`, where
`sameUser = (a?: User, b?: User) => a?.id === b?.id`. While `filter` is off,
the chips keep the labels of the picked options when the results swap or
`loading` empties them. A fresh option for a value in `options` replaces its kept label, and a
cleared or removed value forgets it. Pass `id` for the inner input or call `focus()`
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

### Show an error

The field marks itself invalid once touched. Put the message in a form field.

```ts
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RubyFormFieldImports } from '@reazndev/ruby-ui/form-field';
// imports: [ReactiveFormsModule, RubyFormFieldImports, RubyMultiSelect]

protected readonly tags = new FormControl<string[]>([], { nonNullable: true, validators: Validators.required });
```

```html
<ruby-form-field>
  <ruby-multi-select [options]="labels" [formControl]="tags" aria-label="Labels" />
  <p rubyError="required">Pick at least one label.</p>
</ruby-form-field>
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
- The clear button is named "Clear" and joins the tab order only while something is picked.
- The "2 more" chip is plain text with no button, so screen readers read it as part of the field.
- Name the field with `aria-label`.
- The field grows as chips wrap and shrinks as rows empty. The open list follows its edge.
  New chips scale in, removed chips fold away and their neighbours slide into place.
  Under `count` the number rolls. Reduced motion starts at [Instant](../terms.md#speed-and-instant).
- The input draws the [smooth caret](smooth-caret.md). A pick that clears the typed text lands the
  caret after the new chip at once.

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
- Give options unique values. See [grouped options and custom rows](select.md#grouped-options-and-custom-rows)
  for the row, group heading and empty templates.
- Long labels and queries use exact, prefix, substring and ordered-letter matches to keep search responsive.
  The literal value `'all'` selects only its own row.

- It works with `[(value)]`, reactive and template forms, and signal forms (`[formField]`). A form
  value of `null` clears it to an empty list.
- `value` is an array in pick order. It is never a single value.
- The query clears after each pick, so the user can type the next label at once.
- The query also clears when focus leaves the field, so leftover text never looks like a value. It
  stays while the user switches to another window.
- Chips use the option's `label` only; an option's `hint` and `icon` are not shown in the field.

