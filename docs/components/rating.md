---
name: Rating
group: Form controls
classes: [RubyRating]
selectors: [ruby-rating]
showcase: /rating
summary: Score something on a short scale drawn as a row of pills that fuse into one fill as the value grows
layer: +1 (fused fill); the empty pills are inset
related: [slider, segmented-control, toggle-group, number-field]
---

# Rating

A row of pills, the filled ones [fused](../terms.md#fused-shapes) into one [ruby](../terms.md#base-and-ruby) pill that stretches with the value; hover
previews a value, a click sets it.

## Use it when / not when

- Use it for a score the user sets on a small scale: 1 to 5, or an effort from 1 to 6.
- A value along a continuous range: [slider](slider.md).
- A choice between named options: [segmented-control](segmented-control.md).
- An exact number typed in: [number-field](number-field.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RubyRating } from '@reazndev/ruby-ui/rating';
// imports: [RubyRating, ReactiveFormsModule]
protected readonly effort = new FormControl(3, { nonNullable: true });
protected readonly score = signal(3);
```

```html
<ruby-rating [(value)]="score" aria-label="Rating" />
<ruby-rating count="6" [formControl]="effort" aria-label="Effort" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-rating` | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`[(value)]: number = 0`<br>`count: number = 5` |
<!-- api:end -->

## Options

There are no variants. The scale is set with inputs:

| Input | Default | Use |
|---|---|---|
| `count` | 5 | The number of pills, and the top value. |
| `value` | 0 | The score. `0` is unrated: no pill is filled. |
| `readonly` | false | Shows the score; the user cannot change it. Signal forms set it from the field's `readonly` state. |
| `disabled` | false | Locks and dims it. Also set by a form's disabled state. |

## Patterns

```html
<!-- Read-only average on a product card -->
<ruby-rating [value]="4" readonly aria-label="Average rating" />

<!-- Six steps, in a reactive form -->
<ruby-rating count="6" [formControl]="effort" aria-label="Effort" />

<!-- Count from state -->
<ruby-rating [(value)]="score" [count]="count()" aria-label="Score" />
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-rating name="effort" [(ngModel)]="score" aria-label="Effort" />
```

### Show an error

An unrated score is `0`, which passes `Validators.required`. Use `Validators.min(1)`.

```ts
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RubyFormFieldImports } from '@reazndev/ruby-ui/form-field';
// imports: [ReactiveFormsModule, RubyFormFieldImports, RubyRating]

protected readonly stars = new FormControl(0, { nonNullable: true, validators: Validators.min(1) });
```

```html
<ruby-form-field>
  <ruby-rating [formControl]="stars" aria-label="Rating" />
  <p rubyError="min">Pick a rating.</p>
</ruby-form-field>
```

## Design advice

- Name the scale in the label ("Effort, 1 to 6"). The pills alone don't say what the number means.
- Use the default 5 unless the copy or a known scale calls for another count.
- For a yes or no, use a [switch](switch.md) or a [toggle-button](toggle-button.md) instead.

## Accessibility and motion

- Keyboard and ARIA (the slider role) come from ng-primitives' rating. The focus ring is on the
  host.
- The component has no visible label. Pass `aria-label`, or the control is unnamed.
- Hover is a preview only. The value changes on click or on a key.
- Motion: the fused fill grows from the leading edge and eases as the value changes. On hover it pushes in a little and
  turns lighter until a value is picked. Timings follow the [global speed](../terms.md#speed-and-instant).

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-rating-pill-width` | Width of each pill | 22px |
| `--ruby-rating-pill-height` | Height of each pill | 8px |
| `--ruby-rating-radius` | Corner radius of the pills and the fill | `--r` (pill) |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `value` is a number, and `0` is "no rating", not the lowest step.
- `count` is coerced to a number, so `count="6"` works as an attribute.
