---
name: Date range picker
group: Pickers
classes: [RubyDateRangePicker, RubyCalendarDayTemplate]
selectors: [ruby-date-range-picker, 'ng-template[rubyCalendarDay]']
showcase: /date-range-picker
summary: A field that opens a range calendar to pick a start and end date, with quick ranges; reach for it for reports, bookings or filters over time
layer: −1 trigger (`field`, `segments`), a secondary button (`presets`), +1 popover, layer 0 selected preset
related: [date-picker, calendar, select]
---

# Date range picker

A trigger that opens a range calendar: pick the start, then the end. A neutral band joins the two
ends and previews the range under the pointer. Closes once both ends are set.

In landscape the popover keeps the month controls and quick ranges in reach.

## Use it when / not when

- Use it for a span of days: a report period, a booking, a date filter.
- One date: [date-picker](date-picker.md).
- A range shown inline on the page: [calendar](calendar.md) with `ruby-range-calendar`.
- Fixed ranges only (Last 7 days, This quarter) with no custom dates: [select](select.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyDateRangePicker } from '@reazndev/ruby-ui/date-range-picker';
// imports: [RubyDateRangePicker]

from = signal<Date | undefined>(undefined);
to = signal<Date | undefined>(undefined);
```

```html
<ruby-date-range-picker [(start)]="from" [(end)]="to" aria-label="Dates" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-date-range-picker` (RubyDateRangePicker) | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`[(start)]: Date \| undefined = undefined`<br>`[(end)]: Date \| undefined = undefined`<br>`look: 'presets' \| 'field' \| 'segments' = 'presets'`<br>`placement: NgpPlacement = –`<br>`placeholder: string = 'Pick dates'`<br>`aria-label: string \| undefined = undefined`<br>`min: Date = –`<br>`max: Date = –`<br>`dateDisabled: (date: Date) => boolean = () => false`<br>`firstDayOfWeek: number (1 Monday … 7 Sunday) = 1 (Monday, or the app's provideRuby dates or provideDatePickerConfig)`<br>`displayFormat: Intl.DateTimeFormatOptions = –`<br>`clearable: boolean = false`<br>`[(open)]: boolean = false`<br>`jumps: boolean = false`<br>`months: 1 \| 2 = 1`<br>`presets: readonly RubyRangePreset[] = –` |
| `ng-template[rubyCalendarDay]` (RubyCalendarDayTemplate) | – |
<!-- api:end -->

## Options

| `look` | Looks like | Use it for |
|---|---|---|
| `presets` (default) | A button; the popover adds quick ranges beside the calendar | Reports and filters with common periods |
| `field` | A [−1 field](../terms.md#layers) with a chevron, showing the range as text, in the locale's short format | A range that should read like a value in a form |
| `segments` | Start and end typed in place as day, month and year, with a calendar button at the end | Users who type dates, or ranges far from today |

- Quick ranges: Last 7 days, Last 30 days, This month, Next 2 weeks. A preset sets both ends and closes.
- `placeholder` defaults to "Pick dates". `firstDayOfWeek` works as on the date picker, with the same app default from
  `provideRuby({ dates })` or `provideDatePickerConfig`.
- `placement` sets where the calendars open: `top`, `bottom`, `left` or `right`, plus `-start` or `-end` to align it on that side (centred without). Unset, it opens below, lined up with the calendar button in `segments` and with the start otherwise.
- `displayFormat` takes `Intl.DateTimeFormat` options for the trigger text, such as
  `{ dateStyle: 'medium' }`. Unset, it uses `provideRuby({ dates: { displayFormat } })`, else month
  and day. Two dates show as one range ("Nov 19 – 24") in the current locale.
- `clearable` adds a button at the end of the trigger that empties both ends. It fades in once a
  date is set; the trigger keeps room for it.
- `[(open)]` opens and closes the calendar from code and reports when the user opens or closes it.
- `jumps` lets the calendar title open month and year grids, as on the [calendar](calendar.md#jumping-to-a-month-or-year).
- `[months]="2"` shows two months side by side, as on the [calendar](calendar.md#two-months-side-by-side). The start and end can sit in either month. The months stack in the sheet and in a narrow popover.
- A projected `ng-template[rubyCalendarDay]` customizes the day buttons, as on the [calendar](calendar.md#custom-day-content).

## Patterns

Set `min` and `max` to inclusive local dates. Use `[dateDisabled]="closed"` with a function
such as `closed = (date: Date) => date.getDay() === 0` to exclude Sundays.
Pass `[presets]="shortcuts"` with an array of `{ label, start, end }` objects to replace the built-in
shortcuts. Presets respect the calendar limits. Both endpoints must be available. A preset with its end before its start is disabled.

```html
<!-- Filter with presets -->
<ruby-date-range-picker [(start)]="from" [(end)]="to" aria-label="Period" />

<!-- Form row, Sunday first -->
<ruby-date-range-picker look="field" [firstDayOfWeek]="7" [(start)]="from" [(end)]="to" aria-label="Stay" />

<!-- Typed, with a clear button and a medium date format -->
<ruby-date-range-picker
  look="segments"
  clearable
  [displayFormat]="{ dateStyle: 'medium' }"
  [(start)]="from"
  [(end)]="to"
  aria-label="Stay"
/>
```

In `segments`, the range is set once both ends are whole, valid dates inside the limits and the end
is not before the start. Until then the form value is `null`, and the segments keep what was typed.

### Required range with an error

```ts
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import type { RubyDateRange } from '@reazndev/ruby-ui/pickers';
// imports: [ReactiveFormsModule, RubyDateRangePicker]

readonly stay = new FormControl<RubyDateRange | null>(null, Validators.required);
```

```html
<ruby-date-range-picker [formControl]="stay" aria-label="Stay" />
@if (stay.touched && stay.invalid) {
  <p role="alert">Pick a start and an end date.</p>
}
```

## Design advice

- Use `presets` when the common periods are known. Use `field` when the range is one value among
  several inputs.
- Use `segments` when users know both dates already, such as a past trip for an expense report.
- Keep the presets to what the product reports on. Each one is a fixed period, so do not add
  near-duplicates.

## Accessibility and motion

- The calendar starts on the first selected date. Arrow keys move focus without changing the range.
- The field centres the range beside the calendar icon. It keeps its focus ring while open and has a minimum touch target height of 40px.
- The grid and keys are the calendar's: arrows, PageUp/PageDown and Enter from ng-primitives.
- The presets form a group named "Quick ranges".
- In `segments`, `aria-label` names the field, and each end is a group named "Start date" and
  "End date" with day, month and year spin buttons. Tab moves from the start to the end.
- In `segments`, the end date and the buttons move to a second row together when the field is too
  narrow for one, as on a phone.
- The segments read in the direction the locale writes a numeric date, whatever the page direction:
  left to right in Hebrew and Persian, right to left in Arabic.
- The clear button is named "Clear" and returns focus to the trigger. While there is nothing to
  clear it is hidden from assistive tech and out of the tab order.
- The band previews the range while the end is open. The ends are ruby discs.
- Under 560px the trigger opens a bottom sheet, labelled with `aria-label`.
- In the `field` look, both dates scale with the trigger on hover and press. The popover opens
  from the trigger.

## Gotchas

- Import `provideDatePickerConfig` from `ng-primitives/date-picker` to set the first day of the week for the app.

- The picker uses `start` and `end`. The inner `ruby-range-calendar` uses `startDate` and `endDate`.
- Bind `[(start)]` and `[(end)]` separately, or give the whole range one form control.
  Import `ReactiveFormsModule` and `FormControl` from `@angular/forms` and `RubyDateRange`
  from `@reazndev/ruby-ui/pickers`. Bind `[formControl]="range"` with
  `range = new FormControl<RubyDateRange | null>(null)`. The control receives `{ start, end }`
  when both dates are set and `null` when the user starts a new range.
- "Last 7 days" includes today: it runs from six days ago to today.
- Picking only the start does not close the popover; the end closes it.

