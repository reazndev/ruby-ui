---
name: Date picker
group: Pickers
classes: [RubyDatePicker]
selectors: [ruby-date-picker]
showcase: /date-picker
summary: A field that opens a calendar in a popover to pick one date, with quick presets; reach for it for a due date or birthday in a form
layer: −1 trigger (`field`, `segments`), a secondary button (`presets`), +1 popover
related: [calendar, date-range-picker, time-field, select]
---

# Date picker

A trigger that opens a calendar in a popover, or in a bottom sheet on narrow screens, to pick one
date. It works in reactive and template forms.

On short screens the calendar scrolls inside the popover.

## Use it when / not when

- Use it for one date in a form, toolbar or row of settings: due date, start date, birthday.
- A calendar that stays on the page: [calendar](calendar.md).
- A start and end date: [date-range-picker](date-range-picker.md).
- A time of day: [time-field](time-field.md).

## Quick start

```ts
import { RubyDatePicker } from '@reazndev/ruby-ui';
// imports: [RubyDatePicker]

due = signal<Date | undefined>(undefined);
```

```html
<ruby-date-picker [(date)]="due" placeholder="Due date" aria-label="Due date" />
<ruby-date-picker look="segments" [(date)]="due" aria-label="Due date" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-date-picker` | `disabled: boolean = false`<br>`(touch): void`<br>`[(date)]: Date \| undefined = undefined`<br>`look: 'presets' \| 'field' \| 'segments' = 'presets'`<br>`placeholder: string = 'Pick a date'`<br>`aria-label: string \| undefined = undefined`<br>`firstDayOfWeek: number (1 Monday … 7 Sunday) = 1 (Monday, or the app's provideDatePickerConfig)` |
<!-- api:end -->

## Options

| `look` | Looks like | Use it for |
|---|---|---|
| `presets` (default) | A button with the date text; the popover adds Today, Tomorrow, Next week and No date | Due dates and other common picks |
| `field` | A −1 field with a chevron, showing the date as text | A date that should read like a value in a row of inputs |
| `segments` | Day, month and year typed in place, with a calendar button at the end | Users who type dates, or dates far from today |

- `placeholder` defaults to "Pick a date". `aria-label` names the trigger.
- `firstDayOfWeek` is 1 (Monday) to 7 (Sunday). Default Monday, or the app's `provideDatePickerConfig`.

## Patterns

```html
<!-- Reactive form -->
<ruby-date-picker formControlName="due" aria-label="Due date" />

<!-- Week starts on Sunday -->
<ruby-date-picker [firstDayOfWeek]="7" [(date)]="start" aria-label="Start date" />

<!-- Read-only -->
<ruby-date-picker [disabled]="true" [(date)]="signedOn" aria-label="Signed on" />
```

## Design advice

- Use `presets` for scheduling, where the common answers are today, tomorrow or next week.
- Use `field` in a form row next to other fields, so the date reads like the others.
- Use `segments` when users know the date already, such as a birth date.
- Set `placeholder` to what is missing ("Due date"), not to instructions.

## Accessibility and motion

- The field trigger has a minimum touch target height of 40px, including when it opens a sheet.
- The popover is the calendar: arrows, PageUp/PageDown and Enter pick a day, as on the calendar.
- The calendar opens focused on the picked day. Picking a day or a preset closes the popover and
  returns focus to the trigger.
- Segments are spin buttons: arrows step and wrap, digits type and move on, Backspace clears,
  Left and Right move between them.
- Under 560px the trigger opens a bottom sheet instead of a popover, labelled with `aria-label`.
- In the `field` look, the date and icon share a vertical centre and scale together on hover and press. The popover opens
  from the trigger. The month slides in the direction of travel.

## Gotchas

- In `segments`, a date is set only when day, month and year are all there and valid. Editing a
  segment while a date is set clears the value until the date is complete again.
- The value is a `Date` or `undefined`. Empty is `undefined`, not `null`.
- The default first day comes from `provideDatePickerConfig`, which the calendars respect.
- Under 560px the bottom sheet replaces the popover, so the picker behaves differently on phones; test there.

