---
name: Fieldset
group: Form controls
classes: [RubyFieldset]
selectors: [ruby-fieldset]
showcase: /fieldset
summary: Group related form fields under a legend and an optional hint, with spacing and type only and no border
layer: none
related: [form-field, field, section, radio-group]
---

# Fieldset

## Example structure

```text
ruby-fieldset
  ruby-form-field
    label rubyLabel
    ruby-field
      input rubyInput
  ruby-form-field
    label rubyLabel
    ruby-field
      input rubyInput
  ruby-form-field
    label rubyLabel
    ruby-number-field
```

A native `fieldset` with a visible title (the legend), an optional hint and a stack of fields;
it adds no border or surface.

## Use it when / not when

- Use it for a block of related fields with a shared topic: Billing, Profile, Shipping address.
- A single field with its label and message: [form-field](form-field.md).
- A single choice among options: [radio-group](radio-group.md).
- A titled section of a page, not of a form: [section](section.md).

## Quick start

```ts
import { RubyFieldset, RubyFormFieldImports, RubyFieldImports } from '@reazndev/ruby-ui/fields';
// imports: [RubyFieldset, RubyFormFieldImports, RubyFieldImports]
```

```html
<ruby-fieldset legend="Profile" hint="Shown on your public page.">
  <ruby-form-field>
    <label rubyLabel>Display name</label>
    <ruby-field><input rubyInput /></ruby-field>
  </ruby-form-field>
  <ruby-form-field>
    <label rubyLabel>Website</label>
    <ruby-field><input rubyInput placeholder="https://" /></ruby-field>
  </ruby-form-field>
</ruby-fieldset>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-fieldset` | `legend: string = required`<br>`hint: string = –`<br>`disabled: boolean = false` |
<!-- api:end -->

## Options

There are no variants. Three inputs:

- `legend`: the title. Required. Plain text.
- `hint`: one line under the title, linked to the group for screen readers. Leave it out for no
  line.
- `disabled`: disables every control inside, through the native fieldset.

## Patterns

```ts
import { signal } from '@angular/core';
import { RubyNumberField } from '@reazndev/ruby-ui/fields';
// imports: [RubyNumberField]

// In the component
readonly locked = signal(false);
```

```html
<!-- Billing, with a hint and a locked state -->
<ruby-fieldset legend="Billing" hint="Shown on every invoice." [disabled]="locked()">
  <ruby-form-field>
    <label rubyLabel>Company</label>
    <ruby-field><input rubyInput value="Ruby Labs" /></ruby-field>
  </ruby-form-field>
  <ruby-form-field>
    <label rubyLabel>Seats</label>
    <ruby-number-field [value]="12" [min]="1" />
  </ruby-form-field>
</ruby-fieldset>

<!-- Two groups on one form -->
<form>
  <ruby-fieldset legend="Account">…</ruby-fieldset>
  <ruby-fieldset legend="Notifications" hint="We only email on changes.">…</ruby-fieldset>
</form>
```

## Design advice

- The legend is a short noun phrase ("Billing", "Profile"), not a sentence.
- Use the hint for why the group exists. Don't repeat each field's own help text in it.
- The fieldset has no surface. On a page, it sits on the ground; in a card, it sits on the card.
  Don't add a border around it to make it stand out.
- Keep the fields in one group on one topic. A long form is several fieldsets, not one.

## Accessibility and motion

- Built on the native `fieldset` and `legend`, so screen readers announce the group title, and the
  hint is linked as its description.
- The visible title is a copy the screen reader skips, so the legend text is read once.
- `disabled` uses the native fieldset behaviour: every native control inside is disabled for the
  pointer, the keyboard and assistive tech.
- The component has no motion of its own. Disabled dims the title and hint to `--disabled-opacity`.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-fieldset-gap` | Space between the controls in the body | 16px |
| `--ruby-fieldset-title-font-size` | Title size | 15px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `legend` must be plain text. It is rendered twice (once for screen readers, once as the title),
  so markup in it would be duplicated.
- `hint` is plain text too, for the same reason.
- Only native controls follow the fieldset's `disabled`. A custom control must read the disabled
  state itself.

## Complete example

```ts
import { Component, input } from '@angular/core';
import {
  RubyFieldImports,
  RubyFormFieldImports,
  RubyFieldset,
  RubyNumberField,
} from '@reazndev/ruby-ui/fields';

@Component({
  selector: 'sc-fieldset-demo',
  imports: [RubyFieldImports, RubyFormFieldImports, RubyFieldset, RubyNumberField],
  styles: `
    :host {
      display: block;
      width: 100%;
    }
  `,
  templateUrl: './example.html',
})
export class FieldsetDemo {
  readonly disabled = input(false);
  readonly hint = input(true);
}

@Component({
  selector: 'app-example',
  imports: [FieldsetDemo],
  template: '<div class="col"><sc-fieldset-demo /></div>',
})
export class Example {}
```

```html
<ruby-fieldset
  legend="Billing"
  [hint]="hint() ? 'Shown on every invoice.' : undefined"
  [disabled]="disabled()"
>
  <ruby-form-field>
    <label rubyLabel>Company</label>
    <ruby-field
      ><input
        rubyInput
        value="Ruby Labs"
    /></ruby-field>
  </ruby-form-field>
  <ruby-form-field>
    <label rubyLabel>VAT number</label>
    <ruby-field
      ><input
        rubyInput
        placeholder="CH-123.456.789"
    /></ruby-field>
  </ruby-form-field>
  <ruby-form-field>
    <label rubyLabel>Seats</label>
    <ruby-number-field
      [value]="12"
      [min]="1"
    />
  </ruby-form-field>
</ruby-fieldset>
```
