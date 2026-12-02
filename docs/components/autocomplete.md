---
name: Autocomplete
group: Pickers
classes: [RuAutocomplete]
selectors: [ru-autocomplete]
showcase: /pick-autocomplete
summary: A free-text input with ranked suggestions where any typed value is valid and kept on blur
layer: −1 field, +2 suggestion panel
related: [combobox, select, search-field, tag-input]
---

# Autocomplete

A free-text field paired with a ranked suggestion list (`commandScore`). Unlike `ru-combobox`, any
text the user types is a valid value and stays in the input when the dropdown closes or blurs.

## Use it when / not when

- Use it when suggestions help speed up entry, but free-form text is allowed (cities, commands,
  search queries, custom tags).
- When the value must come from a fixed list of options, use [combobox](combobox.md) or
  [select](select.md).
- For entering multiple removable tags, use [tag-input](tag-input.md).

## Quick start

```ts
import { RuAutocomplete, ruSearch } from '@reazndev/ruby-ui';
// imports: [RuAutocomplete]
```

```html
<ru-autocomplete
  [options]="['Lisbon', 'London', 'Paris', 'Tokyo']"
  [(value)]="city"
  [icon]="ruSearch"
  placeholder="City or custom destination"
  aria-label="Destination"
/>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-autocomplete` | `options: readonly RuAutocompleteOption[] = []`<br>`[(value)]: string = ''`<br>`placeholder: string = 'Type to search'`<br>`aria-label: string \| undefined = undefined`<br>`icon: RuIconData \| null = null`<br>`disabled: boolean = false`<br>`loading: boolean = false`<br>`filter: boolean = true`<br>`openOnFocus: boolean = true`<br>`clearable: boolean = true`<br>`emptyText: string \| null = null`<br>`mark: 'none' \| 'check' = 'none'`<br>`(picked): RuPickOption<string>`<br>`(submitted): string` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
| --- | --- | --- |
| `options` | `readonly (string \| RuPickOption<string>)[]` | Plain strings or rich options with icon, hint and keywords |
| `[(value)]` | string | Free-text value; updates on every keystroke and on pick |
| `filter` | boolean (default `true`) | Rank client-side with `commandScore`; turn off for server-side filtering |
| `emptyText` | `string \| null` (default `null`) | Leave unset to hide the panel when nothing matches; pass text to show an empty row |
| `loading` | boolean | Displays skeleton rows inside the dropdown while async suggestions load |
| `clearable` | boolean (default `true`) | Shows a clear button once the field has text |

## Patterns

```html
<!-- Async / server-filtered suggestions -->
<ru-autocomplete
  [options]="results()"
  [filter]="false"
  [loading]="busy()"
  [(value)]="query"
  (submitted)="search($event)"
/>
```

## Design advice

- Leave `emptyText` unset for open-ended inputs so typing a novel value doesn't show a "No results" dead end.
- Use `mark="none"` (default) when suggestions are completions rather than a persistent selection.

## Accessibility and motion

- Built on ng-primitives' combobox with `ArrowDown` / `ArrowUp`, `Home` / `End`, `Enter` and `Escape`.
- Typing does not force-select the first suggestion, so pressing `Enter` submits the user's exact text
  while `ArrowDown` + `Enter` picks a suggestion.
- Reuses `ru-option-list`'s sliding highlight, nearest-item hover and scroll fades.

## Gotchas

- Always pass `aria-label` (or wrap inside `ru-form-field` with a label).
- `picked` emits only when selecting a suggestion; `submitted` emits on `Enter` without an active option.
