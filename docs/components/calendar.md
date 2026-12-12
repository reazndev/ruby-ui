---
name: Calendar
group: Pickers
classes: [RuCalendar, RuRangeCalendar]
selectors: [ru-calendar, ru-range-calendar]
showcase: /pick-calendar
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
import { RuCalendar, RuRangeCalendar } from '@reazndev/ruby-ui';
// imports: [RuCalendar, RuRangeCalendar]

due = signal<Date | undefined>(undefined);
from = signal<Date | undefined>(undefined);
to = signal<Date | undefined>(undefined);
```

```html
<ru-calendar [(date)]="due" />
<ru-calendar view="week" [(date)]="due" />
<ru-range-calendar [(startDate)]="from" [(endDate)]="to" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-calendar` (RuCalendar) | `view: 'month' \| 'week' = 'month'`<br>`bare: boolean = false`<br>`autofocus: boolean = false`<br>from primitive: date, min, max, disabled, dateDisabled, focusedDate, firstDayOfWeek |
| `ru-range-calendar` (RuRangeCalendar) | `bare: boolean = false`<br>`autofocus: boolean = false` |
<!-- api:end -->

## Options

| Option | Effect |
|---|---|
| `view="month"` (default) | The whole month |
| `view="week"` | One week at a time, with previous and next week buttons; for tight space |
| `bare` | No card; for a calendar inside a popover or sheet |
| `autofocus` | Focuses the picked (or focused) day when it opens; use in popovers and sheets |
| `firstDayOfWeek` | Number, 1 (Monday) to 7 (Sunday). Default Monday, or the app's `provideDatePickerConfig` |
| `min`, `max`, `disabled` | Bounds and a disabled state (from the primitive) |
| `dateDisabled` | A function that returns true for days to block |

`ru-range-calendar` has `bare` and `autofocus` only. Its ends are ruby discs joined by a tinted band.

## Patterns

```ts
// Workdays only
isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;
```

```html
<ru-calendar [dateDisabled]="isWeekend" [min]="today" [(date)]="workday" />

<!-- Sunday-first, for a region that starts the week on Sunday -->
<ru-calendar [firstDayOfWeek]="7" [(date)]="due" />
```

## Design advice

- Use the month view by default. Use the week strip only where a month would not fit.
- The picked day is a ruby disc; today is marked with a dot. Do not add a second highlight.
- Inside a popover, use `bare`: the popover already provides the +1 surface.
- Set `firstDayOfWeek` only when the audience needs it; the default is Monday.

## Accessibility and motion

- The grid follows the ARIA date grid pattern: arrows, Home/End, PageUp/PageDown and Enter from
  ng-primitives.
- The focused day is the picked day (or the range start), not today.
- Buttons are named "Previous month", "Next month", "Previous week" and "Next week".
- The weekday row is hidden from assistive tech; each day button carries its date.
- Motion: a month or week slides in the direction of travel with a motion blur. Under reduced motion
  it is instant. The ruby disc springs in only on the day the user picks, not when a month swap shows
  a day that was already picked.
- The range band previews the range to the day under the pointer while the end is open.

## Gotchas

- `firstDayOfWeek` is a number, not a weekday name. `7` is Sunday.
- `ru-range-calendar` takes `startDate` and `endDate`. The date range picker uses `start` and `end`.
- `ru-range-calendar` has no `view` input; the week strip is for the single-date calendar only.
- The calendar is a card. Put it on the ground or in a dialog, not on another card.

