---
name: Calendar
group: Pickers
classes: [RubyCalendar, RubyRangeCalendar]
selectors: [ruby-calendar, ruby-range-calendar]
showcase: /calendar
summary: A month or week grid for picking one date, or a start and end date; reach for it when the date is the whole question, inline or in a popover
layer: −1 card (none when `bare`)
related: [date-picker, date-range-picker, time-field, segmented-control]
---

# Calendar

## Example structure

```text
div
  ruby-calendar
  p
div
  ruby-calendar
  p
```

A month grid on the ng-primitives date picker: one date, a week strip, or a start and end with a
range band. Use it directly on a page, or inside a popover or dialog with `bare`.

## Use it when / not when

- Use it when the calendar itself is the content: a scheduling view, a date filter, a booking grid.
- A date field that opens a calendar: [date-picker](date-picker.md).
- A start and end in a field: [date-range-picker](date-range-picker.md).
- A time of day, not a date: [time-field](time-field.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyCalendarImports } from '@reazndev/ruby-ui/pickers';
// imports: [RubyCalendarImports]

due = signal<Date | undefined>(undefined);
from = signal<Date | undefined>(undefined);
to = signal<Date | undefined>(undefined);
```

```html
<ruby-calendar [(date)]="due" />
<ruby-calendar view="week" [(date)]="due" />
<ruby-range-calendar [(startDate)]="from" [(endDate)]="to" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-calendar` (RubyCalendar) | `view: 'month' \| 'week' = 'month'`<br>`bare: boolean = false`<br>`autofocus: boolean = false`<br>from primitive: date, min, max, disabled, dateDisabled, focusedDate, firstDayOfWeek<br>`(dateChange): T \| undefined`<br>`(focusedDateChange): T` |
| `ruby-range-calendar` (RubyRangeCalendar) | `bare: boolean = false`<br>`autofocus: boolean = false`<br>from primitive: startDate, endDate, min, max, disabled, dateDisabled, focusedDate, firstDayOfWeek<br>`(startDateChange): T \| undefined`<br>`(endDateChange): T \| undefined`<br>`(focusedDateChange): T` |
<!-- api:end -->

## Options

| Option | Effect |
|---|---|
| `view="month"` (default) | The whole month |
| `view="week"` | One week at a time, with previous and next week buttons; for tight space |
| `bare` | No card; for a calendar inside a popover or dialog |
| `autofocus` | Focuses the picked (or focused) day when it opens; use in popovers and dialogs |
| `firstDayOfWeek` | Number, 1 (Monday) to 7 (Sunday). Default Monday, or the app's `provideRuby({ dates: { firstDayOfWeek } })`; `provideDatePickerConfig` wins over it |
| `min`, `max`, `disabled` | Bounds and a disabled state (from the primitive) |
| `dateDisabled` | A function that returns true for days to block |

`ruby-range-calendar` has `bare` and `autofocus` only. Its ends are ruby discs, like primary buttons, joined by a neutral band in the secondary button fill. Week rows that share a column join into one shape.

## Patterns

```ts
// Workdays only
isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;
```

```html
<ruby-calendar [dateDisabled]="isWeekend" [min]="today" [(date)]="workday" />

<!-- Sunday-first, for a region that starts the week on Sunday -->
<ruby-calendar [firstDayOfWeek]="7" [(date)]="due" />
```

## Design advice

- Use the month view by default. Use the week strip only where a month would not fit.
- The picked day is a ruby disc; today is marked with a dot. Do not add a second highlight.
- Inside a popover, use `bare`: the popover already provides the +1 surface.
- Set `firstDayOfWeek` only when the audience needs it; the default is Monday.

## Accessibility and motion

- The dates stay aligned when the new grid finishes sliding into view.
- When a picker opens the calendar, `autofocus` puts focus on the selected day or today if the field is empty.
- The grid follows the ARIA date grid pattern: arrows, Home/End, PageUp/PageDown and Enter from
  ng-primitives.
- Buttons are named "Previous month", "Next month", "Previous week" and "Next week".
- The weekday row is hidden from assistive tech. Each day button carries its date.
- The number stays centered as the day button shrinks on hover and press.
- Motion: a month or week slides in the direction of travel with a motion blur. Under reduced motion
  it is instant. The ruby disc springs in only on the day the user picks, not when a month swap shows
  a day that was already picked.
- The range band previews the range to the day under the pointer while the end is open.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-calendar-day-size` | Day size. Narrow dialogs shrink the days to fit seven columns. | 34px (40px in a picker dialog), times `--density` |
| `--ruby-calendar-font-size` | Size of the day numbers | 13px |
| `--ruby-calendar-padding` | Padding of the card | 12px (10px at the bottom) |
| `--ruby-calendar-radius` | Corner radius of the card; the G2 shape follows it | `--r-card` (20px) |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Day numbers follow Angular's `LOCALE_ID`. In RTL, the previous and next arrows point in the reading direction.

- Import `provideDatePickerConfig` from `ng-primitives/date-picker` to set the first day of the week for the app.

- `firstDayOfWeek` is a number, not a weekday name. `7` is Sunday.
- `ruby-range-calendar` takes `startDate` and `endDate`. The date range picker uses `start` and `end`.
- `ruby-range-calendar` has no `view` input; the week strip is for the single-date calendar only.
- The calendar is a card. Put it on the ground or in a dialog, not on another card.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyCalendarImports } from '@reazndev/ruby-ui/pickers';
import { DatePipe } from '@angular/common';

const today = new Date();

const day = (offset: number) =>
  new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);

@Component({
  selector: 'app-example',
  imports: [RubyCalendarImports, DatePipe],
  templateUrl: './example.html',
})
export class Example {
  protected readonly month = signal<Date | undefined>(day(2));
  protected readonly week = signal<Date | undefined>(day(1));
}
```

```html
<div class="col">
  <ruby-calendar [(date)]="month" />
  <p class="note">{{ month() | date: 'mediumDate' }}</p>
</div>

<div class="col">
  <ruby-calendar
    view="week"
    [(date)]="week"
  />
  <p class="note">{{ week() | date: 'mediumDate' }}</p>
</div>
```
