---
name: Autocomplete
group: Form controls
classes: [RubyAutocomplete]
selectors: [ruby-autocomplete]
showcase: /autocomplete
summary: Enter free text and optionally pick a suggestion. The field keeps values outside the list.
layer: −1 tray, ground-level field
related: [field, combobox, tag-input]
---

# Autocomplete

## Example structure

```text
div
  ruby-autocomplete
  div
    span
      strong
    span
      strong
    span
      strong
```

## Use it when

Use it for a city, job title or search term when suggestions save typing. If the user must pick an existing record, use [Combobox](combobox.md). For multiple free-text values, use [Tag input](tag-input.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { rubySearch } from '@reazndev/ruby-ui/icons';
import { RubyAutocomplete } from '@reazndev/ruby-ui/pickers';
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
| `ruby-autocomplete` | `disabled: boolean = false`<br>`(touch): void`<br>`options: readonly RubyAutocompleteOption[] = []`<br>`[(value)]: string = ''`<br>`placeholder: string = 'Type to search'`<br>`aria-label: string \| undefined = undefined`<br>`icon: RubyIconData \| null = null`<br>`loading: boolean = false`<br>`filter: boolean = true`<br>`openOnFocus: boolean = true`<br>`clearable: boolean = true`<br>`emptyText: string \| null = null`<br>`(picked): RubyPickOption<string>`<br>`(submitted): string` |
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

## Accessibility and motion

Give the input a label. The list opens on focus unless you set `[openOnFocus]="false"`. Use the arrow keys to highlight a suggestion and Enter to accept it. While you compose text with an input method editor, it handles these keys. Escape and Tab preserve the text. Clear empties the field and returns focus to it.

The value and placeholder line up with the optional search icon and clear button. Suggestions expand in a tray directly below the field. Only the tray changes height, so the input and its shadow stay in place. Leave room for up to five rows. Longer lists scroll inside the tray. When you pick a suggestion, the field updates immediately and the rows fade out at their current scroll position.

The list closes when nothing matches. Set `emptyText` to show a message instead.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-autocomplete-width` | Width of the field and its suggestion tray | 280px |

Set it on one element, a container or `:root`. The field takes the [field](field.md) variables,
and the suggestion rows the [option list](option-list.md#restyling) variables. See
[Restyling](../restyling.md).

## Gotchas

- Use a unique value per suggestion. A user can keep text outside the options. Use a [combobox](combobox.md) when the result must come from the list.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyAutocomplete } from '@reazndev/ruby-ui/pickers';
import { rubySearch } from '@reazndev/ruby-ui/icons';

const CITIES = [
  'Amsterdam',
  'Barcelona',
  'Berlin',
  'Copenhagen',
  'Lisbon',
  'London',
  'Madrid',
  'Paris',
  'Stockholm',
  'Tokyo',
  'Vienna',
  'Zurich',
];

@Component({
  selector: 'app-example',
  imports: [RubyAutocomplete],
  templateUrl: './example.html',
})
export class Example {
  protected readonly cities = CITIES;
  protected readonly searchIcon = rubySearch;
  protected readonly city = signal('Lisbon');
  protected readonly picked = signal('');
  protected readonly submitted = signal('');
}
```

```html
<div class="row">
  <ruby-autocomplete
    [options]="cities"
    [(value)]="city"
    [icon]="searchIcon"
    placeholder="City or custom destination"
    aria-label="Destination city"
    (submitted)="submitted.set($event)"
    (picked)="picked.set($event.label)"
  />
  <div class="meta">
    <span
      >Value <strong>{{ city() || '—' }}</strong></span
    >
    <span
      >Last picked <strong>{{ picked() || '—' }}</strong></span
    >
    <span
      >Last submitted <strong>{{ submitted() || '—' }}</strong></span
    >
  </div>
</div>
```
