---
name: Radio group
group: Form controls
classes: [RuRadioGroup, RuRadio]
selectors: [ru-radio-group, ru-radio]
showcase: /choice-radio
summary: A set of options where exactly one can be picked, with arrow-key focus, for choices the user should see all at once
layer: −1 (each option's well)
related: [checkbox, switch, segmented-control, select, fieldset]
---

# Radio group

A group of `ru-radio` options with roving focus: one pick at a time, arrow keys move the pick, and
the picked well turns ruby with a dot that grows into place.

## Use it when / not when

- Exactly one of a few options (roughly two to six), where seeing them all helps the choice.
- Many options: [select](select.md) keeps the form short.
- Several at once: [checkbox](checkbox.md).
- A few modes shown as one compact bar: [segmented-control](segmented-control.md).
- A setting that applies at once: [switch](switch.md).

## Quick start

```ts
import { RuRadioGroup, RuRadio } from '@reazndev/ruby-ui';
// imports: [RuRadioGroup, RuRadio]
```

```html
<ru-radio-group [(value)]="plan" aria-label="Plan">
  <ru-radio value="free">Free</ru-radio>
  <ru-radio value="pro">Pro</ru-radio>
</ru-radio-group>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-radio-group` (RuRadioGroup) | `disabled: boolean = false`<br>`[(value)]: T \| null = null`<br>`orientation: NgpOrientation = 'vertical'` |
| `ru-radio` (RuRadio) | from primitive: value, disabled |
<!-- api:end -->

## Options

| Input | Use |
|---|---|
| `orientation`: `vertical` (default) or `horizontal` | Vertical for labels of any length. Horizontal lays options in a row and wraps; use it for two or three short options |
| `[(value)]` | The picked `ru-radio` value. `null` for none |
| `disabled` (group) | Locks every option |
| `value`, `disabled` (`ru-radio`) | One option's value, and whether that option is locked |

## Patterns

```html
<!-- Horizontal, template form: name is required by ngModel -->
<ru-radio-group orientation="horizontal" [(ngModel)]="size" name="size" aria-label="Size">
  <ru-radio value="s">Small</ru-radio>
  <ru-radio value="m">Medium</ru-radio>
  <ru-radio value="l">Large</ru-radio>
</ru-radio-group>

<!-- Reactive form -->
<ru-radio-group formControlName="plan" aria-label="Plan">
  <ru-radio value="free">Free</ru-radio>
  <ru-radio value="pro">Pro</ru-radio>
</ru-radio-group>

<!-- Locked option, still visible -->
<ru-radio value="never" disabled>Never</ru-radio>
```

## Design advice

- Put the default or most common option first, and preselect it when a sensible default exists.
- Label each option with what it does, not what it is called internally.
- Keep disabled options visible, so the user sees what exists and why it is unavailable.
- One group per question. Don't split one question across two groups.

## Accessibility and motion

- Arrow keys move focus and the pick. All four arrows work in both orientations; the cross arrows
  are mapped to the group's direction.
- Give the group an `aria-label`, or wrap it in a fieldset with a legend.
- The nearest option is hovered as the pointer moves between options (no dead zones).
- The well turns ruby and the dot grows into place on pick.

## Gotchas

- Values are compared as typed. `value="1"` is the string "1"; `[value]="1"` is the number.
- `ngModel` needs a `name`, as with any template-form control.
- The group sets its own vertical gap; put spacing around it, not inside.
