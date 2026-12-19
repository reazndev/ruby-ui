---
name: Combobox
group: Pickers
classes: [RubyCombobox]
selectors: [ruby-combobox]
showcase: /combobox
summary: A text field with a suggestion list that narrows as you type, for picking one value from a long list; reach for it when names must be searched
layer: −1 field, −2 suggestion well that slides out from under it
related: [autocomplete, select, multi-select, listbox, chip]
---

# Combobox

## Example structure

```text
div
  ruby-combobox
  p
```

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
import { RubyCombobox, RubyPickOption } from '@reazndev/ruby-ui/pickers';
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
| `ruby-combobox` | `disabled: boolean = false`<br>`(touch): void`<br>`aria-label: string \| undefined = undefined`<br>`placement: 'top' \| 'top-start' \| 'top-end' \| 'bottom' \| 'bottom-start' \| 'bottom-end' = 'bottom-start'`<br>`id = uniqueId('ruby-combobox')`<br>`emptyText: string \| null = null`<br>`filter: boolean = true`<br>`(queryChange): string`<br>`compareWith: (a: T \| undefined, b: T \| undefined) => boolean = Object.is`<br>`options: ReadonlyArray<RubyPickOption<T>> = required`<br>`[(value)]: T \| undefined = undefined`<br>`placeholder: string = 'Search'`<br>`loading: boolean = false` |
<!-- api:end -->

## Options

There is one look. Behaviour is set by inputs:

- `placeholder` (default "Search"): say what to type, as a verb or noun ("Assign to").
- `aria-label`: the field's name; there is no default, so always pass it.
- `loading`: skeleton rows in the list while suggestions are fetched.
- `disabled`: no typing and no list.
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

## Design advice

- Use a combobox when the user knows what they are looking for. For a short static list, a select
  is faster to scan.
- Add `keywords` for aliases and old names the label does not contain ("dw" for Deniz Wiker).
- Keep the picked label as the field's text: after a pick the field shows it, so the user sees the
  value without opening the list.
- The field is a −1 well. It reads on the ground and in a card.

## Accessibility and motion

- On touchscreens the chevron has a 40px hit area. The visible field keeps its usual height.
- Arrows, Home/End, Enter and Escape come from ng-primitives. The chevron button is out of the tab
  order and labelled "Show suggestions".
- While typing, the best match is active, so Enter picks it. With no match, Enter does nothing.
- Focusing the field selects its text, so typing replaces the picked label.
- No match shows "No results" as a status message.
- The field's focus ring hides while the list is open; the highlighted suggestion shows where
  focus is.
- The suggestion list stays flush with the field as it opens below or above it. The highlight
  slides between suggestions. Matching letters appear in bold. Durations follow the global speed.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-combobox-width` | Width of the field | 260px |

Set them on one element, a container or `:root`. The field takes the [field](field.md) variables,
and the panel and rows the [option list](option-list.md#restyling) variables. See
[Restyling](../restyling.md).

## Gotchas

- Set `emptyText` to change the message shown when there are no matches.
- Give options unique values. See [grouped options and custom rows](select.md#grouped-options-and-custom-rows).
- Long labels and queries use exact, prefix, substring and ordered-letter matches to keep search responsive.
  The literal value `'all'` selects only its own row.

- It works with `[(value)]`, reactive and template forms, and signal forms (`[formField]`). A form
  value of `null` clears the field.
- The value changes only on a pick. Typing alone does not set `value`.
- When the list closes without a pick, the field goes back to the picked label and the query clears.
- Without `aria-label` the field has no accessible name.
- Pass labels as data. The list ranks on `label` and `keywords`; `hint` is not searched.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyCombobox, type RubyPickOption } from '@reazndev/ruby-ui/pickers';

function person(first: string, last: string) {
  const id = first.toLowerCase();
  return {
    id,
    first,
    name: `${first} ${last}`,
    initials: first[0] + last[0],
    email: `${id}@ruby.dev`,
  };
}

const REVIEWER = person('Deniz', 'Wiker');

const OWNER = person('Tess', 'Ruby');

const GUEST = person('Jim', 'Bowman');

const TEAM = [
  OWNER,
  REVIEWER,
  GUEST,
  person('Luisa', 'Vargas'),
  person('Simon', 'Liu'),
  person('Nachiket', 'Holla'),
  person('Elli', 'Ramo'),
  person('Rasmus', 'Kristensen'),
  person('Koray', 'Çörekçi'),
  person('Florence', 'Lam'),
  person('Montserrat', 'Garrido'),
  person('Toivo', 'Laitinen'),
  person('Afet', 'Demirbaş'),
  person('Darpan', 'Fernandes'),
  person('Jade', 'Lucas'),
];

const PEOPLE: Array<RubyPickOption<string>> = TEAM.map(({ id, name }) => ({
  value: id,
  label: name,
})).sort((a, b) => a.label.localeCompare(b.label));

@Component({
  selector: 'app-example',
  imports: [RubyCombobox],
  templateUrl: './example.html',
})
export class Example {
  protected readonly people = PEOPLE;
  protected readonly owner = signal<string | undefined>(REVIEWER.id);
}
```

```html
<div class="col">
  <ruby-combobox
    [options]="people"
    [(value)]="owner"
    placeholder="Assign to"
    aria-label="Owner"
  />
  <p class="note">{{ owner() ?? '—' }}</p>
</div>
```
