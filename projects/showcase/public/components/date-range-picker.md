---
name: Date range picker
group: Pickers
classes: [RubyDateRangePicker]
selectors: [ruby-date-range-picker]
showcase: /date-range-picker
summary: A field that opens a range calendar to pick a start and end date, with quick ranges; reach for it for reports, bookings or filters over time
layer: −1 trigger (`field`), a secondary button (`presets`), +1 popover or dialog
related: [date-picker, calendar, select]
---

# Date range picker

## Example structure

```text
div
  ruby-date-range-picker
  p
div
  ruby-date-range-picker
  p
```

A trigger that opens a range calendar: pick the start, then the end. A neutral band joins the two
ends and previews the range under the pointer. Closes once both ends are set.

At 560px wide or less, the calendar opens in a centered dialog with any quick ranges above it.
Wider screens use a popover. On short screens you can scroll inside either one.

## Use it when / not when

- Use it for a span of days: a report period, a booking, a date filter.
- One date: [date-picker](date-picker.md).
- A range shown inline on the page: [calendar](calendar.md) with `ruby-range-calendar`.
- Fixed ranges only (Last 7 days, This quarter) with no custom dates: [select](select.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyDateRangePicker } from '@reazndev/ruby-ui/pickers';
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
| `ruby-date-range-picker` | `disabled: boolean = false`<br>`(touch): void`<br>`[(start)]: Date \| undefined = undefined`<br>`[(end)]: Date \| undefined = undefined`<br>`look: 'presets' \| 'field' = 'presets'`<br>`placement: NgpPlacement = 'bottom-start'`<br>`placeholder: string = 'Pick dates'`<br>`aria-label: string \| undefined = undefined`<br>`min: Date = –`<br>`max: Date = –`<br>`dateDisabled: (date: Date) => boolean = () => false`<br>`firstDayOfWeek: number (1 Monday … 7 Sunday) = 1 (Monday, or the app's provideRuby dates or provideDatePickerConfig)`<br>`presets: readonly RubyRangePreset[] = –` |
<!-- api:end -->

## Options

| `look` | Looks like | Use it for |
|---|---|---|
| `presets` (default) | A button; the popover adds quick ranges beside the calendar | Reports and filters with common periods |
| `field` | A −1 field with a chevron, showing the range as text, in the locale's short format | A range that should read like a value in a form |

- Quick ranges: Last 7 days, Last 30 days, This month, Next 2 weeks. A preset sets both ends and closes.
- `placeholder` defaults to "Pick dates". `firstDayOfWeek` works as on the date picker, with the same app default from
  `provideRuby({ dates })` or `provideDatePickerConfig`.
- `placement` sets where the calendars open: `top`, `bottom`, `left` or `right`, plus `-start` or `-end` to align it on that side (centred without). Default `bottom-start`.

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
```

## Design advice

- Use `presets` when the common periods are known. Use `field` when the range is one value among
  several inputs.
- Keep the presets to what the product reports on. Each one is a fixed period, so do not add
  near-duplicates.

## Accessibility and motion

- The calendar starts on the first selected date. Arrow keys move focus without changing the range.
- The field centres the range beside the calendar icon. It keeps its focus ring while open and has a minimum touch target height of 40px.
- The grid and keys are the calendar's: arrows, PageUp/PageDown and Enter from ng-primitives.
- The presets form a group named "Quick ranges".
- The band previews the range while the end is open. The ends are ruby discs.
- The dialog uses the field's `aria-label` as its accessible name.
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

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyDateRangePicker } from '@reazndev/ruby-ui/pickers';
import { DatePipe } from '@angular/common';

const today = new Date();

const day = (offset: number) =>
  new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);

@Component({
  selector: 'app-example',
  imports: [RubyDateRangePicker, DatePipe],
  templateUrl: './example.html',
})
export class Example {
  protected readonly a1 = signal<Date | undefined>(undefined);
  protected readonly a2 = signal<Date | undefined>(undefined);
  protected readonly b1 = signal<Date | undefined>(day(-2));
  protected readonly b2 = signal<Date | undefined>(day(9));
}
```

```html
<div class="col">
  <ruby-date-range-picker
    [(start)]="a1"
    [(end)]="a2"
    aria-label="Dates"
  />
  <p class="note"
    >{{ (a1() | date: 'MMM d') ?? '—' }} → {{ (a2() | date: 'MMM d') ?? '—' }}</p
  >
</div>

<div class="col">
  <ruby-date-range-picker
    look="field"
    [(start)]="b1"
    [(end)]="b2"
    aria-label="Dates"
  />
  <p class="note"
    >{{ (b1() | date: 'MMM d') ?? '—' }} → {{ (b2() | date: 'MMM d') ?? '—' }}</p
  >
</div>
```
