---
name: Calendar
group: Pickers
classes: [RubyCalendar, RubyRangeCalendar, RubyCalendarDayTemplate]
selectors: [ruby-calendar, ruby-range-calendar, 'ng-template[rubyCalendarDay]']
showcase: /calendar
summary: A month or week grid for picking one date, or a start and end date; reach for it when the date is the whole question, inline or in a popover
layer: −1 card (none when `bare`)
related: [date-picker, date-range-picker, time-field, segmented-control]
---

# Calendar

A month grid on the ng-primitives date picker: one date, a week strip, or a start and end with a
range band. Use it directly on a page, or inside a popover or sheet with `bare`.

## Use it when / not when

- Use it when the calendar itself is the content: a scheduling view, a date filter, a booking grid.
- A date field that opens a calendar: [date-picker](date-picker.md).
- A start and end in a field: [date-range-picker](date-range-picker.md).
- A time of day, not a date: [time-field](time-field.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyCalendarImports } from '@reazndev/ruby-ui/calendar';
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
| `ruby-calendar` (RubyCalendar) | `view: 'month' \| 'week' = 'month'`<br>`bare: boolean = false`<br>`autofocus: boolean = false`<br>`dayTemplate: TemplateRef<RubyCalendarDayContext> = –`<br>`jumps: boolean = false`<br>from primitive: date, min, max, disabled, dateDisabled, focusedDate, firstDayOfWeek<br>`(dateChange): T \| undefined`<br>`(focusedDateChange): T` |
| `ruby-range-calendar` (RubyRangeCalendar) | `bare: boolean = false`<br>`autofocus: boolean = false`<br>`dayTemplate: TemplateRef<RubyCalendarDayContext> = –`<br>`jumps: boolean = false`<br>`months: 1 \| 2 = 1`<br>from primitive: startDate, endDate, min, max, disabled, dateDisabled, focusedDate, firstDayOfWeek<br>`(startDateChange): T \| undefined`<br>`(endDateChange): T \| undefined`<br>`(focusedDateChange): T` |
| `ng-template[rubyCalendarDay]` (RubyCalendarDayTemplate) | – |
<!-- api:end -->

## Options

| Option | Effect |
|---|---|
| `view="month"` (default) | The whole month |
| `view="week"` | One week at a time, with previous and next week buttons; for tight space |
| `bare` | No card; for a calendar inside a popover or sheet |
| `autofocus` | Focuses the picked (or focused) day when it opens; use in popovers and sheets |
| `firstDayOfWeek` | Number, 1 (Monday) to 7 (Sunday). Default Monday, or the app's `provideRuby({ dates: { firstDayOfWeek } })`; `provideDatePickerConfig` wins over it |
| `min`, `max`, `disabled` | Bounds and a disabled state (from the primitive) |
| `dateDisabled` | A function that returns true for days to block |
| `jumps` | The month title becomes a button that opens a month grid, then a year grid, for dates far from today |
| `dayTemplate` | Custom content for each day button; a projected `ng-template[rubyCalendarDay]` does the same |

`ruby-range-calendar` has `bare`, `autofocus`, `jumps`, `dayTemplate` and `months`, and no `view`. Its ends are ruby discs, like primary buttons, joined by a neutral band in the secondary button fill. Week rows that share a column join into one shape.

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

### Custom day content

Project an `ng-template[rubyCalendarDay]` to put your own content inside each day button, such as a
busy dot. The template gets the day as `$implicit`, plus `day` (the number in the locale's digits),
`today`, `selected`, `disabled` and `outside`. The button, its focus, keys and selection stay the
calendar's. The date pickers take the same template and pass it to their calendar.

```html
<ruby-calendar [(date)]="due">
  <ng-template rubyCalendarDay let-date let-day="day">
    {{ day }}
    @if (isBusy(date)) {
      <span class="busy-dot"></span>
    }
  </ng-template>
</ruby-calendar>
```

### Jumping to a month or year

With `jumps`, the title opens a grid of the year's months, and its title opens a list of years
(within `min` and `max`, else 100 years each side of today). Picking a year shows its months;
picking a month shows its days. Escape goes back to the days. The grids cover the days and keep
their room, so the card stays the same size. The week strip grows to a month's height while a grid is
open, and shrinks back with it.

```html
<ruby-calendar jumps [(date)]="birthday" />
```

### Two months side by side

`[months]="2"` on `ruby-range-calendar` shows two adjacent months, also across a year (December
and January). Both are live: a range can start in one month and end in the other, in either order,
and the band and its preview run across both. The previous arrow sits on the first month and the
next arrow on the second; each moves both months by one. Each month hides the days of its
neighbours, so no day shows twice. Where the row has no room for both, the months stack.

```html
<ruby-range-calendar [months]="2" [(startDate)]="from" [(endDate)]="to" />
```

## Design advice

- Use the month view by default. Use the week strip only where a month would not fit.
- The picked day is a ruby disc; today is marked with a dot. Do not add a second highlight.
- Inside a popover, use `bare`: the popover already provides the +1 surface.
- Set `firstDayOfWeek` only when the audience needs it; the default is Monday.
- Use `[months]="2"` for ranges that often cross a month, such as stays and trips. Keep one month for short ranges.
- Turn on `jumps` for dates years away, such as a birth date. Leave it off for scheduling near today.
- Keep day templates small: the number plus one mark. The button stays 34px wide.

## Accessibility and motion

- The dates stay aligned when the new grid finishes sliding into view.
- When a picker opens the calendar, `autofocus` puts focus on the selected day or today if the field is empty.
- The grid follows the ARIA date grid pattern: arrows, Home/End, PageUp/PageDown and Enter from
  ng-primitives.
- Buttons are named "Previous month", "Next month", "Previous week" and "Next week". When the
  calendar is not in the current month (or current week in the week strip), a "Today" button
  appears in the header to jump back to it.
- The weekday row is hidden from assistive tech. Each day button carries its date.
- The number stays centered as the day button shrinks on hover and press.
- The header stays put while months or weeks slide past with a directional blur. With reduced
  motion, the grid changes instantly. The ruby disc springs in only when you pick a day.
- The range band previews the range to the day under the pointer while the end is open.
- With two months, each grid is named by its own month title and keeps one tab stop. Arrow keys
  cross from one month into the other without moving the view; stepping past the last month moves
  both by one. Focus lands only in the month that holds the focused day.
- With `jumps`, the title button is named after what it shows and what it opens ("November 2026,
  Choose month"). Left and Right move through the month and year grids, Up and Down move a row,
  Home and End jump to the ends, and Escape returns to the days. Focus lands on the current month
  or year, and back on the focused day after a pick. The grids fade and scale in.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-calendar-day-size` | Width and height of a day, also in the date picker's sheet | 34px (40px in the sheet), times `--density` |
| `--ruby-calendar-font-size` | Size of the day numbers | 13px |
| `--ruby-calendar-padding` | Padding of the card | 12px (10px at the bottom) |
| `--ruby-calendar-radius` | Corner radius of the card; the G2 shape follows it | `--r-card` (20px) |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Day numbers, weekdays and titles follow the app locale: Angular's `LOCALE_ID`, or the one set with `RubyConfig.setLocale`, and change with it. In RTL, the previous and next arrows point in the reading direction.

- Import `provideDatePickerConfig` from `ng-primitives/date-picker` to set the first day of the week for the app.

- `firstDayOfWeek` is a number, not a weekday name. `7` is Sunday.
- `ruby-range-calendar` takes `startDate` and `endDate`. The date range picker uses `start` and `end`.
- `ruby-range-calendar` has no `view` input; the week strip is for the single-date calendar only.
- A range calendar shows one month. Two months side by side are not available yet.
- The calendar is a card. Put it on the ground or in a dialog, not on another card.

