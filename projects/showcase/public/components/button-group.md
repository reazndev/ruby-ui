---
name: Button group
group: Actions
classes: [RubyButtonGroup]
selectors: [ruby-button-group]
showcase: /button-group
summary: Buttons joined into one shaped pill with hairline seams, for a set of actions that belong together
layer: one surface, a quiet fill (secondary) or the +1 ruby cap (primary); the buttons inside paint nothing
related: [button, icon-button, split-button, toolbar, segmented-control]
---

# Button group

## Example structure

```text
ruby-button-group
  button rubyButton
  button rubyButton
  button rubyButton
ruby-button-group
  button rubyButton
  button rubyButton
```

Buttons joined into one pill. The group draws a single shaped surface, and its buttons become
segments with their own focus rings and seams.

## Use it when / not when

- Buttons that belong together as one unit: alignment (Left, Center, Right), a pager (Back, Next).
- One main action with menu variants: [split-button](split-button.md).
- One choice that stays set, such as a view or a unit: [segmented-control](segmented-control.md).
- Separate actions spread across a view: plain [button](button.md)s with a gap.
- A row of tools with arrow-key focus: [toolbar](toolbar.md).

## Quick start

```ts
import { RubyButtonImports, RubyButtonGroup } from '@reazndev/ruby-ui/actions';
import { rubyAlignCenter, rubyAlignLeft, rubyAlignRight } from '@reazndev/ruby-ui/icons';
// imports: [RubyButtonImports, RubyButtonGroup]
// in the class: protected readonly left = rubyAlignLeft; center = rubyAlignCenter; right = rubyAlignRight;
```

```html
<ruby-button-group aria-label="Alignment">
  <button rubyButton [icon]="left">Left</button>
  <button rubyButton [icon]="center">Center</button>
  <button rubyButton [icon]="right">Right</button>
</ruby-button-group>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-button-group` | `variant: 'primary' \| 'secondary' = 'secondary'` |
<!-- api:end -->

## Options

| Variant | Surface | Use it for |
|---|---|---|
| `secondary` (default) | Quiet neutral fill | Toolbars, forms, dialogs and dense rows |
| `primary` | One ruby cap with a single highlight across the group | A pager or pair where one button is the main action |

- The group has only `variant`. Set `size` and `disabled` on each child button.
- Icon-only children work: `<button rubyIconButton ...>` inside the group.

## Patterns

```ts
import { rubyArrowLeft, rubyArrowRight } from '@reazndev/ruby-ui/icons';

// In the component
protected readonly prev = rubyArrowLeft;
protected readonly next = rubyArrowRight;
```

```html
<!-- Pager: ruby surface, icon at the trailing edge for "next" -->
<ruby-button-group variant="primary" aria-label="Pages">
  <button rubyButton [icon]="prev">Back</button>
  <button rubyButton [iconEnd]="next">Next</button>
</ruby-button-group>

<!-- Icon-only alignment tools on the quiet default -->
<ruby-button-group aria-label="Align">
  <button rubyIconButton [icon]="left" aria-label="Left"></button>
  <button rubyIconButton [icon]="center" aria-label="Center"></button>
</ruby-button-group>

<!-- Size on each child, not on the group -->
<ruby-button-group aria-label="Pages">
  <button rubyButton size="sm" [icon]="prev">Back</button>
  <button rubyButton size="sm" [iconEnd]="next">Next</button>
</ruby-button-group>
```

## Design advice

- Keep every segment the same size and height as its neighbours in the row.
- Group only actions that answer one question together. Unrelated actions get their own buttons.
- Use the quiet default in toolbars and forms. Use `primary` only when one segment is the main
  action of the pair.
- Disable one segment and the rest stay live. If every segment is disabled, the group dims as one
  unit.

## Accessibility and motion

- The host has `role="group"`. Give it an `aria-label`, because the group has no name otherwise.
- Each segment is a normal button with its own focus ring and disabled state.
- Tab moves through the buttons. The group adds no arrow-key handling; use a [toolbar](toolbar.md)
  for that.
- Hover highlights one segment in a secondary group. In a primary group, the reflection expands
  across the shared face. The label and fill scale together on hover and press. The seams stay fixed.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-button-group-radius` | Corner radius of the shared surface; the end segments follow it | `--r` (pill) |

Set them on one element, a container or `:root`. The segments are buttons, so the
[Button](button.md) variables set their height, padding and label size. See
[Restyling](../restyling.md).

## Gotchas

- `size` and `disabled` on the group do nothing. Set them on each button.
- Children must be `rubyButton` or `rubyIconButton` directly inside the group. The seams and outer
  radii select `.ruby-btn` children, so a wrapper element between them breaks the joined shape.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyButtonImports, RubyButtonGroup } from '@reazndev/ruby-ui/actions';
import {
  rubyAlignCenter,
  rubyAlignLeft,
  rubyAlignRight,
  rubyChevronLeft,
  rubyChevronRight,
} from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports, RubyButtonGroup],
  templateUrl: './example.html',
})
export class Example {
  protected readonly left = rubyAlignLeft;
  protected readonly center = rubyAlignCenter;
  protected readonly right = rubyAlignRight;
  protected readonly prev = rubyChevronLeft;
  protected readonly next = rubyChevronRight;
}
```

```html
<ruby-button-group aria-label="Align">
  <button
    rubyButton
    [icon]="left"
    >Left</button
  >
  <button
    rubyButton
    [icon]="center"
    >Center</button
  >
  <button
    rubyButton
    [icon]="right"
    >Right</button
  >
</ruby-button-group>
<ruby-button-group
  variant="primary"
  aria-label="Page"
>
  <button
    rubyButton
    [icon]="prev"
    >Back</button
  >
  <button
    rubyButton
    [iconEnd]="next"
    >Next</button
  >
</ruby-button-group>
```
