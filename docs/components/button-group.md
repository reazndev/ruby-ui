---
name: Button group
group: Actions
classes: [RuButtonGroup]
selectors: [ru-button-group]
showcase: /act-button-group
summary: Buttons joined into one shaped pill with hairline seams, for a set of actions that belong together
layer: +1 (one surface; the buttons inside paint nothing)
related: [button, icon-button, split-button, toolbar, segmented-control]
---

# Button group

Buttons joined into one pill. The group draws a single shaped surface, and its buttons become
segments with their own hover fill, focus ring and seams.

## Use it when / not when

- Buttons that belong together as one unit: alignment (Left, Center, Right), a pager (Back, Next).
- One main action with menu variants: [split-button](split-button.md).
- One choice that stays set, such as a view or a unit: [segmented-control](segmented-control.md).
- Separate actions spread across a view: plain [button](button.md)s with a gap.
- A row of tools with arrow-key focus: [toolbar](toolbar.md).

## Quick start

```ts
import { RuButton, RuButtonGroup, ruAlignCenter, ruAlignLeft, ruAlignRight } from '@reazndev/ruby-ui';
// imports: [RuButton, RuButtonGroup]
// in the class: protected readonly left = ruAlignLeft; center = ruAlignCenter; right = ruAlignRight;
```

```html
<ru-button-group aria-label="Alignment">
  <button ruButton [icon]="left">Left</button>
  <button ruButton [icon]="center">Center</button>
  <button ruButton [icon]="right">Right</button>
</ru-button-group>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-button-group` | `variant: 'primary' \| 'secondary' \| 'raised' = 'raised'` |
<!-- api:end -->

## Options

| Variant | Surface | Use it for |
|---|---|---|
| `raised` (default) | +1 control cap | Toolbars and forms, next to other controls |
| `secondary` | Quiet neutral fill | Dialogs and dense rows |
| `primary` | Ruby pillow cap | A pager or pair where one button is the main action |

- The group has only `variant`. Set `size` and `disabled` on each child button.
- Icon-only children work: `<button ruIconButton variant="raised" ...>` inside the group.

## Patterns

```html
<!-- Pager: ruby surface, icon at the trailing edge for "next" -->
<ru-button-group variant="primary" aria-label="Pages">
  <button ruButton [icon]="prev">Back</button>
  <button ruButton [iconEnd]="next">Next</button>
</ru-button-group>

<!-- Icon-only alignment tools on the raised default -->
<ru-button-group aria-label="Align">
  <button ruIconButton variant="raised" [icon]="left" aria-label="Left"></button>
  <button ruIconButton variant="raised" [icon]="center" aria-label="Center"></button>
</ru-button-group>

<!-- Size on each child, not on the group -->
<ru-button-group aria-label="Pages">
  <button ruButton size="sm" [icon]="prev">Back</button>
  <button ruButton size="sm" [iconEnd]="next">Next</button>
</ru-button-group>
```

## Design advice

- Keep every segment the same size and height as its neighbours in the row.
- Group only actions that answer one question together. Unrelated actions get their own buttons.
- Use the raised default in toolbars and forms. Use `primary` only when one segment is the main
  action of the pair.
- Disable one segment and the rest stay live. If every segment is disabled, the group dims as one
  unit.

## Accessibility and motion

- The host has `role="group"`. Give it an `aria-label`, because the group has no name otherwise.
- Each segment is a normal button with its own focus ring and disabled state.
- Tab moves through the buttons. The group adds no arrow-key handling; use a [toolbar](toolbar.md)
  for that.
- Motion: hover fills only the hovered segment, press nudges its label 0.5px, and the group
  surface does not move.

## Gotchas

- `size` and `disabled` on the group do nothing. Set them on each button.
- Children must be `ruButton` or `ruIconButton` directly inside the group. The seams and outer
  radii select `.ru-btn` children, so a wrapper element between them breaks the joined shape.
- The group's `variant` defaults to `raised`, unlike a button (`secondary`).
