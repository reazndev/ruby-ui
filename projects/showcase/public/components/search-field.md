---
name: Search field
group: Form controls
classes: [RubySearch, RubySearchClear]
selectors: [ruby-field[rubySearch], button[rubySearchClear]]
showcase: /search-field
summary: A text field for finding things on the page, with a clear button and an optional keyboard shortcut
layer: −1
related: [field, form-field, kbd, combobox, command-menu, icon-button]
---

# Search field

## Example structure

```text
div
  div
    span
    ruby-field rubySearch
      ruby-icon
      input rubyInput
      button rubySearchClear
      ruby-kbd
  div
    span
    ruby-field rubySearch
      ruby-icon
      input rubyInput
      button rubySearchClear
      ruby-kbd
  div
    span
    ruby-field rubySearch
      ruby-icon
      input rubyInput
      button rubySearchClear
```

A `ruby-field` turned into an ng-primitives search: Escape and a clear button empty it, and an
optional shortcut focuses it from anywhere.

## Use it when / not when

- Use it to filter a list, table or set of cards on the page as the user types.
- A global ⌘K palette that finds actions and pages: [command-menu](command-menu.md).
- Choosing one value from a list: [combobox](combobox.md) or [select](select.md).
- Free text that is not a query: [field](field.md).

## Quick start

```ts
import { RubySearchImports } from '@reazndev/ruby-ui/fields';
// imports: [RubySearchImports]
```

```html
<ruby-field rubySearch="mod+k">
  <input rubyInput type="search" placeholder="Search" aria-label="Search" />
  <button rubySearchClear></button>
</ruby-field>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-field[rubySearch]` (RubySearch) | `rubySearch: string = ''` |
| `button[rubySearchClear]` (RubySearchClear) | `aria-label: string = 'Clear search'` |
<!-- api:end -->

## Options

| Piece | What it does |
|---|---|
| `rubySearch` value on `ruby-field` | A shortcut such as `mod+k` that focuses and selects the input from anywhere. Bare `rubySearch` or `""`: no shortcut. |
| `<button rubySearchClear>` | The clear button. Fades in while there is text. Its `aria-label` defaults to "Clear search". |
| `<ruby-kbd keys>` | The shortcut hint. Fades out once there is text, as the clear button fades in. |

## Patterns

```html
<!-- Filter a list live, bound to a FormControl -->
<ruby-field rubySearch="mod+k">
  <input rubyInput type="search" placeholder="Find a component" aria-label="Find a component" [formControl]="query" />
  <button rubySearchClear></button>
</ruby-field>

<!-- Shortcut on or off from a setting -->
<ruby-field [rubySearch]="useShortcut() ? 'mod+k' : ''">
  <input rubyInput type="search" aria-label="Search" />
  <button rubySearchClear></button>
</ruby-field>
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-field rubySearch>
  <input rubyInput type="search" name="query" [(ngModel)]="query" aria-label="Search" />
  <button rubySearchClear></button>
</ruby-field>
```

## Design advice

- Put the search at the top of the list it filters, the full width of that list.
- Show the `ruby-kbd` hint only where the shortcut really works; hint and shortcut go together.
- Keep the built-in clear button. Don't add a second reset control.
- Use one shortcut per page. Each search field listens on the whole document.

## Accessibility and motion

- The clear button uses the same centered icon and touch target as a small round [icon button](icon-button.md).
- Escape clears the text (ng-primitives). While there is text, Escape is claimed by the field, so it
  does not also close a dialog around it.
- The clear button never takes focus: pressing it keeps the caret in the input for the next query.
- Give the input a visible label or an `aria-label`; the placeholder is not a name.
- The clear button and the shortcut hint crossfade at the enter speed.

## Gotchas

- The shortcut calls `preventDefault`, so the key no longer does its browser action.
- Two search fields with the same shortcut both listen; the last one to handle the key wins.
- `rubySearch` on `ruby-field` is the shortcut, not a boolean: `rubySearch="mod+k"` and bare `rubySearch`
  differ.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubySearchImports, RubyKbd } from '@reazndev/ruby-ui/fields';
import { RubyIcon, rubySearch } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubySearchImports, RubyIcon, RubyKbd],
  templateUrl: './example.html',
})
export class Example {
  protected readonly rubySearch = rubySearch;
}
```

```html
<div class="states">
  <div class="state">
    <span class="cap">Empty</span>
    <ruby-field rubySearch>
      <ruby-icon [icon]="rubySearch" />
      <input
        rubyInput
        type="search"
        placeholder="Search"
        aria-label="Search"
      />
      <button rubySearchClear></button>
      <ruby-kbd keys="mod+k" />
    </ruby-field>
  </div>
  <div class="state">
    <span class="cap">Filled</span>
    <ruby-field rubySearch>
      <ruby-icon [icon]="rubySearch" />
      <input
        rubyInput
        type="search"
        value="segmented"
        aria-label="Search"
      />
      <button rubySearchClear></button>
      <ruby-kbd keys="mod+k" />
    </ruby-field>
  </div>
  <div class="state">
    <span class="cap">No shortcut</span>
    <ruby-field rubySearch>
      <ruby-icon [icon]="rubySearch" />
      <input
        rubyInput
        type="search"
        value="tabs"
        aria-label="Search"
      />
      <button rubySearchClear></button>
    </ruby-field>
  </div>
</div>
```
