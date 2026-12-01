---
name: Autocomplete
group: Pickers
classes: [RuAutocomplete]
selectors: [ru-autocomplete]
showcase: /pick-autocomplete
summary: A free-text field that suggests completions as you type; any text is a valid value
layer: −1 field, list +2
related: [combobox, search-field, tag-input, field]
---

# Autocomplete

A text field that suggests completions. Unlike the combobox, the value is the text itself: a
suggestion only fills it in, and Enter keeps what was typed unless the arrows moved onto a row.

## Use it when / not when

- Free text with likely answers: a city, an email address, a search query, a label name.
- The value must be one of a known list: [combobox](combobox.md) or [select](select.md).
- Several values: [tag input](tag-input.md) or [multi-select](multi-select.md).
- Searching a page or list as you type: [search field](search-field.md).

## Quick start

```ts
import { RuAutocomplete } from '@reazndev/ruby-ui';
// imports: [RuAutocomplete]
```

```html
<ru-autocomplete [suggestions]="cities" [(value)]="city" placeholder="City" aria-label="City" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-autocomplete` | `suggestions: readonly RuAutocompleteSuggestion[] = required`<br>`[(value)]: string = ''`<br>`placeholder: string = ''`<br>`aria-label: string \| undefined = undefined`<br>`icon: RuIconData \| null = ruSearch`<br>`disabled: boolean = false`<br>`loading: boolean = false`<br>`clearable: boolean = false`<br>`minLength: number = 1`<br>`limit: number = 8`<br>`hideExact: boolean = true`<br>`(selected): string`<br>`(committed): string` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
| --- | --- | --- |
| `suggestions` | strings or `RuPickOption<string>` | Completions; options add an icon, a hint and extra `keywords` the ranking matches |
| `minLength` | number (1) | Letters before suggestions show; 0 suggests on focus |
| `limit` | number (8) | At most this many rows |
| `hideExact` | boolean (true) | Close the list when the only match is exactly what was typed |
| `clearable` | boolean | A clear button while there is text |
| `icon` | icon or `null` | Leading icon (search by default) |
| `loading` | boolean | Skeleton rows while suggestions load |

Outputs: `selected` (a suggestion was picked) and `committed` (Enter on typed text, a pick, or blur).

## Patterns

```html
<!-- Server suggestions -->
<ru-autocomplete [suggestions]="hits()" [loading]="searching()" [(value)]="q" (valueChange)="search($event)" aria-label="Search" />
```

## Design advice

- Rank with care: the list uses the command score, so "gh" finds "Grace Hopper". Put aliases in
  `keywords` instead of the label.
- Keep the list short; it is a shortcut, not a browser.

## Accessibility and motion

- ng-primitives combobox: `aria-activedescendant`, ↑ / ↓ move, Enter picks the active row, Escape
  closes. With no active row Enter keeps the typed text and emits `committed`.
- With no match the list stays closed, so screen readers never land in an empty popup.
- Motion: the list grows from the field; the active row's highlight slides between rows.

## Gotchas

- `value` is the text. To store a picked option's value instead, listen to `selected`.
