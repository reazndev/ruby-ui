---
name: Select
group: Pickers
classes: [RubySelect, RubyOptionTemplate, RubySelectValueTemplate, RubyOptionGroupTemplate, RubyOptionEmptyTemplate]
selectors: [ruby-select, ng-template[rubyOption], ng-template[rubySelectValue], ng-template[rubyOptionGroup], ng-template[rubyOptionEmpty]]
showcase: /select
summary: A button that opens a list to pick one value; reach for it for a short choice in a form or toolbar
layer: −1 trigger (`field`), −2 list well that slides out from under it
related: [listbox, combobox, multi-select, date-picker, segmented-control]
---

# Select

A [−1 field](../terms.md#layers) with a chevron that opens a list to pick one value, on the ng-primitives select, with an optional
search field and skeleton rows while options load. The list is a sunken [well](../terms.md#well) as wide as the trigger. It
slides up or down from under the trigger. The edge next to the trigger stays in place.

## Use it when / not when

- Use it for one value from a list the user can scan: status, priority, owner, region.
- Few options, all visible at once, in a page or panel: [listbox](listbox.md) or
  [segmented-control](segmented-control.md).
- The user must type to find an option in a long list: [combobox](combobox.md).
- Choose several existing values with [Multi-select](multi-select.md).
- Let people enter new values with [Tag input](tag-input.md).
- A date: [date-picker](date-picker.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubySelect } from '@reazndev/ruby-ui/select';
import { RubyPickOption } from '@reazndev/ruby-ui/pickers';
// imports: [RubySelect]

statuses: RubyPickOption<string>[] = [
  { value: 'todo', label: 'Todo', hint: '8' },
  { value: 'progress', label: 'In progress', hint: '5' },
];
status = signal<string | undefined>(undefined); // undefined shows the placeholder
```

```html
<ruby-select [options]="statuses" [(value)]="status" placeholder="Status" aria-label="Status" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-select` (RubySelect) | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`options: ReadonlyArray<RubyPickOption<T>> = required`<br>`[(value)]: T \| undefined = undefined`<br>`compareWith: (a: T \| undefined, b: T \| undefined) => boolean = Object.is`<br>`placement: 'top' \| 'top-start' \| 'top-end' \| 'bottom' \| 'bottom-start' \| 'bottom-end' = 'bottom-start'`<br>`[(open)]: boolean = false`<br>`look: 'field' \| 'quiet' = 'field'`<br>`label: string = –`<br>`placeholder: string = 'Select'`<br>`search: boolean = false`<br>`searchPlaceholder: string = 'Search'`<br>`searchIcon: boolean = true`<br>`filter: boolean = true`<br>`emptyText: string \| null = null`<br>`(queryChange): string`<br>`loading: boolean = false`<br>`selectedOption: RubyPickOption<T> \| null = null`<br>`clearable: boolean = false`<br>`(scrollEnd): void` |
| `ng-template[rubyOption]` (RubyOptionTemplate) | `rubyOption: ReadonlyArray<RubyPickOption<T>> \| '' = ''` |
| `ng-template[rubySelectValue]` (RubySelectValueTemplate) | `rubySelectValue: ReadonlyArray<RubyPickOption<T>> \| '' = ''` |
| `ng-template[rubyOptionGroup]` (RubyOptionGroupTemplate) | – |
| `ng-template[rubyOptionEmpty]` (RubyOptionEmptyTemplate) | – |
<!-- api:end -->

## Options

| Option | Looks like | Use it for |
|---|---|---|
| `look="field"` (default) | A −1 field with a chevron, like a text field | Forms, dialogs, and controls on the ground |
| `look="quiet"` | No paint until hovered or open | Toolbars and other dense rows |
| `label` | A quiet name at the start of the field, the value at the end beside the chevron | A select with no label above it: sidebars, settings rows, toolbars |
| `search` | A search field on top of the list; results ranked like the combobox | Lists longer than one screen |
| `[filter]="false"` | The search text no longer ranks the list; rows keep the order of `options` | Results that a server ranks |
| `loading` | Skeleton rows in the open list; the trigger keeps its width | Options still being fetched |

- `placeholder` defaults to "Select"; `searchPlaceholder` to "Search".
- `emptyText` replaces "No results" when the search matches nothing.
- `(queryChange)` reports the search text as the user types, clears it, or closes the list.
- `search`, `searchIcon` and `placement` can start from app defaults. See
  [Component defaults](../configuration.md#component-defaults).
- `searchIcon` shows the magnifier at the start of the search field (on by default). Its icon and text line up with the option rows' icon and label columns.
- The trigger centres the selected label beside its icon. Each option can also show a trailing `hint` in the list.
- Bind `[(open)]` to open or close the list from code. Listen to `(openChange)` to track the list without setting its state.
- `clearable` (off by default) adds a clear button to the trigger once a value is picked. Delete
  or Backspace on the closed trigger clears too. The button stays out of the tab order, because
  the trigger is one focusable control.
- `readonly` shows the picked value but keeps the list closed and ignores type-ahead and clearing.
- `placement` opens the list below (`bottom-start`, the default) or above (`top-start`) the field. The list is as wide as the field, so `-start`, `-end` and centred look the same unless the field is narrower than the list.
  When you zoom in and pan, the list stays aligned with the field.

## Patterns

### Server search

Turn on `search`, listen to `(queryChange)` and set `[filter]="false"` so the list keeps the
server's order. Set `loading` while the request runs and ignore stale responses. Clearing the
field or closing the list emits an empty string. While `filter` is off, the trigger keeps the
label of the picked option when the results swap or `loading` empties them. A fresh option for
that value in `options` replaces the kept label, and a cleared or changed value forgets it. Match
object values with `compareWith`, because a server sends new objects.

```html
<ruby-select
  search
  [filter]="false"
  [options]="results()"
  [loading]="searching()"
  [(value)]="owner"
  (queryChange)="searchPeople($event)"
  aria-label="Owner"
/>
```

### A saved value and paged results

When a form loads a saved value that the first page of results does not hold, pass its option
as `selectedOption`. The trigger shows that label until `options` brings a fresh one, matched
with `compareWith`. A label the select already kept from earlier results wins over
`selectedOption`.

`(scrollEnd)` fires when the user scrolls to the last rows of the list. Append the next page to
`options`. It fires once each time the list reaches its end, and again after `options` grows.
Keep `loading` for the first page, because it swaps every row for a skeleton. A first page too
short to scroll never fires `(scrollEnd)`.

```html
<ruby-select
  search
  [filter]="false"
  [options]="people()"
  [selectedOption]="savedOwner"
  [compareWith]="sameUser"
  [(value)]="owner"
  (queryChange)="searchPeople($event)"
  (scrollEnd)="loadMorePeople()"
  aria-label="Owner"
/>
```

Combobox, multi-select (`selectedOptions`, a list) and autocomplete (`scrollEnd` only) work the
same way.

### Grouped options and custom rows

Give adjacent options a `group` string to show one heading above them. Keep values unique.
Import the templates you need from `@reazndev/ruby-ui/pickers` alongside the picker:

| Template | Replaces | Receives |
|---|---|---|
| `rubyOption` (`RubyOptionTemplate`) | Each row's icon, label and hint | The option, and `selected` |
| `rubySelectValue` (`RubySelectValueTemplate`) | The picked value on the trigger | The picked option |
| `rubyOptionGroup` (`RubyOptionGroupTemplate`) | The text of a group heading | The group name |
| `rubyOptionEmpty` (`RubyOptionEmptyTemplate`) | The "No results" line | The search text |

Pass the options to `rubyOption` or `rubySelectValue` to type the template variable. A bare
`rubyOption` still works, untyped. Keep interactive controls out of these templates: the
picker owns keyboard focus, and the trigger is one button.

```html
<ruby-select search [options]="people" [(value)]="owner" aria-label="Owner">
  <ng-template [rubySelectValue]="people" let-person>
    {{ person.label }} · {{ person.value.email }}
  </ng-template>
  <ng-template [rubyOption]="people" let-person let-picked="selected">
    <span [class.active]="picked">{{ person.label }}</span>
  </ng-template>
  <ng-template rubyOptionGroup let-team>{{ team }} team</ng-template>
  <ng-template rubyOptionEmpty let-query>Nobody called "{{ query }}"</ng-template>
</ruby-select>
```

For a description under each label, write it in the `rubyOption` row. `RubyPickOption` has no
description field: keep the extra data on the option's value and read it from `person.value`.

```html
<ng-template [rubyOption]="people" let-person>
  <span>{{ person.label }}</span>
  <small>{{ person.value.role }}</small>
</ng-template>
```

Screen readers still hear each option's group and label from the option itself, so a custom
heading or row does not change what is announced.
The row, group and empty templates work with combobox, multi-select and autocomplete too.
For the platform menu on a phone, use [a native select inside a field](field.md#patterns).

```html
<!-- Toolbar: quiet until hovered -->
<ruby-select look="quiet" [options]="statuses" [(value)]="status" aria-label="Status" />

<!-- No label above it: name it inside the field -->
<ruby-select label="Motion speed" [options]="speeds" [(value)]="speed" aria-label="Motion speed" />

<!-- Long list with a filter -->
<ruby-select search [options]="people" [(value)]="owner" placeholder="Owner" aria-label="Owner" />

<!-- Options arriving from a request -->
<ruby-select [loading]="loadingPeople()" [options]="people" placeholder="Owner" aria-label="Owner" />

<!-- Reactive form, or a signal form -->
<ruby-select [options]="statuses" formControlName="status" aria-label="Status" />
<ruby-select [options]="statuses" [formField]="issue.status" aria-label="Status" />
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-select [options]="statuses" name="status" [(ngModel)]="status" aria-label="Status" />
```

### Error state

Put the control in a [form field](form-field.md) to show a message once it has been touched or
changed. On submit, call `markAllAsTouched()` so untouched controls show theirs too.

```ts
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RubyFormFieldImports } from '@reazndev/ruby-ui/form-field';
import { RubySelect } from '@reazndev/ruby-ui/select';
// imports: [ReactiveFormsModule, RubyFormFieldImports, RubySelect]

protected readonly status = new FormControl<string | null>(null, Validators.required);
```

```html
<ruby-form-field>
  <label rubyLabel>Status</label>
  <ruby-select [formControl]="status" [options]="statuses" placeholder="Status" />
  <p rubyError="required">Pick a status.</p>
</ruby-form-field>
```

## Design advice

- Use `field` in forms and dialogs. Use `quiet` only in toolbars and other dense rows.
- Set `placeholder` to the field's name ("Status", "Owner"), so an empty trigger still reads.
- Keep option labels short. Use `hint` for quiet trailing text instead of longer labels.
- Turn on `search` when the list outgrows one screen, not by default.

## Accessibility and motion

- The select reports its disabled state to screen readers.
- In forced colors a system outline marks the edge of the trigger.
- The field keeps its focus ring while the list is open. On touchscreens the trigger has a minimum target height of 40px.
- Enter, Space, arrows, Home/End and Escape come from ng-primitives; focus returns to the trigger on
  close.
- Name the trigger with `aria-label`. With `search`, the list is named after it.
- Type letters on the closed trigger to pick the matching option. With `search`, typing opens the
  list with those letters as the query.
- With `clearable`, Delete or Backspace on the closed trigger clears the value. The clear button
  is hidden from screen readers and skipped by Tab, because a button inside the trigger would
  nest one control in another.
- The trigger's focus ring hides while the list is open; the highlighted row shows where focus is.
- Motion: the well grows out from under the trigger and slides back under it on close; rows past
  its growing edge fade instead of being cut. One highlight slides between rows; the picked row
  shows its label in bold, with no check mark. Durations follow the [global speed](../terms.md#speed-and-instant); at Instant the list appears at once.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-select-height` | Height of the trigger | `--h-md` (34px) |
| `--ruby-select-padding` | Left and right padding of the trigger | 14px left, 10px right |
| `--ruby-select-gap` | Space between the trigger's icon, value and chevron | 8px |
| `--ruby-select-radius` | Corner radius of the trigger; the G2 shape follows it | `--r` (pill) |
| `--ruby-select-font-size` | Size of the trigger's text | 14px |

Set them on one element, a container or `:root`. The list panel and its rows take the [option
list](option-list.md#restyling) variables. See [Restyling](../restyling.md).

## Gotchas

- A standalone `[(value)]` can use `undefined` for no selection. For Angular signal forms,
  initialize the model property with `null`, for example `signal({ role: null as string | null })`.
  An optional property can make `form.role` undefined, which breaks `[formField]`.
- It works with `[(value)]`, reactive and template forms, and signal forms (`[formField]`). A form
  that disables the control disables the trigger, and leaving the control marks it touched. Moving into its search field keeps it untouched.
- For object values, pass `compareWith` so a value from the form matches its option.
- The search text clears each time the list closes, and `(queryChange)` emits an empty string.
- `loading` shows fixed sample rows, so the list keeps a steady height when real options arrive.
- The list is exactly as wide as the trigger, `search` included. Give the trigger a width that fits
  the longest option; longer labels fade out at the edge.
- With no room below, the list opens upward, out from under the trigger's top half.

