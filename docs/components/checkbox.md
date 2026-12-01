---
name: Checkbox
group: Form controls
classes: [RuCheckbox]
selectors: [ru-checkbox]
showcase: /choice-checkbox
summary: A box for independent yes/no choices, multi-select from a short list, and select-all with partial state
layer: −1
related: [radio-group, switch, toggle-group, fieldset, form-field]
---

# Checkbox

A sunken box that turns ruby when checked, with a drawn check or dash; the whole element is the
control, and its text is the label.

## Use it when / not when

- Independent choices: agree to terms, pick several files, opt in to emails.
- Exactly one of several options: [radio-group](radio-group.md).
- A setting that takes effect when flipped: [switch](switch.md).
- Multi-select shown as toolbar buttons: [toggle-group](toggle-group.md).

## Quick start

```ts
import { RuCheckbox } from '@reazndev/ruby-ui';
// imports: [RuCheckbox]
```

```html
<ru-checkbox [(checked)]="terms">Accept terms</ru-checkbox>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-checkbox` | `disabled: boolean = false`<br>`[(checked)]: boolean = false`<br>`[(indeterminate)]: boolean = false`<br>`required: boolean = false` |
<!-- api:end -->

## Options

| Input or model | Use |
|---|---|
| `[(checked)]` | On or off. Works with signals, reactive forms and template forms |
| `[(indeterminate)]` | The dash state: a parent with some children picked |
| `disabled` | Locks the box. A form that disables the control locks it too |
| `required` | Passed to ng-primitives, for a box that must be ticked |

## Patterns

```html
<!-- Select all with partial state -->
<ru-checkbox [checked]="all()" [indeterminate]="some()" (checkedChange)="setAll($event)">All files</ru-checkbox>
@for (f of files; track f; let i = $index) {
  <ru-checkbox [checked]="picked()[i]" (checkedChange)="pick(i, $event)">{{ f }}</ru-checkbox>
}

<!-- Reactive form -->
<ru-checkbox formControlName="news">Newsletter</ru-checkbox>
```

## Design advice

- Keep labels short. A long label wraps beside the box; don't put links or buttons inside it.
- Indent the children under a select-all, so the parent reads as the group.
- A checkbox that must be ticked (terms) gets a form field error on submit, so the reason is shown.
- Don't use a checkbox for an action that fires at once; that is a switch or a button.

## Accessibility and motion

- Keyboard (Space), checked state and the mixed state for indeterminate come from ng-primitives.
- The text content is the accessible name. Don't add a `ruLabel`; there is no label element to link.
- The whole element is the hit target, not just the box.
- The tick (and the dash) draws in as the box turns ruby. The draw scales with the global speed.

## Gotchas

- With one-way `[checked]`, the box cannot change on its own. Add `(checkedChange)` or use `[(checked)]`.
