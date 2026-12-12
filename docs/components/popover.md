---
name: Popover
group: Overlays
classes: [RuPopoverTrigger, RuPopover]
selectors: [[ruPopoverTrigger], ru-popover]
showcase: /ovl-popover
summary: A floating panel anchored to a trigger for content that is more than a list of actions; reach for it for a share link, a small form or a picker
layer: +1
related: [menu, tooltip, hover-card, select, date-picker, dialog-and-alert-dialog]
---

# Popover

A +1 panel that opens from any trigger element and holds any content, placed by ng-primitives and
opening from the trigger.

## Use it when / not when

- Use it for a small panel of content tied to one button: a share link, an invite, a short form,
  the calendar of a date field.
- A list of commands: [menu](menu.md).
- A short label on hover or focus: [tooltip](tooltip.md).
- A preview of a person or page on hover: [hover-card](hover-card.md).
- Content that needs a title, a footer and blocks the page: [dialog-and-alert-dialog](dialog-and-alert-dialog.md).
- Choosing one value from a list: [select](select.md) (its list is a popover).

## Quick start

```ts
import { RuButton, RuPopover, RuPopoverTrigger, ruShare } from '@reazndev/ruby-ui';
// imports: [RuButton, RuPopover, RuPopoverTrigger]
```

```html
<button ruButton [icon]="share" [ruPopoverTrigger]="panel">Share</button>

<ng-template #panel>
  <ru-popover>
    <p>Anyone with the link can view.</p>
  </ru-popover>
</ng-template>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[ruPopoverTrigger]` as ruPopoverTrigger (RuPopoverTrigger) | – |
| `ru-popover` (RuPopover) | – |
<!-- api:end -->

## Options

| Setting | Values | Use it for |
| --- | --- | --- |
| `ruPopoverTriggerPlacement` | `top`, `right`, `bottom`, `left` (the showcase shows all four) | The side of the trigger; pick the side with room |
| `ruPopoverTriggerOffset` | number, 8px by default | Gap between trigger and panel |
| `ruPopoverTriggerDisabled` | boolean | Stops it opening without removing the trigger |

- `ru-popover` has no options: the panel is one surface, and its look is fixed.
- The trigger takes a `TemplateRef`, not a component: wrap the content in `<ng-template>`.

## Patterns

```html
<!-- Icon trigger with an accessible name, and a copy field inside -->
<button ruIconButton variant="secondary" [icon]="share" aria-label="Share" [ruPopoverTrigger]="sharePanel"></button>

<ng-template #sharePanel>
  <ru-popover>
    <p class="title">Share project</p>
    <div class="row">
      <span>ruby.design/p/aurora</span>
      <button ruIconButton variant="secondary" [icon]="copy" aria-label="Copy link"></button>
    </div>
  </ru-popover>
</ng-template>

<!-- Pick the side from the layout -->
<button ruButton variant="ghost" [ruPopoverTrigger]="panel" [ruPopoverTriggerPlacement]="side">{{ side }}</button>
```

## Design advice

- Keep it to a title, one line of text and at most one action. A longer form belongs in a dialog.
- One `primary` button per popover, last, on the right.
- The panel already is the surface. Don't wrap its content in a card.
- Pick the side of the trigger that has room on screen.
- Don't open a popover from inside another popover. Use a dialog for the second step.

## Accessibility and motion

- Placement, focus, Escape and outside clicks come from ng-primitives (floating-ui).
- An icon-only trigger needs `aria-label`, as in the patterns above.
- Motion: once placed, the panel grows from a 0.92 scale with its origin at the trigger's
  centre. Nothing comes from the page centre. Reopened while it is still fading out, it grows back
  from where the exit got to.

## Gotchas

- Positioning is ng-primitives' floating-ui. Don't place a popover with your own CSS or a fixed
  `top` and `left`; use the placement input.
- The `<ru-popover>` root must sit inside the `<ng-template>` that the trigger names.
