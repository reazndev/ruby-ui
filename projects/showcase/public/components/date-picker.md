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

## Example structure

```text
div
  ruby-date-picker
  p
div
  ruby-date-picker
  p
```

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
import { signal } from '@angular/core';
import { RubyDatePicker } from '@reazndev/ruby-ui/pickers';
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
| `ruby-date-picker` | `disabled: boolean = false`<br>`(touch): void`<br>`[(date)]: Date \| undefined = undefined`<br>`look: 'presets' \| 'field' \| 'segments' = 'presets'`<br>`placement: NgpPlacement = –`<br>`placeholder: string = 'Pick a date'`<br>`aria-label: string \| undefined = undefined`<br>`min: Date = –`<br>`max: Date = –`<br>`dateDisabled: (date: Date) => boolean = () => false`<br>`firstDayOfWeek: number (1 Monday … 7 Sunday) = 1 (Monday, or the app's provideRuby dates or provideDatePickerConfig)`<br>`presets: readonly RubyDatePreset[] = –` |
<!-- api:end -->

## Options

| `look` | Looks like | Use it for |
|---|---|---|
| `presets` (default) | A button with the date text; the popover adds Today, Tomorrow, Next week and No date | Due dates and other common picks |
| `field` | A −1 field with a chevron, showing the date as text | A date that should read like a value in a row of inputs |
| `segments` | Day, month and year typed in place, with a calendar button at the end | Users who type dates, or dates far from today |

- `placeholder` defaults to "Pick a date". `aria-label` names the trigger.
- `firstDayOfWeek` is 1 (Monday) to 7 (Sunday). Default Monday, or the app's `provideRuby({ dates: { firstDayOfWeek } })`; `provideDatePickerConfig` wins over it.
- `placement` sets where the calendar opens: `top`, `bottom`, `left` or `right`, plus `-start` or `-end` to align it on that side (centred without). Unset, it opens below, lined up with the calendar button in `segments` and with the start otherwise.

## Patterns

Set `min` and `max` to inclusive local dates. Use `[dateDisabled]="closed"` with a function
such as `closed = (date: Date) => date.getDay() === 0` to exclude Sundays.
Pass `[presets]="shortcuts"` with an array of `{ label, date }` objects to replace the built-in
shortcuts. Presets respect the calendar limits. The same limits apply to dates typed with `look="segments"`. A blocked date leaves the value empty.

```html
<!-- Reactive form -->
<ruby-date-picker formControlName="due" aria-label="Due date" />

<!-- Week starts on Sunday -->
<ruby-date-picker [firstDayOfWeek]="7" [(date)]="start" aria-label="Start date" />

<!-- Read-only -->
<ruby-date-picker [disabled]="true" [(date)]="signedOn" aria-label="Signed on" />
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-date-picker name="due" [(ngModel)]="due" aria-label="Due" />
```

## Design advice

- Use `presets` for scheduling, where the common answers are today, tomorrow or next week.
- Use `field` in a form row next to other fields, so the date reads like the others.
- Use `segments` when users know the date already, such as a birth date.
- Set `placeholder` to what is missing ("Due date"), not to instructions.

## Accessibility and motion

- The field trigger has a minimum touch target height of 40px, including when it opens a sheet.
- The popover is the calendar: arrows, PageUp/PageDown and Enter pick a day, as on the calendar.
- In the segmented layout, `aria-label` names the group and identifies its calendar button.
  Moving between segments or into the calendar keeps the field untouched. Reset clears partial dates.
- The calendar opens focused on the picked day. Picking a day or a preset closes the popover and
  returns focus to the trigger.
- Segments are spin buttons: arrows step and wrap, digits type and move on, Backspace clears,
  Left and Right move between them.
- Under 560px the trigger opens a bottom sheet instead of a popover, labelled with `aria-label`.
- In the `field` look, the date and icon share a vertical centre and scale together on hover and press. The popover opens
  from the trigger. The month slides in the direction of travel.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-date-picker-height` | Height of the trigger | `--h-md` (34px) |
| `--ruby-date-picker-padding` | Left and right padding of the trigger | 12px left, 14px right |
| `--ruby-date-picker-gap` | Space between the trigger's icon, value and chevron | 8px |
| `--ruby-date-picker-radius` | Corner radius of the trigger; the G2 shape follows it | `--r` (pill) |
| `--ruby-date-picker-font-size` | Size of the trigger's text | 14px |
| `--ruby-date-picker-width` | Width of the trigger | 220px |

Set them on one element, a container or `:root`. The date range picker reads the same variables, and
the days take the [calendar](calendar.md#restyling) variables. See [Restyling](../restyling.md).

## Gotchas

- Import `provideDatePickerConfig` from `ng-primitives/date-picker` to set the first day of the week for the app.

- In `segments`, a date is set only when day, month and year are all there and valid. Editing a
  segment while a date is set clears the value until the date is complete again.
- Use `Date | undefined` with `[(date)]`. For an Angular signal form, start with a nullable
  field such as `signal({ due: null as Date | null })`. Use a date value when saving.
- Form writes accept ISO dates. A date without a time uses local midnight.
  An invalid date leaves the field empty.
- The default first day comes from `provideRuby({ dates })` or `provideDatePickerConfig`, which the
  calendars respect too. `provideDatePickerConfig` wins.
- Under 560px the bottom sheet replaces the popover, so the picker behaves differently on phones; test there.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyDatePicker } from '@reazndev/ruby-ui/pickers';
import { DatePipe } from '@angular/common';

const today = new Date();

@Component({
  selector: 'app-example',
  imports: [RubyDatePicker, DatePipe],
  templateUrl: './example.html',
})
export class Example {
  protected readonly a = signal<Date | undefined>(undefined);
  protected readonly b = signal<Date | undefined>(
    new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3),
  );
}
```

```html
<div class="col">
  <ruby-date-picker
    [(date)]="a"
    placeholder="Due date"
    aria-label="Due date"
  />
  <p class="note">{{ (a() | date: 'mediumDate') ?? '—' }}</p>
</div>

<div class="col">
  <ruby-date-picker
    look="field"
    [(date)]="b"
    aria-label="Due date"
  />
  <p class="note">{{ b() | date: 'mediumDate' }}</p>
</div>
```
