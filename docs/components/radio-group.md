---
name: Radio group
group: Form controls
classes: [RubyRadioGroup, RubyRadio]
selectors: [ruby-radio-group, ruby-radio]
showcase: /radio-group
summary: A set of options where exactly one can be picked, with arrow-key focus, for choices the user should see all at once
layer: −1 (each option's well)
related: [checkbox, switch, segmented-control, select, fieldset]
---

# Radio group

A group of `ruby-radio` options with roving focus: one pick at a time, arrow keys move the pick, and
the picked [well](../terms.md#well) turns [ruby](../terms.md#base-and-ruby) with a dot that grows into place.

## Use it when / not when

- Exactly one of a few options (roughly two to six), where seeing them all helps the choice.
- Many options: [select](select.md) keeps the form short.
- Several at once: [checkbox](checkbox.md).
- A few modes shown as one compact bar: [segmented-control](segmented-control.md).
- A setting that applies at once: [switch](switch.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyRadioGroupImports } from '@reazndev/ruby-ui/radio-group';
// imports: [RubyRadioGroupImports]
protected readonly plan = signal<string | null>(null);
```

```html
<ruby-radio-group [(value)]="plan" aria-label="Plan">
  <ruby-radio value="free">Free</ruby-radio>
  <ruby-radio value="pro">Pro</ruby-radio>
</ruby-radio-group>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-radio-group` (RubyRadioGroup) | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`[(value)]: T \| null = null`<br>`orientation: NgpOrientation = 'vertical'` |
| `ruby-radio` (RubyRadio) | from primitive: value, disabled |
<!-- api:end -->

## Options

| Input | Use |
|---|---|
| `orientation`: `vertical` (default) or `horizontal` | Vertical for labels of any length. Horizontal lays options in a row and wraps; use it for two or three short options |
| `[(value)]` | The picked `ruby-radio` value. `null` for none |
| `disabled` (group) | Locks every option |
| `readonly` (group) | Shows the value and keeps it in the form, but the user cannot change it. It stays focusable and announces read-only. Signal forms set it from the field's `readonly` state. Arrow keys still move focus between options |
| `value`, `disabled` (`ruby-radio`) | One option's value, and whether that option is locked |

## Patterns

```html
<!-- Horizontal, template form: name is required by ngModel -->
<ruby-radio-group orientation="horizontal" [(ngModel)]="size" name="size" aria-label="Size">
  <ruby-radio value="s">Small</ruby-radio>
  <ruby-radio value="m">Medium</ruby-radio>
  <ruby-radio value="l">Large</ruby-radio>
</ruby-radio-group>

<!-- Reactive form -->
<ruby-radio-group formControlName="plan" aria-label="Plan">
  <ruby-radio value="free">Free</ruby-radio>
  <ruby-radio value="pro">Pro</ruby-radio>
</ruby-radio-group>

<!-- Locked option, still visible -->
<ruby-radio value="never" disabled>Never</ruby-radio>
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

### Show an error

The radios mark the group invalid once it is touched. Put the message in a form field.

```ts
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RubyFormFieldImports } from '@reazndev/ruby-ui/form-field';
// imports: [ReactiveFormsModule, RubyFormFieldImports, RubyRadioGroupImports]

protected readonly billing = new FormControl<string | null>(null, Validators.required);
```

```html
<ruby-form-field>
  <ruby-radio-group [formControl]="billing" aria-label="Billing">
    <ruby-radio value="month">Monthly</ruby-radio>
    <ruby-radio value="year">Yearly</ruby-radio>
  </ruby-radio-group>
  <p rubyError="required">Pick how you want to pay.</p>
</ruby-form-field>
```

## Design advice

- Put the default or most common option first, and preselect it when a sensible default exists.
- Label each option with what it does, not what it is called internally.
- Keep disabled options visible, so the user sees what exists and why it is unavailable.
- One group per question. Don't split one question across two groups.

## Accessibility and motion

- In forced colors the ring stays visible and the selected dot uses the system highlight color.
- Arrow keys move focus and the pick. All four arrows work in both orientations; the cross arrows
  are mapped to the group's direction.
- Give the group an `aria-label`, or wrap it in a fieldset with a legend.
- The nearest option is hovered as the pointer moves between options (no dead zones).
- The well turns ruby and the dot grows into place on pick.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-radio-group-size` | Width and height of each radio | 18px |
| `--ruby-radio-group-radius` | CSS radius of each radio | `--r` (circle) |
| `--ruby-radio-group-gap` | Space between options | 12px, horizontal 12px 20px (rows, columns) |
| `--ruby-radio-group-label-gap` | Space between radio and label | 10px |
| `--ruby-radio-group-font-size` | Label size | 14px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Values are compared as typed. `value="1"` is the string "1"; `[value]="1"` is the number.
- `ngModel` needs a `name`, as with any template-form control.
- The group sets its own vertical gap; put spacing around it, not inside.
