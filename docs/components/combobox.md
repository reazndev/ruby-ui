---
name: Combobox
group: Pickers
classes: [RubyCombobox, RubyOptionTemplate, RubyOptionGroupTemplate, RubyOptionEmptyTemplate]
selectors: [ruby-combobox, ng-template[rubyOption], ng-template[rubyOptionGroup], ng-template[rubyOptionEmpty]]
showcase: /combobox
summary: A text field with a suggestion list that narrows as you type, for picking one value from a long list; reach for it when names must be searched
layer: −1 field, −2 suggestion well that slides out from under it
related: [autocomplete, select, multi-select, listbox, chip]
---

# Combobox

A text field with a filtered list of suggestions, on the ng-primitives combobox. Suggestions are
ranked with cmdk's command score, so "dw" finds "Deniz Wiker", and the matching letters are bold.

## Use it when / not when

- Use it to pick one value from a long list where typing is faster than scrolling: people, repos,
  accounts.
- Free text with optional suggestions: [autocomplete](autocomplete.md).
- A short fixed list: [select](select.md) or [listbox](listbox.md).
- Several values: [multi-select](multi-select.md).
- A date: [date-picker](date-picker.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyCombobox } from '@reazndev/ruby-ui/combobox';
import { RubyPickOption } from '@reazndev/ruby-ui/pickers';
// imports: [RubyCombobox]

people: RubyPickOption<string>[] = [
  { value: 'deniz', label: 'Deniz Wiker', keywords: ['dw', 'reviewer'] },
  { value: 'tess', label: 'Tess Ruby' },
];
owner = signal<string | undefined>(undefined);
```

```html
<ruby-combobox [options]="people" [(value)]="owner" placeholder="Assign to" aria-label="Owner" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-combobox` (RubyCombobox) | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`aria-label: string \| undefined = undefined`<br>`id = uniqueId('ruby-combobox')`<br>`placement: 'top' \| 'top-start' \| 'top-end' \| 'bottom' \| 'bottom-start' \| 'bottom-end' = 'bottom-start'`<br>`emptyText: string \| null = null`<br>`filter: boolean = true`<br>`(queryChange): string`<br>`compareWith: (a: T \| undefined, b: T \| undefined) => boolean = Object.is`<br>`options: ReadonlyArray<RubyPickOption<T>> = required`<br>`[(value)]: T \| undefined = undefined`<br>`placeholder: string = 'Search'`<br>`loading: boolean = false`<br>`selectedOption: RubyPickOption<T> \| null = null`<br>`clearable: boolean = false`<br>`[(open)]: boolean = false`<br>`openOnFocus: boolean = false`<br>`searchIcon: boolean = true`<br>`createLabel: string \| ((query: string) => string) \| null = null`<br>`(create): string`<br>`(scrollEnd): void` |
| `ng-template[rubyOption]` (RubyOptionTemplate) | `rubyOption: ReadonlyArray<RubyPickOption<T>> \| '' = ''` |
| `ng-template[rubyOptionGroup]` (RubyOptionGroupTemplate) | – |
| `ng-template[rubyOptionEmpty]` (RubyOptionEmptyTemplate) | – |
<!-- api:end -->

## Options

There is one look. Behaviour is set by inputs:

- `placeholder` (default "Search"): say what to type, as a verb or noun ("Assign to").
- `aria-label`: the field's name; there is no default, so always pass it.
- `loading`: skeleton rows in the list while suggestions are fetched.
- `disabled`: no typing and no list.
- `placement` opens the list below (`bottom-start`, the default) or above (`top-start`) the field. The list is as wide as the field, so `-start`, `-end` and centred look the same unless the field is narrower than the list.
  When you zoom in and pan, the list stays aligned with the field.
- `placement` can start from an app default. See [Component defaults](../configuration.md#component-defaults).
- `clearable` (off by default) adds a clear button to the field once a value is picked.
- `openOnFocus` (off by default) opens the list when the field takes focus, including by Tab.
- `searchIcon` (on by default) shows the magnifier at the start of the field.
- Bind `[(open)]` to open or close the list from code, or to follow it.
- `readonly` shows the picked label but keeps the list closed and ignores typing and clearing.
- `selectedOption` labels a saved value that `options` does not hold yet, and `(scrollEnd)` asks
  for the next page. See [a saved value and paged results](select.md#a-saved-value-and-paged-results).

## Patterns

### Create a missing item

Set `createLabel` to add a last row that offers the typed text when no option has that label
(case is ignored, accents are not). A string shows as `Create "Acme"`; pass a function to word
the whole row. Picking the row, or pressing Enter while it is the only row, emits `(create)`
with the trimmed text. The combobox does not change `value` itself: add the option, then set
`value` or the form control.

```html
<ruby-combobox
  [options]="companies()"
  [(value)]="company"
  createLabel="Create"
  (create)="addCompany($event)"
  aria-label="Company"
/>
```

```ts
addCompany(name: string): void {
  const option = { value: slug(name), label: name };
  this.companies.update((list) => [...list, option]);
  this.company.set(option.value);
}
```

The create row always uses the default row, with a plus icon, even when a `rubyOption` template
replaces the others.

### Server search

Listen to `(queryChange)` and set `[filter]="false"` to keep server order. Set `loading` while
the request runs and ignore stale responses. Clearing the query emits an empty string.
For object values, compare stable keys with `[compareWith]="sameUser"`, where
`sameUser = (a?: User, b?: User) => a?.id === b?.id`. While `filter` is off,
the field keeps the label of the picked option when the results swap or
`loading` empties them. A fresh option for a value in `options` replaces its kept label, and a
cleared or removed value forgets it. Pass `id` for the inner input or call `focus()`
on the component to send focus there.


```html
<!-- Assignee picker -->
<ruby-combobox [options]="people" [(value)]="owner" placeholder="Assign to" aria-label="Owner" />

<!-- Remote results: show skeleton rows while the request runs -->
<ruby-combobox [options]="results()" [loading]="searching()" placeholder="Search people" aria-label="Owner" />

<!-- Reactive form, or a signal form -->
<ruby-combobox [options]="people" formControlName="owner" aria-label="Owner" />
<ruby-combobox [options]="people" [formField]="issue.owner" aria-label="Owner" />
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-combobox [options]="people" name="owner" [(ngModel)]="owner" aria-label="Owner" />
```

### Required choice with an error

```ts
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
// imports: [ReactiveFormsModule, RubyCombobox]

readonly people = [{ value: 'tess', label: 'Tess Ruby' }];
readonly assignee = new FormControl<string | null>(null, Validators.required);
```

```html
<ruby-combobox [options]="people" [formControl]="assignee" aria-label="Assignee" />
@if (assignee.touched && assignee.invalid) {
  <p role="alert">Pick an assignee.</p>
}
```

## Design advice

- Use a combobox when the user knows what they are looking for. For a short static list, a select
  is faster to scan.
- Add `keywords` for aliases and old names the label does not contain ("dw" for Deniz Wiker).
- Keep the picked label as the field's text: after a pick the field shows it, so the user sees the
  value without opening the list.
- The field is a [−1](../terms.md#layers) [well](../terms.md#well). It reads on the ground and in a card.

## Accessibility and motion

- On touchscreens the chevron has a 40px hit area. The visible field keeps its usual height.
- Arrows, Home/End, Enter and Escape come from ng-primitives. The chevron button is out of the tab
  order and labelled "Show suggestions".
- While typing, the best match is active, so Enter picks it. With no match, Enter does nothing.
- Focusing the field selects its text, so typing replaces the picked label.
- The clear button is named "Clear" and joins the tab order only while a value is picked.
- With `readonly`, the input is read-only and says so (`aria-readonly`), and the list stays closed.
- No match shows "No results" as a status message.
- The field's focus ring hides while the list is open; the highlighted suggestion shows where
  focus is.
- The suggestion list stays flush with the field as it opens below or above it. The highlight
  slides between suggestions, and the list eases to its new height as you type. Matching letters appear in bold. Durations follow the global speed.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-combobox-width` | Width of the field | 260px |

Set them on one element, a container or `:root`. The field takes the [field](field.md) variables,
and the panel and rows the [option list](option-list.md#restyling) variables. See
[Restyling](../restyling.md).

## Gotchas

- Set `emptyText` to change the message shown when there are no matches.
- Give options unique values. See [grouped options and custom rows](select.md#grouped-options-and-custom-rows)
  for the row, group heading and empty templates.
- Long labels and queries use exact, prefix, substring and ordered-letter matches to keep search responsive.
  The literal value `'all'` selects only its own row.

- It works with `[(value)]`, reactive and template forms, and signal forms (`[formField]`). A form
  value of `null` clears the field.
- The value changes only on a pick. Typing alone does not set `value`.
- When the list closes without a pick, the field goes back to the picked label and the query clears.
- Without `aria-label` the field has no accessible name.
- Pass labels as data. The list ranks on `label` and `keywords`; `hint` is not searched.

