---
name: Segmented control
group: Form controls
classes: [RubySegmented]
selectors: [ruby-segmented]
showcase: /segmented-control
summary: Pick one of a few short options shown side by side, with a thumb that slides to the pick
layer: −1 (tray), +1 (thumb)
related: [toggle-group, toggle-button, tabs, radio-group, select]
---

# Segmented control

A [−1](../terms.md#layers) tray of `rubyToggle` options with one flat quiet thumb that slides to the picked option; single
choice, with form support.

Long labels fade at the trailing edge. The label keeps room above and below for accents and descenders.

## Use it when / not when

- Use it to pick exactly one of a few short options that all fit in one row: Day, Week, Month; or
  list, board and grid icons.
- Several options on at once: [toggle-group](toggle-group.md).
- A single on/off setting: [switch](switch.md). A single on/off button: [toggle-button](toggle-button.md).
- Many options, or long labels: [select](select.md).
- Switching between panels of content: [tabs](tabs.md).
- A form choice that needs a visible label per option: [radio-group](radio-group.md).

## Quick start

```ts
import { RubySegmentedImports } from '@reazndev/ruby-ui/segmented';
// imports: [RubySegmentedImports]

range: string | null = 'day';
```

```html
<ruby-segmented [(value)]="range" aria-label="Range">
  <button rubyToggle="day">Day</button>
  <button rubyToggle="week">Week</button>
  <button rubyToggle="month">Month</button>
</ruby-segmented>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-segmented` | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`[(value)]: T \| null = null` |
<!-- api:end -->

## Options

There are no variants or sizes. The tray is one control height (`--h-md`) and its options share it.

| Option content | Example | Note |
|---|---|---|
| Text | `<button rubyToggle="week">Week</button>` | Default. Labels never wrap. |
| Icon | `<button [rubyToggle]="v.value" [attr.aria-label]="v.label"><ruby-icon [icon]="v.icon" /></button>` | Icon-only options need an `aria-label`. |
| Number | `<button [rubyToggle]="15">15</button>` | `rubyToggle` takes any value of type `T`. |

- `value`: the picked option. `null` means none is picked.
- `disabled` on `ruby-segmented`: dims and locks the whole tray.
- `disabled` on one `rubyToggle`: locks that option only.
- `readonly` on `ruby-segmented`: shows the picked option, and the user cannot change it. Focus
  still moves between options, and screen readers hear read-only.

## Patterns

```ts
import { RubyIcon } from '@reazndev/ruby-ui/icons';
// imports: [RubyIcon]
```

For the icon example, add `RubyIcon` from `@reazndev/ruby-ui/icons` to the component imports.

```html
<!-- Reactive form: the picked option is the control value -->
<ruby-segmented [formControl]="range" aria-label="Range">
  <button rubyToggle="day">Day</button>
  <button rubyToggle="week">Week</button>
</ruby-segmented>

<!-- Icon-only views, each with its name -->
<ruby-segmented [(value)]="view" aria-label="View">
  @for (v of views; track v.value) {
    <button [rubyToggle]="v.value" [attr.aria-label]="v.label"><ruby-icon [icon]="v.icon" /></button>
  }
</ruby-segmented>

<!-- One option unavailable -->
<ruby-segmented [(value)]="range" aria-label="Range">
  <button rubyToggle="day">Day</button>
  <button rubyToggle="week" disabled>Week</button>
</ruby-segmented>
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-segmented name="period" [(ngModel)]="period" aria-label="Period">
  <button rubyToggle="day">Day</button>
  <button rubyToggle="week">Week</button>
</ruby-segmented>
```

### Error state

Put the control in a [form field](form-field.md) to show a message once it has been touched or
changed. On submit, call `markAllAsTouched()` so untouched controls show theirs too.

```ts
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RubyFormFieldImports } from '@reazndev/ruby-ui/form-field';
import { RubySegmentedImports } from '@reazndev/ruby-ui/segmented';
// imports: [ReactiveFormsModule, RubyFormFieldImports, RubySegmentedImports]

protected readonly billing = new FormControl<string | null>(null, Validators.required);
```

```html
<ruby-form-field>
  <ruby-segmented [formControl]="billing" aria-label="Billing">
    <button rubyToggle="month">Monthly</button>
    <button rubyToggle="year">Yearly</button>
  </ruby-segmented>
  <p rubyError="required">Pick how you want to pay.</p>
</ruby-form-field>
```

## Design advice

- Keep the options to what fits one row, with short labels. For longer lists use
  [select](select.md).
- Use it where the choice changes what is shown right away (range, view mode). For a choice that
  waits for a submit, a radio group reads better.
- Put it on ground or on a card. The tray sits one layer down, so it reads on both.
- Don't wrap a segmented control in a surface to make it stand out. It already has its own
  thumb.
- Pick one look per row: a segmented control next to buttons of other sizes looks broken.

## Accessibility and motion

- In forced colors the selected segment uses the system highlight and text colors.
- The named `radiogroup` contains one radio per option.
- Focus picks the option (radio behaviour): moving onto an option selects it. Tab lands on the
  picked option.
- The caller names the group with `aria-label` (or `aria-labelledby`) and names icon-only options.
- The nearest option is always hovered, so there are no dead zones between options.
- Labels stay still as the thumb slides to the selected option. On first layout and resize,
  the thumb moves into place immediately.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-segmented-control-height` | Height of the tray; the options fill it less 3px each side | `--h-md` (34px) |
| `--ruby-segmented-control-padding` | Left and right padding of each option | 12px |
| `--ruby-segmented-control-radius` | CSS radius of the options and sliding thumb | `--r` (pill) |
| `--ruby-segmented-control-font-size` | Option label size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `rubyToggle` only works inside `ruby-segmented` (or `ruby-toggle-group`). Anywhere else it throws, since
  it needs the group to inject.
- `value` is `null` when no option matches, so nothing shows as picked. Give it a default.
- When the row is too narrow, options shrink and long labels fade out at the end. Shorten the
  labels rather than relying on that.
