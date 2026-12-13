---
name: Combobox
group: Pickers
classes: [RuCombobox]
selectors: [ru-combobox]
showcase: /pick-combobox
summary: A text field with a suggestion list that narrows as you type, for picking one value from a long list; reach for it when names must be searched
layer: −1 field, −2 suggestion well that slides out from under it
related: [select, multi-select, listbox, chip]
---

# Combobox

A text field with a filtered list of suggestions, on the ng-primitives combobox. Suggestions are
ranked with cmdk's command score, so "gh" finds "Grace Hopper", and the matching letters are bold.

## Use it when / not when

- Use it to pick one value from a long list where typing is faster than scrolling: people, repos,
  accounts.
- A short fixed list: [select](select.md) or [listbox](listbox.md).
- Several values: [multi-select](multi-select.md).
- A date: [date-picker](date-picker.md).

## Quick start

```ts
import { RuCombobox, RuPickOption } from '@reazndev/ruby-ui';
// imports: [RuCombobox]

people: RuPickOption<string>[] = [
  { value: 'grace-hopper', label: 'Grace Hopper', keywords: ['gh', 'compiler'] },
  { value: 'ada-lovelace', label: 'Ada Lovelace' },
];
owner = signal<string | undefined>(undefined);
```

```html
<ru-combobox [options]="people" [(value)]="owner" placeholder="Assign to" aria-label="Owner" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-combobox` | `options: readonly RuPickOption<T>[] = required`<br>`[(value)]: T \| undefined = undefined`<br>`placeholder: string = 'Search'`<br>`aria-label: string \| undefined = undefined`<br>`disabled: boolean = false`<br>`loading: boolean = false` |
<!-- api:end -->

## Options

There is one look. Behaviour is set by inputs:

- `placeholder` (default "Search"): say what to type, as a verb or noun ("Assign to").
- `aria-label`: the field's name; there is no default, so always pass it.
- `loading`: skeleton rows in the list while suggestions are fetched.
- `disabled`: no typing and no list.

## Patterns

```html
<!-- Assignee picker -->
<ru-combobox [options]="people" [(value)]="owner" placeholder="Assign to" aria-label="Owner" />

<!-- Remote results: show skeleton rows while the request runs -->
<ru-combobox [options]="results()" [loading]="searching()" placeholder="Search people" aria-label="Owner" />
```

## Design advice

- Use a combobox when the user knows what they are looking for. For a short static list, a select
  is faster to scan.
- Add `keywords` for aliases and old names the label does not contain ("gh" for Grace Hopper).
- Keep the picked label as the field's text: after a pick the field shows it, so the user sees the
  value without opening the list.
- The field is a −1 well. It reads on the ground and in a card.

## Accessibility and motion

- Arrows, Home/End, Enter and Escape come from ng-primitives. The chevron button is out of the tab
  order and labelled "Show suggestions".
- While typing, the best match is active, so Enter picks it. With no match, Enter does nothing.
- Focusing the field selects its text, so typing replaces the picked label.
- No match shows "No results" as a status message.
- The field's focus ring hides while the list is open; the highlighted suggestion shows where
  focus is.
- Motion: the suggestions are a sunken well as wide as the field that grows out from under it
  (upward when there is no room below) and slides back on close. The highlight slides between
  suggestions; matching letters are bold. Durations follow the global speed.

## Gotchas

- The value changes only on a pick. Typing alone does not set `value`.
- When the list closes without a pick, the field goes back to the picked label and the query clears.
- Without `aria-label` the field has no accessible name.
- Pass labels as data. The list ranks on `label` and `keywords`; `hint` is not searched.

