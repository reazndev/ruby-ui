---
name: Popover
group: Overlays
classes: [RubyPopoverTrigger, RubyPopover]
selectors: [[rubyPopoverTrigger], ruby-popover]
showcase: /popover
summary: A floating panel anchored to a trigger for content that is more than a list of actions; reach for it for a share link, a small form or a picker
layer: +1
related: [menu, tooltip, hover-card, select, date-picker, dialog-and-alert-dialog]
---

# Popover

## Example structure

```text
div
  button rubyButton rubyPopoverTrigger
  button rubyIconButton rubyPopoverTrigger
  button rubyButton rubyPopoverTrigger
ruby-popover
  div
    div
      p
      p
    div
      span
      button rubyIconButton
ruby-popover
  div
    p
    p
    button rubyButton
```

A +1 panel that opens from any trigger element and holds any content, placed by ng-primitives and
opening from the trigger.

When neither side of the trigger has enough room, the panel shifts into view. Tall content scrolls inside the panel.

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
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { rubyShare, rubyCopy } from '@reazndev/ruby-ui/icons';
import { RubyPopoverImports } from '@reazndev/ruby-ui/overlays';
// imports: [RubyButtonImports, RubyPopoverImports]

protected readonly share = rubyShare;
protected readonly copy = rubyCopy;
```

```html
<button rubyButton [icon]="share" [rubyPopoverTrigger]="panel">Share</button>

<ng-template #panel>
  <ruby-popover>
    <p>Anyone with the link can view.</p>
  </ruby-popover>
</ng-template>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyPopoverTrigger]` as rubyPopoverTrigger (RubyPopoverTrigger) | from primitive: rubyPopoverTrigger, rubyPopoverTriggerPlacement, rubyPopoverTriggerOffset, rubyPopoverTriggerDisabled, rubyPopoverTriggerShowDelay, rubyPopoverTriggerHideDelay, rubyPopoverTriggerContext, rubyPopoverTriggerAnchor, rubyPopoverTriggerContainer, rubyPopoverTriggerFlip, rubyPopoverTriggerShift, rubyPopoverTriggerCloseOnEscape, rubyPopoverTriggerCloseOnOutsideClick, rubyPopoverTriggerModal, rubyPopoverTriggerKeepMounted, rubyPopoverTriggerScrollBehavior, rubyPopoverTriggerTrackPosition, rubyPopoverTriggerCooldown<br>`(rubyPopoverTriggerOpenChange): boolean` |
| `ruby-popover` (RubyPopover) | – |
<!-- api:end -->

## Options

| Setting | Values | Use it for |
| --- | --- | --- |
| `rubyPopoverTriggerPlacement` | `top`, `right`, `bottom`, `left` (the showcase shows all four) | The side of the trigger; pick the side with room |
| `rubyPopoverTriggerOffset` | number, 8px by default | Gap between trigger and panel |
| `rubyPopoverTriggerDisabled` | boolean | Stops it opening without removing the trigger |

- `ruby-popover` has no options: the panel is one surface, and its look is fixed.
- The trigger takes a `TemplateRef`, not a component: wrap the content in `<ng-template>`.

## Patterns

```html
<!-- Icon trigger with an accessible name, and a copy field inside -->
<button rubyIconButton variant="secondary" [icon]="share" aria-label="Share" [rubyPopoverTrigger]="sharePanel"></button>

<ng-template #sharePanel>
  <ruby-popover>
    <p class="title">Share project</p>
    <div class="row">
      <span>ruby.design/p/pesto</span>
      <button rubyIconButton variant="secondary" [icon]="copy" aria-label="Copy link"></button>
    </div>
  </ruby-popover>
</ng-template>

<!-- Pick the side from the layout -->
<button rubyButton variant="ghost" [rubyPopoverTrigger]="panel" [rubyPopoverTriggerPlacement]="side">{{ side }}</button>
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

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-popover-padding` | Padding inside the panel | 14px |
| `--ruby-popover-radius` | Corner radius; the G2 shape follows it | `--r-float` (14px) |

Set them on the `ruby-popover` element or on `:root`. It opens in an overlay, so a container around
the trigger does not reach it. See [Restyling](../restyling.md).

## Gotchas

- Set `#trigger="rubyPopoverTrigger"` on the trigger. Call `trigger.show()` or `trigger.hide()` and
  listen to `(rubyPopoverTriggerOpenChange)` for changes. Bind `rubyPopoverTriggerAnchor` to position the panel at a different element.

- Positioning is ng-primitives' floating-ui. Don't place a popover with your own CSS or a fixed
  `top` and `left`; use the placement input.
- The `<ruby-popover>` root must sit inside the `<ng-template>` that the trigger names.

- To close from inside the panel, put `#trigger="rubyPopoverTrigger"` on its button and `<button type="button" (click)="trigger.hide()">Done</button>` inside the template.
- `rubyPopoverTriggerKeepMounted` preserves local state between visits. Use `rubyPopoverTriggerModal` to block interaction with the page and `rubyPopoverTriggerCloseOnEscape` and `rubyPopoverTriggerCloseOnOutsideClick` to control dismissal.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyPopoverImports } from '@reazndev/ruby-ui/overlays';
import { rubyCopy, rubyLink, rubySettings, rubyShare, rubyUserPlus } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports, RubyPopoverImports],
  templateUrl: './example.html',
})
export class Example {
  protected readonly share = rubyShare;
  protected readonly settings = rubySettings;
  protected readonly invite = rubyUserPlus;
  protected readonly copy = rubyCopy;
  protected readonly link = rubyLink;
}
```

```html
<div class="row">
  <button
    rubyButton
    [icon]="share"
    [rubyPopoverTrigger]="sharePanel"
    >Share</button
  >
  <button
    rubyIconButton
    variant="secondary"
    [icon]="settings"
    aria-label="Invite settings"
    [rubyPopoverTrigger]="invitePanel"
  ></button>
  <button
    rubyButton
    disabled
    [icon]="invite"
    [rubyPopoverTrigger]="invitePanel"
    >Invite</button
  >
</div>

<ng-template #sharePanel>
  <ruby-popover>
    <div class="stack">
      <div>
        <p class="title">Share project</p>
        <p class="muted">Anyone with the link can view.</p>
      </div>
      <div class="row link">
        <span class="url">ruby.design/p/pesto</span>
        <button
          rubyIconButton
          [icon]="copy"
          aria-label="Copy link"
          variant="secondary"
        ></button>
      </div>
    </div>
  </ruby-popover>
</ng-template>

<ng-template #invitePanel>
  <ruby-popover>
    <div class="stack">
      <p class="title">Invite people</p>
      <p class="muted">They join as editors.</p>
      <button
        rubyButton
        variant="primary"
        [icon]="link"
        >Copy invite link</button
      >
    </div>
  </ruby-popover>
</ng-template>
```
