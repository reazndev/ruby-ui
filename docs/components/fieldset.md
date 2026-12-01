---
name: Fieldset
group: Form controls
classes: [RuFieldset]
selectors: [ru-fieldset]
showcase: /field-fieldset
summary: Group related form fields under a legend and an optional hint, with spacing and type only and no border
layer: none
related: [form-field, field, section, radio-group]
---

# Fieldset

A native `fieldset` with a visible title (the legend), an optional hint and a stack of fields;
it adds no border or surface.

## Use it when / not when

- Use it for a block of related fields with a shared topic: Billing, Profile, Shipping address.
- A single field with its label and message: [form-field](form-field.md).
- A single choice among options: [radio-group](radio-group.md).
- A titled section of a page, not of a form: [section](section.md).

## Quick start

```ts
import { RuFieldset, RuFormField, RuLabel, RuField, RuInput } from '@reazndev/ruby-ui';
// imports: [RuFieldset, RuFormField, RuLabel, RuField, RuInput]
```

```html
<ru-fieldset legend="Profile" hint="Shown on your public page.">
  <ru-form-field>
    <label ruLabel>Display name</label>
    <ru-field><input ruInput /></ru-field>
  </ru-form-field>
  <ru-form-field>
    <label ruLabel>Website</label>
    <ru-field><input ruInput placeholder="https://" /></ru-field>
  </ru-form-field>
</ru-fieldset>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-fieldset` | `legend: string = required`<br>`hint: string = –`<br>`disabled: boolean = false` |
<!-- api:end -->

## Options

There are no variants. Three inputs:

- `legend`: the title. Required. Plain text.
- `hint`: one line under the title, linked to the group for screen readers. Leave it out for no
  line.
- `disabled`: disables every control inside, through the native fieldset.

## Patterns

```html
<!-- Billing, with a hint and a locked state -->
<ru-fieldset legend="Billing" hint="Shown on every invoice." [disabled]="locked()">
  <ru-form-field>
    <label ruLabel>Company</label>
    <ru-field><input ruInput value="Ruby Labs" /></ru-field>
  </ru-form-field>
  <ru-form-field>
    <label ruLabel>Seats</label>
    <ru-number-field [value]="12" [min]="1" />
  </ru-form-field>
</ru-fieldset>

<!-- Two groups on one form -->
<form>
  <ru-fieldset legend="Account">…</ru-fieldset>
  <ru-fieldset legend="Notifications" hint="We only email on changes.">…</ru-fieldset>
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

## Gotchas

- `legend` must be plain text. It is rendered twice (once for screen readers, once as the title),
  so markup in it would be duplicated.
- `hint` is plain text too, for the same reason.
- Only native controls follow the fieldset's `disabled`. A custom control must read the disabled
  state itself.
