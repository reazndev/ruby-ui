---
name: Hold-to-confirm button
group: Actions
classes: [RubyHoldButton]
selectors: [button[rubyHoldButton]]
showcase: /hold-button
summary: A destructive button whose fill sweeps while held and fires on release, for deletes that need friction without a dialog
layer: +1 (danger cap with the sweep under its highlight and rim)
related: [button, dialog-and-alert-dialog, icon-button, toast-card]
---

# Hold-to-confirm button

## Example structure

```text
button rubyHoldButton
```

The hold button shares the [danger button](button.md)’s sizing, icon spacing and lighting.
Hold it to fill the face from left to right. Release when full to fire `confirm`.
Release early and the fill drains without firing.

## Use it when / not when

- A destructive action on one object where a dialog is heavy: Delete project, Remove member, Revoke
  key.
- A reversible action: [button](button.md) with an undo [toast-card](toast-card.md).
- A destructive action that needs a reason, or a typed name: [dialog-and-alert-dialog](dialog-and-alert-dialog.md).
- The step that opens a danger zone: a `secondary` button. Hold only the destructive step.

## Quick start

```ts
import { RubyHoldButton } from '@reazndev/ruby-ui/actions';
import { rubyTrash2 } from '@reazndev/ruby-ui/icons';
// imports: [RubyHoldButton]
// in the class: protected readonly trash = rubyTrash2;
```

```html
<button rubyHoldButton [icon]="trash" (confirm)="delete()">Delete project</button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `button[rubyHoldButton]` as rubyHoldButton | `size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`duration: number = 1200`<br>`icon: RubyIconData \| null = null`<br>`confirmLabel: string = 'Confirm'`<br>`(confirm): void`<br>from primitive: disabled |
<!-- api:end -->

## Options

| Input | Default | Effect |
|---|---|---|
| `duration` | `1200` | Hold time in ms at ×1 speed. Scales with the global speed |
| `confirmLabel` | `Confirm` | Label of the second press at Instant speed |
| `icon` | `null` | Leading icon sized to match the label |
| `size` | `md` | `sm`, `md`, `lg` |

- No variant: the button is always the danger look.
- `disabled` comes from ng-primitives.

## Patterns

```html
<!-- Longer hold for something costly to recover -->
<button rubyHoldButton [duration]="2000" (confirm)="deleteAccount()">Delete account</button>

<!-- Compact, in a row of item actions -->
<button rubyHoldButton size="sm" (confirm)="remove(member)">Remove</button>
```

## Design advice

- One hold per view. Surrounding actions stay quiet (`secondary` or `ghost`).
- Name the object: "Delete project", not "Delete".
- Keep the hold between 600 ms and 2000 ms. Use the longer end for irreversible actions.
- Say what happened after `confirm`: the row disappears, or a toast confirms it.
- Do not use it to open a dialog or for non-destructive actions.

## Accessibility and motion

- Space or Enter from the keyboard starts the hold on keydown and fires on keyup.
- Pointer: only the primary button starts the hold. Moving the pointer off the button cancels it.
- The face, icon and label scale together. The highlight expands on hover and narrows on press.
  The fill passes under the highlight and rim so both stay visible throughout the hold.
- Touch: the button owns the touch for the whole hold, so a small drift does not scroll the page,
  and iOS shows no long-press menu.
- The fill runs linearly for the hold time, scaled by the speed. Release early and it drains fast.
- The button returns to full size when the fill reaches the end. Release to confirm.
- At Instant speed there is no fill. The first activation arms the button, which shows
  `confirmLabel`. A second activation within 3 s fires `confirm`. Only Instant reserves space
  for both labels so the button stays the same width when it arms.
- Activation is a hold: the primary pointer button, or Space or Enter held down. Assistive technology that sends a click without a pointer or key uses the same two-step confirmation as Instant.

## Gotchas

- Instant speed (and reduced motion, which starts at Instant) does not hold. It arms and confirms.
  It does not open a dialog.
- `duration` is the time at ×1 speed. The real hold is `duration` times the speed multiplier.
- Listen to `(confirm)`, not `(click)`: above Instant a click alone does not confirm.

- The shortest hold is 300 ms. Nonfinite durations fall back to 1200 ms.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyHoldButton } from '@reazndev/ruby-ui/actions';
import { rubyTrash2 } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyHoldButton],
  templateUrl: './example.html',
})
export class Example {
  protected readonly trash = rubyTrash2;
  protected readonly log = signal('');
  private n = 0;
  protected done(what: string): void {
    this.log.set(`${what} (${++this.n})`);
  }
}
```

```html
<button
  rubyHoldButton
  [icon]="trash"
  (confirm)="done('Deleted project')"
  >Delete project</button
>
```
