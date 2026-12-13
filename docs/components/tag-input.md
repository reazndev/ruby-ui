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

A −1 field whose entries become removable chips in front of the text cursor; it takes what the user
types, and can offer known tags as suggestions.

## Use it when / not when

- Use it when the user types their own labels: tags, keywords, recipients, email addresses.
- Picking several values from a fixed list: [multi-select](multi-select.md).
- Picking one value from a list, with search: [combobox](combobox.md).
- Labels that are only shown, not edited: [chip](chip.md).

## Quick start

```ts
import { RubyTagInput } from '@reazndev/ruby-ui';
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
| `ruby-tag-input` | `aria-label: string \| undefined = undefined`<br>`disabled: boolean = false`<br>`[(value)]: string[] = []`<br>`suggestions: readonly string[] = []`<br>`placeholder: string = 'Add tag'` |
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

## Patterns

```html
<!-- Recipients: a specific placeholder, no suggestions -->
<ruby-tag-input [(value)]="recipients" placeholder="Add email" aria-label="Recipients" />

<!-- Suggestions switched by a setting -->
<ruby-tag-input [(value)]="tags" [suggestions]="suggest() ? known : []" aria-label="Tags" />

<!-- Read-only in a locked state -->
<ruby-tag-input [value]="tags()" disabled aria-label="Tags" />
```

## Design advice

- The input lines up with the chip labels. Keep tags short so more fit on each row.
- Only pass `suggestions` from a real list. Without it, the field takes free text only.
- Use a specific `placeholder` ("Add email") when the kind of tag is clear.
- Don't put commas inside a tag. A comma always ends the tag.
- Tags are stored as typed. Normalise case or format in your code if you need it.

## Accessibility and motion

- The disabled field keeps its tags visible and prevents removal by pointer or Backspace.
- Keyboard for the suggestion list (arrows, Enter) comes from ng-primitives' combobox in multiple
  mode. The active suggestion is the one Enter takes.
- The input needs `aria-label`. Without it, the input has no name.
- Adding and removing are announced politely ("Added design", "Removed motion").
- Motion: suggestions sit in a sunken well that grows out from under the field. A new chip scales
  in and removed chips play out. Other chips glide to their new places.
  A tag that already exists briefly dims its chip instead of being added twice. Timings
  follow the global speed.

## Gotchas

- It is not a form control. Bind `[(value)]`; `formControl` and `formControlName` are not
  supported.
- With no `suggestions`, there is no dropdown, so the "New" row for typed text never shows. Enter
  still adds the text.
- Duplicates are detected ignoring case, so "Design" and "design" are one tag.
- Blank tags are dropped, and each tag is trimmed before it is checked.
