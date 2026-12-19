---
name: Tag input
group: Form controls
classes: [RubyTagInput]
selectors: [ruby-tag-input]
showcase: /tag-input
summary: Enter a list of free-text tags as removable chips, with optional suggestions while typing
layer: −1 (field and chips)
related: [multi-select, combobox, chip, field]
---

# Tag input

## Example structure

```text
ruby-tag-input
```

A −1 field whose entries become removable chips in front of the text cursor; it takes what the user
types, and can offer known tags as suggestions.

## Use it when / not when

- Use it when the user types their own labels: tags, keywords, recipients, email addresses.
- Picking several values from a fixed list: [multi-select](multi-select.md).
- Picking one value from a list, with search: [combobox](combobox.md).
- Labels that are only shown, not edited: [chip](chip.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyTagInput } from '@reazndev/ruby-ui/extras';
// imports: [RubyTagInput]
protected readonly tags = signal(['design', 'motion']);
protected readonly known = ['angular', 'design', 'motion', 'tokens', 'a11y'];
```

```html
<ruby-tag-input [(value)]="tags" [suggestions]="known" placeholder="Add tag" aria-label="Tags" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-tag-input` | `disabled: boolean = false`<br>`(touch): void`<br>`aria-label: string \| undefined = undefined`<br>`placement: 'top' \| 'top-start' \| 'top-end' \| 'bottom' \| 'bottom-start' \| 'bottom-end' = 'bottom-start'`<br>`[(value)]: string[] = []`<br>`suggestions: readonly string[] = []`<br>`placeholder: string = 'Add tag'` |
<!-- api:end -->

## Options

There are no variants. Inputs and what the user can do:

| Input | Effect |
|---|---|
| `suggestions` | Known tags offered while typing. A tag already in `value` is left out. Empty means no dropdown at all. |
| `placeholder` | Shown while there are no tags. Default "Add tag". |
| `aria-label` | The input's accessible name. Set it; the field has no visible label. |
| `disabled` | Dims the field, and removes the chips' remove buttons. |

| Action | Result |
|---|---|
| Enter | Adds the typed text, or picks the highlighted suggestion. |
| Comma, semicolon, tab or new line | Ends the tag before it, typed or pasted. |
| Paste a list | Splits on those separators and adds each tag. |
| Backspace in an empty field | Removes the last chip. |
| Remove button on a chip | Removes that chip. |
- `placement` opens the suggestions below (`bottom-start`, the default) or above (`top-start`) the field. The list is as wide as the field, so `-start`, `-end` and centred look the same unless the field is narrower than the list.
  When you zoom in and pan, the list stays aligned with the field.

## Patterns

```html
<!-- Recipients: a specific placeholder, no suggestions -->
<ruby-tag-input [(value)]="recipients" placeholder="Add email" aria-label="Recipients" />

<!-- Suggestions switched by a setting -->
<ruby-tag-input [(value)]="tags" [suggestions]="suggest() ? known : []" aria-label="Tags" />

<!-- Read-only in a locked state -->
<ruby-tag-input [value]="tags()" disabled aria-label="Tags" />
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-tag-input name="tags" [(ngModel)]="tags" aria-label="Tags" />
```

## Design advice

- The input lines up with the chip labels. Keep tags short so more fit on each row.
- Only pass `suggestions` from a real list. Without it, the field takes free text only.
- Use a specific `placeholder` ("Add email") when the kind of tag is clear.
- Don't put commas inside a tag. A comma always ends the tag.
- Tags are stored as typed. Normalise case or format in your code if you need it.

## Accessibility and motion

- Chip labels keep their position when the entrance animation ends, even on a wrapped row.
- The disabled field keeps its tags visible and prevents removal by pointer or Backspace.
- Keyboard for the suggestion list (arrows, Enter) comes from ng-primitives' combobox in multiple
  mode. The active suggestion is the one Enter takes.
- The input needs `aria-label`. Without it, the input has no name.
- Adding and removing are announced politely ("Added design", "Removed motion").
- The field grows as tags wrap and shrinks as rows empty. Suggestions follow the field.
  New chips scale in, removed chips fold away and their neighbours slide into place.
  A tag that already exists briefly dims its chip instead of being added twice. Timings
  follow the global speed.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-tag-input-width` | Width | 320px |
| `--ruby-tag-input-height` | Height of one row; chips and text follow it | `--h-md` (34px) |
| `--ruby-tag-input-radius` | Corner radius of the field | half the height (pill) |
| `--ruby-tag-input-gap` | Space between chips | 4px |

Set them on one element, a container or `:root`. The text inside reads the [Field](field.md)
variables. See [Restyling](../restyling.md).

## Gotchas

- Pasting a list commits all new tags in one update. A single announcement gives the count. Override `tagsAdded` with `provideRubyLabels` to translate it.

- It works with `[(value)]`, reactive and template forms, and signal forms (`[formField]`). A form
  value of `null` clears it to an empty list.
- With no `suggestions`, there is no dropdown, so the "New" row for typed text never shows. Enter
  still adds the text.
- Duplicates are detected ignoring case, so "Design" and "design" are one tag.
- Blank tags are dropped, and each tag is trimmed before it is checked.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyTagInput } from '@reazndev/ruby-ui/extras';

const KNOWN = [
  'angular',
  'design',
  'motion',
  'tokens',
  'a11y',
  'icons',
  'shape',
  'docs',
  'release',
  'bug',
  'perf',
];

@Component({
  selector: 'app-example',
  imports: [RubyTagInput],
  templateUrl: './example.html',
})
export class Example {
  protected readonly known = KNOWN;
  protected readonly tags = signal(['design', 'motion']);
}
```

```html
<ruby-tag-input
  [(value)]="tags"
  [suggestions]="known"
  aria-label="Tags"
/>
```
