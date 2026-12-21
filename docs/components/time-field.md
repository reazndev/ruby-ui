---
name: Time field
group: Pickers
classes: [RubyTimeField]
selectors: [ruby-time-field]
showcase: /time-field
summary: Hour and minute segments for a time of day, typed or stepped with the arrow keys; reach for it when the time is the value
layer: −1 field, +1 thumb that slides to the focused segment
related: [date-picker, number-field, segmented-control]
---

# Time field

Hour and minute segments in a field, with seconds when `seconds` is set and the day period (AM/PM)
when `hour12` is set. Each segment is a spin button; the value is "HH:mm" (or "HH:mm:ss") in 24-hour
time, or `null` while incomplete.

## Use it when / not when

- Use it for a time of day: a start or end time, a reminder, an opening hour.
- A date: [date-picker](date-picker.md).
- A duration or quantity (minutes, hours as a number): [number-field](number-field.md).
- A small fixed set of times: [select](select.md) with the times as options.

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyTimeField } from '@reazndev/ruby-ui/time-field';
// imports: [RubyTimeField]

start = signal<string | null>(null);
```

```html
<ruby-time-field [(value)]="start" aria-label="Start time" />
<ruby-time-field hour12 [(value)]="start" aria-label="Start time" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-time-field` | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`aria-label: string \| undefined = undefined`<br>`[(value)]: string \| null = null`<br>`hour12: boolean = false (or the app's provideRuby dates.hour12)`<br>`seconds: boolean = false`<br>`min: string = –`<br>`max: string = –`<br>`minuteStep: number = 1`<br>`clearable: boolean = false`<br>from primitive: id |
<!-- api:end -->

## Options

- `hour12`: adds a day period segment and shows hours 1 to 12. The value stays 24-hour ("13:05").
  The day period uses the locale's names and order, such as "오후" before the hours in Korean.
  Set the app default with `provideRuby({ dates: { hour12: true } })`; `[hour12]="false"` on one
  field still wins.
- `seconds`: adds a seconds segment. The value becomes "HH:mm:ss".
- `min` and `max`: the earliest and latest time, as "HH:mm" or "HH:mm:ss". A time outside them
  leaves the value `null`, as an incomplete one does.
- `minuteStep`: what the arrow keys step the minutes by, such as 15. They land on its multiples
  ("09:07" steps up to "09:15"). Typed minutes stay exact.
- `clearable`: a button at the end of the field that empties every segment. It fades in once there
  is something to clear.
- `id`: the id of the field. Inside a [form field](form-field.md), the label and the error messages
  link to it.
- `disabled`: all segments stop taking input.
- Reactive and template forms work through `formControl` and `ngModel`.

## Patterns

```html
<!-- A start and end pair -->
<ruby-time-field [(value)]="start" aria-label="Start" />
<ruby-time-field [(value)]="end" aria-label="End" />

<!-- Form control, 12-hour -->
<ruby-time-field hour12 formControlName="start" aria-label="Start" />

<!-- Office hours in quarter-hour steps -->
<ruby-time-field min="09:00" max="17:30" minuteStep="15" clearable [(value)]="slot" aria-label="Slot" />

<!-- With a label and an error -->
<ruby-form-field>
  <label rubyLabel>Start</label>
  <ruby-time-field formControlName="start" />
  <p rubyError="required">Pick a start time.</p>
</ruby-form-field>
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-time-field name="start" [(ngModel)]="start" aria-label="Start" />
```

## Design advice

- Each segment centres its digits beside the clock icon. Use `hour12` for audiences that read AM and PM.
- Set `minuteStep` to the grid your calendar books in, so the arrows never land between slots.
- Pair start and end in a row. The field does not check that the end is after the start; do that in
  your code and show the message next to the pair.

## Accessibility and motion

- Each segment is a spin button. Arrows step and wrap; PageUp/PageDown step a tenth of the range;
  Home/End jump to the ends; digits type and the focus moves on (a lone 0 becomes 1 on a 12-hour clock); Backspace clears; Left and Right
  move between segments.
- The field is a group. Name it with `aria-label` on the element, or with a `rubyLabel` in a form
  field, which also links the help text and errors through `aria-describedby`.
- The clear button is named "Clear" and returns focus to the hours. While there is nothing to clear
  it is hidden from assistive tech and out of the tab order.
- Tap a segment to edit it. Tap the space around the segments to start with Hours.
- Moving between segments keeps the field untouched. A form reset clears partial input.
- Motion: a stepped number rolls in the direction of the step; AM/PM slides; the thumb slides to the
  focused segment.

## Gotchas

- Pass `HH:mm`, `H:mm` or `HH:mm:ss`. The field accepts single-digit parts and pads them on edit.
  Times outside 00:00 to 23:59:59 display as empty. Without `seconds`, a value's seconds are
  dropped on the next edit.
- Bind `[aria-label]` to a translated name. The hour and minute group stays left-to-right in RTL layouts.

- The value is a string, "HH:mm" (or "HH:mm:ss") in 24-hour time. It is `null` while any segment
  is empty or the time is outside `min` and `max`.
- Partial input (an hour with no minutes) is kept in the segments, but the value stays `null`.
- There is no `aria-label` input; pass it as an attribute, as the showcase does.

