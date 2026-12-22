---
name: Autocomplete
group: Form controls
classes: [RubyAutocomplete, RubyOptionTemplate, RubyOptionGroupTemplate, RubyOptionEmptyTemplate]
selectors: [ruby-autocomplete, ng-template[rubyOption], ng-template[rubyOptionGroup], ng-template[rubyOptionEmpty]]
showcase: /autocomplete
summary: Enter free text and optionally pick a suggestion. The field keeps values outside the list.
layer: −1 tray, ground-level field
related: [field, combobox, tag-input]
---

# Autocomplete

## Use it when

Use it for a city, job title or search term when suggestions save typing. If the user must pick an existing record, use [Combobox](combobox.md). For multiple free-text values, use [Tag input](tag-input.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { rubySearch } from '@reazndev/ruby-ui/icons';
import { RubyAutocomplete } from '@reazndev/ruby-ui/autocomplete';
// imports: [RubyAutocomplete]

city = signal('Lisbon');
cities = ['Lisbon', 'London', 'Paris', 'Tokyo'];
searchIcon = rubySearch;
```

```html
<ruby-autocomplete
  [options]="cities"
  [(value)]="city"
  [icon]="searchIcon"
  aria-label="Destination city"
  placeholder="City or custom destination"
/>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-autocomplete` (RubyAutocomplete) | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`options: readonly RubyAutocompleteOption[] = []`<br>`[(value)]: string = ''`<br>`placeholder: string = 'Type to search'`<br>`aria-label: string \| undefined = undefined`<br>`icon: RubyIconData \| null = null`<br>`loading: boolean = false`<br>`filter: boolean = true`<br>`openOnFocus: boolean = true`<br>`clearable: boolean = true`<br>`emptyText: string \| null = null`<br>`[(open)]: boolean = false`<br>`(scrollEnd): void`<br>`(picked): RubyPickOption<string>`<br>`(submitted): string` |
| `ng-template[rubyOption]` (RubyOptionTemplate) | `rubyOption: ReadonlyArray<RubyPickOption<T>> \| '' = ''` |
| `ng-template[rubyOptionGroup]` (RubyOptionGroupTemplate) | – |
| `ng-template[rubyOptionEmpty]` (RubyOptionEmptyTemplate) | – |
<!-- api:end -->

## Suggestions

Each `RubyAutocompleteOption` can be a string or a `RubyPickOption<string>`. Give each suggestion a unique value. Add an icon, hint or search keywords when they help someone find the right option.

```ts
commands = [
  { value: 'deploy:production', label: 'deploy:production', hint: 'Release', keywords: ['ship'] },
  { value: 'docs:generate', label: 'docs:generate', hint: 'API' },
];
```

Typing `ship` finds `deploy:production`. Choosing it writes its value to the field and emits the full option through `(picked)`. Pressing Enter without a highlighted suggestion emits the typed string through `(submitted)`. You can bind `[(value)]` or use Angular forms.

## Remote results

Use `[filter]="false"` to preserve the server’s ranking. Set `loading` while you wait for results. The field stays editable.

```html
<ruby-autocomplete
  [options]="results()"
  [loading]="busy()"
  [filter]="false"
  [(value)]="query"
  (submitted)="search($event)"
  aria-label="Search"
/>
```

Append the next page to `options` on `(scrollEnd)`, which fires when the user scrolls to the last
suggestions. Bind `[(open)]` to open or close the suggestions from code. A request to open with
no suggestions to show sets it back to `false`.

### Required field with an error

```ts
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
// imports: [ReactiveFormsModule, RubyAutocomplete]

readonly cities = ['Lisbon', 'London', 'Paris'];
readonly city = new FormControl('', { nonNullable: true, validators: Validators.required });
```

```html
<ruby-autocomplete [options]="cities" [formControl]="city" aria-label="Destination city" />
@if (city.touched && city.invalid) {
  <p role="alert">Enter a destination.</p>
}
```

## Accessibility and motion

Give the input a label. The list opens on focus unless you set `[openOnFocus]="false"`. Use the arrow keys to highlight a suggestion and Enter to accept it. While you compose text with an input method editor, it handles these keys. Escape and Tab preserve the text. Clear empties the field and returns focus to it.

The value and placeholder line up with the optional search icon and clear button. Suggestions expand in a tray directly below the field. Only the tray changes height, so the input and its shadow stay in place. Leave room for up to five rows. Longer lists scroll inside the tray. When you pick a suggestion, the field updates immediately and the rows fade out at their current scroll position.

The list closes when nothing matches. Set `emptyText`, or add a `rubyOptionEmpty` template, to show a message instead.

`openOnFocus` and `clearable` can start from app defaults. See [Component defaults](../configuration.md#component-defaults).

Options with a `group` show a heading. The `rubyOption`, `rubyOptionGroup` and `rubyOptionEmpty` templates work as in [Select](select.md#grouped-options-and-custom-rows). A `rubyOption` row receives an option object, so read `command.value`. A string suggestion arrives as `{ value, label }`, both set to that string. Pass `RubyPickOption<string>` objects to type the row. Add `RubyOptionTemplate` from `@reazndev/ruby-ui/autocomplete` to your component's `imports`:

```html
<ruby-autocomplete [options]="commands" [(value)]="command" aria-label="Command">
  <ng-template [rubyOption]="commands" let-command let-picked="selected">
    <code [class.active]="picked">{{ command.value }}</code>
  </ng-template>
</ruby-autocomplete>
```

Each option keeps its label as its accessible name when a custom row replaces the text, for example a row with only an icon. While `loading` is on, the list shows skeleton rows instead of your template.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-autocomplete-width` | Width of the field and its suggestion tray | 280px |

Set it on one element, a container or `:root`. The field takes the [field](field.md) variables,
and the suggestion rows the [option list](option-list.md#restyling) variables. See
[Restyling](../restyling.md).

## Gotchas

- Use a unique value per suggestion. A user can keep text outside the options. Use a [combobox](combobox.md) when the result must come from the list.
