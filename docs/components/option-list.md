---
name: Option list (internal parts)
group: Pickers
classes: [RubyOptionList, RubyOptionContent, RubyOptionEmpty, RubyOptionGroup, RubySegments, RubyRangeBand, RubyPickFloat, RubyCalendarMonth, RubyCalendarRow, RubyOptionTemplate, RubyOptionGroupTemplate, RubyOptionEmptyTemplate]
selectors: [ruby-option-list, ruby-option-content, ruby-option-empty, ruby-option-group, ruby-segments, ruby-range-band, [rubyPickFloat], ruby-calendar-month, [rubyCalendarRow], ng-template[rubyOption], ng-template[rubyOptionGroup], ng-template[rubyOptionEmpty]]
showcase: /skeleton
summary: The shared list body, option row and segment parts behind the pickers; reach for them only when building a new picker on an ng-primitives primitive
layer: none (the highlight is a sunken pill with `look="thumb"`, the host sets the rest)
related: [listbox, select, autocomplete, combobox, time-field, calendar]
---

# Option list (internal parts)

The building blocks the pickers share: the option list with its pointer-following highlight, the
option row, the empty line, the segmented fields and the calendar month. Use the pickers first; these
are for a new picker.

## Use it when / not when

- Use it only when no picker fits and you build one on an ng-primitives listbox, select or combobox.
- A ready list: [listbox](listbox.md), [select](select.md) or [combobox](combobox.md).
- For rows that navigate or run actions, use [List](list.md).
- A date or time: [date-picker](date-picker.md), [time-field](time-field.md).

## Quick start

A custom select body. The primitive owns the keyboard and the active option; the list shows it and
asks the primitive to activate what the pointer is over.

```ts
import { RubyOptionListImports } from '@reazndev/ruby-ui/option-list';
import { RubyPickOption } from '@reazndev/ruby-ui/pickers';
import { input } from '@angular/core';
import { NgpSelectOption, injectSelectState } from 'ng-primitives/select';
// imports: [RubyOptionListImports, NgpSelectOption]

readonly state = injectSelectState<string>();
readonly options = input.required<readonly RubyPickOption<string>[]>();
readonly value = input<string>();

activate(id: string) {
  this.state().activeDescendantManager.activateById(id, { origin: 'pointer', scroll: false });
}
```

```html
<ruby-option-list [active]="state().activeDescendantManager.id()" (activate)="activate($event)">
  @for (o of options(); track o.value) {
    <div class="ruby-option" ngpSelectOption [ngpSelectOptionValue]="o.value">
      <ruby-option-content [option]="o" [selected]="o.value === value()" />
    </div>
  } @empty {
    <ruby-option-empty />
  }
</ruby-option-list>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-option-list` (RubyOptionList) | `active: string \| null \| undefined = null`<br>`look: 'pill' \| 'thumb' = 'pill'`<br>`multiple: boolean = false`<br>`quiet: boolean = false`<br>`rest: string \| null = null`<br>`(activate): string`<br>`(scrollEnd): void` |
| `ruby-option-content` (RubyOptionContent) | `row: RubyOptionTemplate<unknown> = –`<br>`option: RubyPickOption<unknown> = required`<br>`selected: boolean = false`<br>`query: string = ''` |
| `ruby-option-empty` (RubyOptionEmpty) | `text: string \| null = null`<br>`template: RubyOptionEmptyTemplate = –`<br>`query: string = ''` |
| `ruby-option-group` (RubyOptionGroup) | `name: string = required`<br>`template: RubyOptionGroupTemplate = –` |
| `ruby-segments` (RubySegments) | `specs: readonly RubySegmentSpec[] = required`<br>`[(values)]: Array<number \| null> = required`<br>`look: 'tint' \| 'thumb' = 'tint'`<br>`disabled: boolean = false`<br>`readonly: boolean = false` |
| `ruby-range-band` (RubyRangeBand) | `rows: readonly RubyRangeRow[] = required` |
| `[rubyPickFloat]` (RubyPickFloat) | `rubyPickFloat: HTMLElement \| null \| undefined = null` |
| `ruby-calendar-month` (RubyCalendarMonth) | `view: 'month' \| 'week' = 'month'`<br>`autofocus: boolean = false`<br>`dayTemplate: TemplateRef<RubyCalendarDayContext> = –`<br>`jumps: boolean = false` |
| `[rubyCalendarRow]` (RubyCalendarRow) | – |
| `ng-template[rubyOption]` (RubyOptionTemplate) | `rubyOption: ReadonlyArray<RubyPickOption<T>> \| '' = ''` |
| `ng-template[rubyOptionGroup]` (RubyOptionGroupTemplate) | – |
| `ng-template[rubyOptionEmpty]` (RubyOptionEmptyTemplate) | – |
<!-- api:end -->

## Options

- `ruby-option-list` `look`: `pill` (default) is a soft fill, for menus and popovers; `thumb` is a sunken
  pill.
- `ruby-option-list` `multiple`: adjacent picks share a sunken fill with `thumb` or a tint
  with `pill`.
- `ruby-option-list` `quiet`: hides the highlight until the pointer is inside. Pass `!focused` for a
  list in the page; a popup is always engaged.
- `ruby-option-list` `rest`: the option the highlight rests on while the list is quiet.
- `ruby-option-list` `(scrollEnd)`: fires when the user scrolls to the last rows, once each time
  the list reaches its end and again after it grows. The pickers pass it on as their own
  `(scrollEnd)` for paged results.
- `ruby-option-content` shows no check or box. A selected option's label turns bold; in a `multiple`
  list its row is tinted too, so nothing appears or shifts when the selection changes. `query` bolds
  the matching letters of the label.
- `ruby-segments` `look`: `tint` (focused segment gets the selected tint) or `thumb` (a quiet thumb slides
  to the focused segment). It is two-way bound through `values`.

## Patterns

Pass `text` to `ruby-option-empty` to replace the default “No results” message, or `template`
(a `RubyOptionEmptyTemplate`) and `query` for custom content. `ruby-option-group` draws a group
heading from `name`, or from a `RubyOptionGroupTemplate` passed as `template`. It is hidden from
screen readers, so give each option an `aria-label` that names its group.

```html
<!-- A list in the page: quiet until the pointer or focus is in it -->
<ruby-option-list [quiet]="!focused()" [active]="active()" (activate)="activate($event)">…</ruby-option-list>

<!-- Several picks: picked rows are tinted -->
<ruby-option-list multiple [active]="active()" (activate)="activate($event)">
  <div ngpComboboxOption …><ruby-option-content [option]="o" [selected]="picked.includes(o.value)" /></div>
</ruby-option-list>
```

## Design advice

- The row centres the label and hint alongside the icon. Keep both to one line.
- Keep one highlight per list. Do not add per-row fills on top of it; for several picks, use
  `multiple`.
- Do not add a check or box to show the pick. The bold label, and the tint in a `multiple` list,
  show it without moving anything.
- Do not style the highlight yourself. It follows the pointer; a custom fill fights that.

## Accessibility and motion

- The primitive owns the keyboard, the active option and `role="option"`. Do not add key handlers to
  the list.
- With `reposition`, the open panel follows its field as the page scrolls.
- A press in a gap between rows does not move focus out of the list.
- The highlight slides to the active option and follows the pointer to the nearest row, so the
  gaps between rows are never dead.
- Rows that slide, scroll or filter in under a resting pointer do not take the highlight from the
  keyboard. The pointer takes over when it moves.
- Near the edge the list scrolls the active option clear of the fade, but not while the pointer
  is moving.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-option-list-row-height` | Minimum height of an option row | `--h-row` (32px) |
| `--ruby-option-list-row-radius` | Corner radius of the rows and the highlight | `--row-r` (10px) |
| `--ruby-option-list-panel-padding` | Padding of the select, combobox and multi-select panel | 4px |
| `--ruby-option-list-panel-radius` | Corner radius of that panel; the G2 shape follows it | `--r-float` (14px) |

Set them on one element, a container or `:root`. The select, combobox and multi-select panels open
in an overlay, so set them on `:root` for those. See [Restyling](../restyling.md).

## Gotchas

- Custom row, group and empty templates use `RubyOptionTemplate`, `RubyOptionGroupTemplate` and
  `RubyOptionEmptyTemplate` from `@reazndev/ruby-ui/pickers`. See [Select](select.md#grouped-options-and-custom-rows).

- Rows must carry the primitive's option directive (`ngpSelectOption`, `ngpListboxOption` or
  `ngpComboboxOption`). A row without `role="option"` gets no pointer following.
- The `rubySkeleton` demo on the showcase adds `role="option"` by hand. Real pickers get it from
  ng-primitives; a `loading` input on the picker is the supported skeleton.
- `rubyPickFloat` turns a picker's dropdown into the well that slides out from under its trigger.
  It needs `cupShape` and `rubyLayer="-2"` on the `.ruby-pick-surface` inside, and the picker's
  primitive must use `PICK_OFFSET` (select config) or `RUBY_COMBO_PROVIDERS` (combobox config), so
  the well's edge sits on the trigger's centre line. Reserve the overlap and row padding before
  the overlay measures the list, even before the shape SVGs appear.
  The list can flip above or below the field. When you zoom in and pan, the list moves
  with the field, even if part of it goes off screen.
- Not exported from the package index: `rubyPickFloat` (`RubyPickFloat`) and `ruby-range-band`. Use them
  only inside the library.

