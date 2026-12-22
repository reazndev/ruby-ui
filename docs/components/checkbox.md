---
name: Checkbox
group: Form controls
classes: [RubyCheckbox]
selectors: [ruby-checkbox]
showcase: /checkbox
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
import { signal } from '@angular/core';
import { RubyCheckbox } from '@reazndev/ruby-ui/checkbox';
// imports: [RubyCheckbox]

readonly terms = signal(false);
```

```html
<ruby-checkbox [(checked)]="terms">Accept terms</ruby-checkbox>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-checkbox` | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`[(checked)]: boolean = false`<br>`[(indeterminate)]: boolean = false`<br>`required: boolean = false` |
<!-- api:end -->

## Options

| Input or model | Use |
|---|---|
| `[(checked)]` | On or off. Works with signals, reactive forms and template forms |
| `[(indeterminate)]` | The dash state: a parent with some children picked |
| `disabled` | Locks the box. A form that disables the control locks it too |
| `readonly` | Shows the value and keeps it in the form, but the user cannot change it. It stays focusable and announces read-only. Signal forms set it from the field's `readonly` state |
| `required` | Announces the requirement. Use `Validators.requiredTrue` from `@angular/forms` to reject an unchecked value. |

## Patterns

```html
<!-- Select all with partial state -->
<ruby-checkbox [checked]="all()" [indeterminate]="some()" (checkedChange)="setAll($event)">All files</ruby-checkbox>
@for (f of files; track f; let i = $index) {
  <ruby-checkbox [checked]="picked()[i]" (checkedChange)="pick(i, $event)">{{ f }}</ruby-checkbox>
}

<!-- Reactive form -->
<ruby-checkbox formControlName="news">Newsletter</ruby-checkbox>
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-checkbox name="news" [(ngModel)]="news">Newsletter</ruby-checkbox>
```

### Required checkbox with an error

A checkbox carries its own label, so put the message under it instead of using a form field.

```ts
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
// imports: [ReactiveFormsModule, RubyCheckbox]

readonly accept = new FormControl(false, { nonNullable: true, validators: Validators.requiredTrue });

submit() {
  this.accept.markAsTouched();
}
```

```html
<ruby-checkbox [formControl]="accept">Accept terms</ruby-checkbox>
@if (accept.touched && accept.invalid) {
  <p role="alert">Accept the terms to continue.</p>
}
<button type="button" (click)="submit()">Continue</button>
```

## Design advice

- Keep labels short. A long label wraps beside the box; don't put links or buttons inside it.
- Indent the children under a select-all, so the parent reads as the group.
- A checkbox that must be ticked (terms) shows a message under it on submit, so the reason is clear.
- Don't use a checkbox for an action that fires at once; that is a switch or a button.

## Accessibility and motion

- In forced colors the box keeps an outline, including when unchecked.
- The mark also appears in selectable rows. Only the standalone checkbox owns a separate focus target.
- Keyboard (Space), checked state and the mixed state for indeterminate come from ng-primitives.
- The text content is the accessible name. Don't add a `rubyLabel`; there is no label element to link.
- The whole element is the hit target, not just the box.
- The tick (and the dash) draws in as the box turns ruby. The draw scales with the [global speed](../terms.md#speed-and-instant).

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-checkbox-size` | Width and height of the box | 18px |
| `--ruby-checkbox-radius` | CSS radius of the box, also in option and selectable lists | `min(--r, size / 3)` (6px) |
| `--ruby-checkbox-gap` | Space between box and label | 10px |
| `--ruby-checkbox-font-size` | Label size | 14px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- With one-way `[checked]`, a click still toggles the box, and your value does not follow. Add
  `(checkedChange)` or use `[(checked)]`.
