---
name: Search field
group: Form controls
classes: [RuSearch, RuSearchClear]
selectors: [ru-field[ruSearch], button[ruSearchClear]]
showcase: /field-search
summary: A text field for finding things on the page, with a clear button and an optional keyboard shortcut
layer: −1
related: [field, form-field, kbd, combobox, command-menu, icon-button]
---

# Search field

A `ru-field` turned into an ng-primitives search: Escape and a clear button empty it, and an
optional shortcut focuses it from anywhere.

## Use it when / not when

- Use it to filter a list, table or set of cards on the page as the user types.
- A global ⌘K palette that finds actions and pages: [command-menu](command-menu.md).
- Choosing one value from a list: [combobox](combobox.md) or [select](select.md).
- Free text that is not a query: [field](field.md).

## Quick start

```ts
import { RuSearch, RuSearchClear, RuKbd, RuIcon, ruSearch } from '@reazndev/ruby-ui';
// imports: [RuSearch, RuSearchClear, RuKbd, RuIcon]
```

```html
<ru-field ruSearch="mod+k">
  <ru-icon [icon]="ruSearch" />
  <input ruInput type="search" placeholder="Search" aria-label="Search" />
  <button ruSearchClear></button>
  <ru-kbd keys="mod+k" />
</ru-field>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-field[ruSearch]` (RuSearch) | `ruSearch: string = ''` |
| `button[ruSearchClear]` (RuSearchClear) | `aria-label: string = 'Clear search'` |
<!-- api:end -->

## Options

| Piece | What it does |
|---|---|
| `ruSearch` value on `ru-field` | A shortcut such as `mod+k` that focuses and selects the input from anywhere. Bare `ruSearch` or `""`: no shortcut. |
| `<button ruSearchClear>` | The clear button. Fades in while there is text. Its `aria-label` defaults to "Clear search". |
| `<ru-kbd keys>` | The shortcut hint. Fades out once there is text, as the clear button fades in. |

## Patterns

```html
<!-- Filter a list live, bound to a FormControl -->
<ru-field ruSearch="mod+k">
  <ru-icon [icon]="ruSearch" />
  <input ruInput type="search" placeholder="Find a component" aria-label="Find a component" [formControl]="query" />
  <button ruSearchClear></button>
  <ru-kbd keys="mod+k" />
</ru-field>

<!-- Shortcut on or off from a setting -->
<ru-field [ruSearch]="useShortcut() ? 'mod+k' : ''">
  <ru-icon [icon]="ruSearch" />
  <input ruInput type="search" aria-label="Search" />
  <button ruSearchClear></button>
</ru-field>
```

## Design advice

- Put the search at the top of the list it filters, the full width of that list.
- Show the `ru-kbd` hint only where the shortcut really works; hint and shortcut go together.
- Keep the built-in clear button. Don't add a second reset control.
- Use one shortcut per page. Each search field listens on the whole document.

## Accessibility and motion

- Escape clears the text (ng-primitives). While there is text, Escape is claimed by the field, so it
  does not also close a dialog around it.
- The clear button never takes focus: pressing it keeps the caret in the input for the next query.
- Give the input a visible label or an `aria-label`; the placeholder is not a name.
- The clear button and the shortcut hint crossfade at the enter speed.

## Gotchas

- The shortcut calls `preventDefault`, so the key no longer does its browser action.
- Two search fields with the same shortcut both listen; the last one to handle the key wins.
- `ruSearch` on `ru-field` is the shortcut, not a boolean: `ruSearch="mod+k"` and bare `ruSearch`
  differ.
