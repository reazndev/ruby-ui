---
name: Segmented control
group: Form controls
classes: [RuSegmented]
selectors: [ru-segmented]
showcase: /choice-segmented
summary: Pick one of a few short options shown side by side, with a thumb that springs to the pick
layer: −1 (tray), +1 (thumb)
related: [toggle-group, toggle-button, tabs, radio-group, select]
---

# Segmented control

A −1 tray of `ruToggle` options with one raised thumb that slides to the picked option; single
choice, with form support.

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
import { RuSegmented, RuToggle } from '@reazndev/ruby-ui';
// imports: [RuSegmented, RuToggle]
```

```html
<ru-segmented [(value)]="range" aria-label="Range">
  <button ruToggle="day">Day</button>
  <button ruToggle="week">Week</button>
  <button ruToggle="month">Month</button>
</ru-segmented>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-segmented` | `disabled: boolean = false`<br>`[(value)]: T \| null = null` |
<!-- api:end -->

## Options

There are no variants or sizes. The tray is one control height (`--h-md`) and its options share it.

| Option content | Example | Note |
|---|---|---|
| Text | `<button ruToggle="week">Week</button>` | Default. Labels never wrap. |
| Icon | `<button [ruToggle]="v.value" [attr.aria-label]="v.label"><ru-icon [icon]="v.icon" /></button>` | Icon-only options need an `aria-label`. |
| Number | `<button [ruToggle]="15">15</button>` | `ruToggle` takes any value of type `T`. |

- `value`: the picked option. `null` means none is picked.
- `disabled` on `ru-segmented`: dims and locks the whole tray.
- `disabled` on one `ruToggle`: locks that option only.

## Patterns

```html
<!-- Reactive form: the picked option is the control value -->
<ru-segmented [formControl]="range" aria-label="Range">
  <button ruToggle="day">Day</button>
  <button ruToggle="week">Week</button>
</ru-segmented>

<!-- Icon-only views, each with its name -->
<ru-segmented [(value)]="view" aria-label="View">
  @for (v of views; track v.value) {
    <button [ruToggle]="v.value" [attr.aria-label]="v.label"><ru-icon [icon]="v.icon" /></button>
  }
</ru-segmented>

<!-- One option unavailable -->
<ru-segmented [(value)]="range" aria-label="Range">
  <button ruToggle="day">Day</button>
  <button ruToggle="week" disabled>Week</button>
</ru-segmented>
```

## Design advice

- Keep the options to what fits one row, with short labels. For longer lists use
  [select](select.md).
- Use it where the choice changes what is shown right away (range, view mode). For a choice that
  waits for a submit, a radio group reads better.
- Put it on ground or on a card. The tray sits one layer down, so it reads on both.
- Don't wrap a segmented control in a raised surface to make it stand out. It already has its own
  thumb.
- Pick one look per row: a segmented control next to buttons of other sizes looks broken.

## Accessibility and motion

- Radio-group semantics, arrow-key roving focus and ARIA come from ng-primitives' toggle group in
  single mode. Nothing to add.
- Focus picks the option (radio behaviour): moving onto an option selects it. Tab lands on the
  picked option.
- The caller names the group with `aria-label` (or `aria-labelledby`) and names icon-only options.
- The nearest option is always hovered, so there are no dead zones between options.
- Motion: the thumb springs to the picked option (the shared sliding indicator). It snaps without
  animation on first layout and on resize. All timings follow the global speed.

## Gotchas

- `ruToggle` only works inside `ru-segmented` (or `ru-toggle-group`). Anywhere else it throws, since
  it needs the group to inject.
- `value` is `null` when no option matches, so nothing shows as picked. Give it a default.
- When the row is too narrow, options give up their padding first and then clip. Shorten the
  labels rather than relying on that.
