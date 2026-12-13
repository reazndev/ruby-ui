---
name: Option list (internal parts)
group: Pickers
classes: [RuOptionList, RuOptionContent, RuOptionEmpty, RuSegments, RuRangeBand, RuPickFloat, RuCalendarMonth, RuCalendarRow]
selectors: [ru-option-list, ru-option-content, ru-option-empty, ru-segments, ru-range-band, [ruPickFloat], ru-calendar-month, [ruCalendarRow]]
showcase: /fb-skeleton
summary: The shared list body, option row and segment parts behind the pickers; reach for them only when building a new picker on an ng-primitives primitive
layer: none (the highlight is a sunken pill with `look="thumb"`, the host sets the rest)
related: [listbox, select, combobox, time-field, calendar]
---

# Option list (internal parts)

The building blocks the pickers share: the option list with its pointer-following highlight, the
option row, the empty line, the segmented fields and the calendar month. Use the pickers first; these
are for a new picker.

## Use it when / not when

- Use it only when no picker fits and you build one on an ng-primitives listbox, select or combobox.
- A ready list: [listbox](listbox.md), [select](select.md) or [combobox](combobox.md).
- A list of rows with actions, not a pick: [list](list.md) or [selectable-list](selectable-list.md).
- A date or time: [date-picker](date-picker.md), [time-field](time-field.md).

## Quick start

```ts
import { RuOptionList, RuOptionContent, RuOptionEmpty } from '@reazndev/ruby-ui';
// imports: [RuOptionList, RuOptionContent, RuOptionEmpty]
```

```html
<ru-option-list [active]="activeId()" (activate)="activate($event)">
  <ru-option-content [option]="{ value: 'a', label: 'Option A' }" />
</ru-option-list>
```

Inside a select, the primitive owns the keyboard and the active option; see Patterns for the wiring.

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-option-list` (RuOptionList) | `active: string \| null \| undefined = null`<br>`look: 'pill' \| 'thumb' = 'pill'`<br>`multiple: boolean = false`<br>`quiet: boolean = false`<br>`rest: string \| null = null`<br>`(activate): string` |
| `ru-option-content` (RuOptionContent) | `option: RuPickOption<unknown> = required`<br>`selected: boolean = false`<br>`query: string = ''` |
| `ru-option-empty` (RuOptionEmpty) | – |
| `ru-segments` (RuSegments) | `specs: readonly RuSegmentSpec[] = required`<br>`[(values)]: (number \| null)[] = required`<br>`look: 'tint' \| 'thumb' = 'tint'`<br>`disabled: boolean = false` |
| `ru-range-band` (RuRangeBand) | – |
| `[ruPickFloat]` (RuPickFloat) | `ruPickFloat: HTMLElement \| null \| undefined = null` |
| `ru-calendar-month` (RuCalendarMonth) | `view: 'month' \| 'week' = 'month'`<br>`autofocus: boolean = false` |
| `[ruCalendarRow]` (RuCalendarRow) | – |
<!-- api:end -->

## Options

- `ru-option-list` `look`: `pill` (default) is a soft fill, for menus and popovers; `thumb` is a sunken
  pill.
- `ru-option-list` `multiple`: for lists with several picks. Picked rows share one tint behind
  them, and neighbouring picked rows fuse into one shape.
- `ru-option-list` `quiet`: hides the highlight until the pointer is inside. Pass `!focused` for a
  list in the page; a popup is always engaged.
- `ru-option-list` `rest`: the option the highlight rests on while the list is quiet.
- `ru-option-content` shows no check or box. A selected option's label turns bold; in a `multiple`
  list its row is tinted too, so nothing appears or shifts when the selection changes. `query` bolds
  the matching letters of the label.
- `ru-segments` `look`: `tint` (focused segment gets the selected tint) or `thumb` (a quiet thumb slides
  to the focused segment). It is two-way bound through `values`.

## Patterns

```ts
// Inside a select: the primitive owns the active option, the list asks it to move
// plus NgpSelectOption from 'ng-primitives/select'; state = injectSelectState<T>() as in RuSelect
activate(id: string) {
  this.state().activeDescendantManager.activateById(id, { origin: 'pointer', scroll: false });
}
```

```html
<!-- A list in the page: quiet until the pointer or focus is in it -->
<ru-option-list [quiet]="!focused()" [active]="active()" (activate)="activate($event)">…</ru-option-list>

<!-- Several picks: picked rows are tinted -->
<ru-option-list multiple [active]="active()" (activate)="activate($event)">
  <div ngpComboboxOption …><ru-option-content [option]="o" [selected]="picked.includes(o.value)" /></div>
</ru-option-list>
```

## Design advice

- Keep one highlight per list. Do not add per-row fills on top of it; for several picks, use
  `multiple`.
- Do not add a check or box to show the pick. The bold label, and the tint in a `multiple` list,
  show it without moving anything.
- Do not style the highlight yourself. It follows the pointer; a custom fill fights that.

## Accessibility and motion

- The primitive owns the keyboard, the active option and `role="option"`. Do not add key handlers to
  the list.
- A press in a gap between rows does not move focus out of the list.
- The highlight slides to the active option and follows the pointer to the nearest row, so the
  gaps between rows are never dead.
- Near the edge the list scrolls the active option clear of the fade, but not while the pointer
  is moving.

## Gotchas

- Rows must carry the primitive's option directive (`ngpSelectOption`, `ngpListboxOption` or
  `ngpComboboxOption`). A row without `role="option"` gets no pointer following.
- The `ruSkeleton` demo on the showcase adds `role="option"` by hand. Real pickers get it from
  ng-primitives; a `loading` input on the picker is the supported skeleton.
- `ruPickFloat` turns a picker's dropdown into the well that slides out from under its trigger.
  It needs `cupShape` and `ruLayer="-2"` on the `.ru-pick-surface` inside, and the picker's
  primitive must use `PICK_OFFSET` (select config) or `RU_COMBO_PROVIDERS` (combobox config), so
  the well's edge sits on the trigger's centre line.
- Not exported from the package index: `ruPickFloat` (`RuPickFloat`) and `ru-range-band`. Use them
  only inside the library.

