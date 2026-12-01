---
name: Toggle group
group: Form controls
classes: [RuToggleGroup, RuToggle]
selectors: [ru-toggle-group, [ruToggle]]
showcase: /choice-toggle-group
summary: Turn several options on and off in one row of toggles, where picked neighbours fuse into one pill
layer: −1 (tray), +1 (fused pill)
related: [segmented-control, toggle-button, checkbox, multi-select, chip]
---

# Toggle group

A −1 tray of `ruToggle` options that holds an array of picks; picked neighbours fuse into one
raised pill that stretches and splits as they change.

## Use it when / not when

- Use it for several options on at once from a short row: text formatting (Bold, Italic), days of
  the week, quick filters.
- Exactly one option out of several: [segmented-control](segmented-control.md).
- A single on/off button: [toggle-button](toggle-button.md).
- A form list of labelled choices: [checkbox](checkbox.md).
- Choosing many values from a long list, with search: [multi-select](multi-select.md).
- Labels the user types themselves: [tag-input](tag-input.md).

## Quick start

```ts
import { RuIcon, RuToggle, RuToggleGroup, ruBold, ruItalic } from '@reazndev/ruby-ui';
// imports: [RuToggleGroup, RuToggle, RuIcon]
protected readonly marks = signal<string[]>(['bold']);
protected readonly ruBold = ruBold;
protected readonly ruItalic = ruItalic;
```

```html
<ru-toggle-group [(value)]="marks" aria-label="Format">
  <button ruToggle="bold" aria-label="Bold"><ru-icon [icon]="ruBold" /></button>
  <button ruToggle="italic" aria-label="Italic"><ru-icon [icon]="ruItalic" /></button>
</ru-toggle-group>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-toggle-group` (RuToggleGroup) | `disabled: boolean = false`<br>`[(value)]: T[] = []` |
| `[ruToggle]` as ruToggle (RuToggle) | from primitive: ruToggle, disabled |
<!-- api:end -->

## Options

There are no variants. The behaviour is fixed:

- `value`: the array of picked values. `[]` means none picked.
- A picked option can be turned off again, so the group can end up empty.
- `disabled` on `ru-toggle-group` locks the whole row. `disabled` on one `ruToggle` locks that
  option.
- Focus only moves; it does not pick. Enter or Space toggles the focused option.

| Content | When | Note |
|---|---|---|
| Text | Days, filters, labels | Default. Labels never wrap. |
| Icon | Formatting, alignment | Icon-only options need an `aria-label`. |

## Patterns

```html
<!-- Reactive form: the form value is an array -->
<ru-toggle-group [formControl]="align" aria-label="Align">
  @for (a of aligns; track a.value) {
    <button [ruToggle]="a.value" [attr.aria-label]="a.value"><ru-icon [icon]="a.icon" /></button>
  }
</ru-toggle-group>

<!-- Days, with the whole row disabled from state -->
<ru-toggle-group [(value)]="picked" [disabled]="locked()" aria-label="Days">
  @for (d of days; track d) {
    <button [ruToggle]="d.toLowerCase()">{{ d }}</button>
  }
</ru-toggle-group>

<!-- One option locked -->
<ru-toggle-group [(value)]="marks" aria-label="Format">
  <button ruToggle="bold">Bold</button>
  <button ruToggle="code" disabled>Code</button>
</ru-toggle-group>
```

## Design advice

- Keep the options that belong together in one row, and only as many as fit a toolbar row.
- Use icons with an `aria-label` for formatting; use words for days and filters.
- A toggle group and a segmented control look alike. Choose by meaning: many can be on (toggle
  group), or exactly one (segmented control).
- Changes apply as soon as an option toggles. If the result needs a confirm step, add a button
  next to the group.
- Don't mix groups of different sizes in one row.

## Accessibility and motion

- Multiple-select semantics, arrow-key roving focus and ARIA come from ng-primitives' toggle group
  in multiple mode. Nothing to add.
- The caller names the group with `aria-label` and names icon-only options.
- The nearest option is always hovered, so there are no dead zones between options.
- Motion: when an option turns on, it joins its picked neighbours in one fused pill that springs
  to shape. Turning it off splits the pill. Timings follow the global speed.

## Gotchas

- `value` is an array. A form reset or a `null` becomes `[]`, never a single value.
- `ruToggle` only works inside `ru-toggle-group` (or `ru-segmented`); elsewhere it throws.
- Focus does not select here, unlike the segmented control. Users must press Enter or Space.
