---
name: Toggle group
group: Form controls
classes: [RubyToggleGroup, RubyToggle]
selectors: [ruby-toggle-group, [rubyToggle]]
showcase: /toggle-group
summary: Turn several options on and off in one row of toggles, where picked neighbours fuse into one pill
layer: −1 (tray), +1 (fused pill)
related: [segmented-control, toggle-button, checkbox, multi-select, chip]
---

# Toggle group

A [−1](../terms.md#layers) tray of `rubyToggle` options that holds an array of picks; picked neighbours [fuse into one](../terms.md#fused-shapes)
quiet pill that stretches and splits as they change.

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
import { signal } from '@angular/core';
import { RubyToggleGroupImports } from '@reazndev/ruby-ui/toggle-group';
import { RubyIcon, rubyBold, rubyItalic } from '@reazndev/ruby-ui/icons';
// imports: [RubyToggleGroupImports, RubyIcon]
protected readonly marks = signal<string[]>(['bold']);
protected readonly rubyBold = rubyBold;
protected readonly rubyItalic = rubyItalic;
```

```html
<ruby-toggle-group [(value)]="marks" aria-label="Format">
  <button rubyToggle="bold" aria-label="Bold"><ruby-icon [icon]="rubyBold" /></button>
  <button rubyToggle="italic" aria-label="Italic"><ruby-icon [icon]="rubyItalic" /></button>
</ruby-toggle-group>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-toggle-group` (RubyToggleGroup) | `disabled: boolean = false`<br>`readonly: boolean = false`<br>`(touch): void`<br>`[(value)]: T[] = []` |
| `[rubyToggle]` as rubyToggle (RubyToggle) | from primitive: rubyToggle, disabled |
<!-- api:end -->

## Options

There are no variants. The behaviour is fixed:

- `value`: the array of picked values. `[]` means none picked.
- A picked option can be turned off again, so the group can end up empty.
- `disabled` on `ruby-toggle-group` locks the whole row. `disabled` on one `rubyToggle` locks that
  option.
- `readonly` on `ruby-toggle-group` shows the picked options, and the user cannot change them.
  The options stay focusable. A group role has no read-only state, so say why in nearby text.
- Focus only moves; it does not pick. Enter or Space toggles the focused option.

| Content | When | Note |
|---|---|---|
| Text | Days, filters, labels | Default. Labels never wrap. |
| Icon | Formatting, alignment | Icon-only options need an `aria-label`. |

## Patterns

```html
<!-- Reactive form: the form value is an array -->
<ruby-toggle-group [formControl]="align" aria-label="Align">
  @for (a of aligns; track a.value) {
    <button [rubyToggle]="a.value" [attr.aria-label]="a.value"><ruby-icon [icon]="a.icon" /></button>
  }
</ruby-toggle-group>

<!-- Days, with the whole row disabled from state -->
<ruby-toggle-group [(value)]="picked" [disabled]="locked()" aria-label="Days">
  @for (d of days; track d) {
    <button [rubyToggle]="d.toLowerCase()">{{ d }}</button>
  }
</ruby-toggle-group>

<!-- One option locked -->
<ruby-toggle-group [(value)]="marks" aria-label="Format">
  <button rubyToggle="bold">Bold</button>
  <button rubyToggle="code" disabled>Code</button>
</ruby-toggle-group>
```

### Angular forms

Import `FormsModule` for `ngModel` or `ReactiveFormsModule` for reactive forms from
`@angular/forms`. Signal forms use `FormField` from `@angular/forms/signals`.

```html
<ruby-toggle-group name="marks" [(ngModel)]="marks" aria-label="Format">
  <button rubyToggle="bold">Bold</button>
  <button rubyToggle="italic">Italic</button>
</ruby-toggle-group>
```

### Error state

Put the control in a [form field](form-field.md) to show a message once it has been touched or
changed. On submit, call `markAllAsTouched()` so untouched controls show theirs too.

```ts
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RubyFormFieldImports } from '@reazndev/ruby-ui/form-field';
import { RubyToggleGroupImports } from '@reazndev/ruby-ui/toggle-group';
// imports: [ReactiveFormsModule, RubyFormFieldImports, RubyToggleGroupImports]

protected readonly days = new FormControl<string[]>([], { nonNullable: true, validators: Validators.required });
```

```html
<ruby-form-field>
  <ruby-toggle-group [formControl]="days" aria-label="Days">
    <button rubyToggle="mon">Mon</button>
    <button rubyToggle="tue">Tue</button>
  </ruby-toggle-group>
  <p rubyError="required">Pick at least one day.</p>
</ruby-form-field>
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
- Labels stay still as adjacent selected options join into one pill. Turning an option off
  splits the pill. Timings follow the [global speed](../terms.md#speed-and-instant).

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-toggle-group-height` | Height of the tray; the options fill it less 3px each side | `--h-md` (34px) |
| `--ruby-toggle-group-padding` | Left and right padding of each option | 12px |
| `--ruby-toggle-group-radius` | CSS radius of the options and G2 radius of the fused selection | `--r` (pill) |
| `--ruby-toggle-group-font-size` | Option label size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `value` is an array. A form reset or a `null` becomes `[]`, never a single value.
- `rubyToggle` only works inside `ruby-toggle-group` (or `ruby-segmented`); elsewhere it throws.
- Focus does not select here, unlike the segmented control. Users must press Enter or Space.
