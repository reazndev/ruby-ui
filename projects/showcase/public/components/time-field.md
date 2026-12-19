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

## Example structure

```text
div
  ruby-time-field
  p
```

Hour and minute segments in a field, with AM/PM when `hour12` is set. Each segment is a spin button;
the value is "HH:mm" in 24-hour time, or `null` while incomplete.

## Use it when / not when

- Use it for a time of day: a start or end time, a reminder, an opening hour.
- A date: [date-picker](date-picker.md).
- A duration or quantity (minutes, hours as a number): [number-field](number-field.md).
- A small fixed set of times: [select](select.md) with the times as options.

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyTimeField } from '@reazndev/ruby-ui/pickers';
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
| `ruby-time-field` | `disabled: boolean = false`<br>`(touch): void`<br>`aria-label: string \| undefined = undefined`<br>`[(value)]: string \| null = null`<br>`hour12: boolean = false (or the app's provideRuby dates.hour12)` |
<!-- api:end -->

## Options

- `hour12`: adds an AM/PM segment and shows hours 1 to 12. The value stays 24-hour ("13:05").
  Set the app default with `provideRuby({ dates: { hour12: true } })`; `[hour12]="false"` on one
  field still wins.
- `disabled`: all segments stop taking input.
- Reactive and template forms work through `formControl` and `ngModel`.

## Patterns

```html
<!-- A start and end pair -->
<ruby-time-field [(value)]="start" aria-label="Start" />
<ruby-time-field [(value)]="end" aria-label="End" />

<!-- Form control, 12-hour -->
<ruby-time-field hour12 formControlName="start" aria-label="Start" />
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-time-field name="start" [(ngModel)]="start" aria-label="Start" />
```

## Design advice

- Each segment centres its digits beside the clock icon. Use `hour12` for audiences that read AM and PM.
- Pair start and end in a row. The field does not check that the end is after the start; do that in
  your code and show the message next to the pair.

## Accessibility and motion

- Each segment is a spin button. Arrows step and wrap; PageUp/PageDown step a tenth of the range;
  Home/End jump to the ends; digits type and the focus moves on; Backspace clears; Left and Right
  move between segments.
- The field is a group. Name it with `aria-label` on the element.
- Tap a segment to edit it. Tap the space around the segments to start with Hours.
- Moving between segments keeps the field untouched. A form reset clears partial input.
- Motion: a stepped number rolls in the direction of the step; AM/PM slides; the thumb slides to the
  focused segment.

## Gotchas

- Pass `HH:mm` or `H:mm`. The picker accepts single-digit minutes and pads them on edit.
  Times outside 00:00 to 23:59 and values containing seconds display as empty.
- Bind `[aria-label]` to a translated name. The hour and minute group stays left-to-right in RTL layouts.

- The value is a string, "HH:mm" in 24-hour time. It is `null` while any segment is empty.
- Partial input (an hour with no minutes) is kept in the segments, but the value stays `null`.
- There is no `aria-label` input; pass it as an attribute, as the showcase does.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyTimeField } from '@reazndev/ruby-ui/pickers';

@Component({
  selector: 'app-example',
  imports: [RubyTimeField],
  templateUrl: './example.html',
})
export class Example {
  protected readonly a = signal<string | null>('09:59');
}
```

```html
<div class="col">
  <ruby-time-field
    [(value)]="a"
    aria-label="Start"
  />
  <p class="note">{{ a() ?? '—' }}</p>
</div>
```
