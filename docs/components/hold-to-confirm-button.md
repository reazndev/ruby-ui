---
name: Hold-to-confirm button
group: Actions
classes: [RuHoldButton]
selectors: [button[ruHoldButton]]
showcase: /act-hold-button
summary: A destructive button whose fill sweeps while held and fires on release, for deletes that need friction without a dialog
layer: +1 (danger cap; the sweep fills over it)
related: [button, dialog-and-alert-dialog, icon-button, toast-card]
---

# Hold-to-confirm button

A danger-red button. Press and hold: a fill sweeps left to right over the hold time. Release when
it is full and `confirm` fires. Release early and the fill drains without firing.

## Use it when / not when

- A destructive action on one object where a dialog is heavy: Delete project, Remove member, Revoke
  key.
- A reversible action: [button](button.md) with an undo [toast-card](toast-card.md).
- A destructive action that needs a reason, or a typed name: [dialog-and-alert-dialog](dialog-and-alert-dialog.md).
- The step that opens a danger zone: a `secondary` button. Hold only the destructive step.

## Quick start

```ts
import { RuHoldButton, ruTrash2 } from '@reazndev/ruby-ui';
// imports: [RuHoldButton]
// in the class: protected readonly trash = ruTrash2;
```

```html
<button ruHoldButton [icon]="trash" (confirm)="delete()">Delete project</button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `button[ruHoldButton]` as ruHoldButton | `duration: number = 1200`<br>`icon: RuIconData \| null = null`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`confirmLabel: string = 'Confirm'`<br>`(confirm): void`<br>from primitive: disabled |
<!-- api:end -->

## Options

| Input | Default | Effect |
|---|---|---|
| `duration` | `1200` | Hold time in ms at ×1 speed. Scales with the global speed |
| `confirmLabel` | `Confirm` | Label of the second press at Instant speed |
| `icon` | `null` | Leading icon |
| `size` | `md` | `sm`, `md`, `lg` |

- No variant: the button is always the danger look.
- `disabled` comes from ng-primitives.

## Patterns

```html
<!-- Longer hold for something costly to recover -->
<button ruHoldButton [duration]="2000" (confirm)="deleteAccount()">Delete account</button>

<!-- Compact, in a row of item actions -->
<button ruHoldButton size="sm" (confirm)="remove(member)">Remove</button>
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
- Touch: the button owns the touch for the whole hold, so a small drift does not scroll the page,
  and iOS shows no long-press menu.
- The fill runs linearly for the hold time, scaled by the speed. Release early and it drains fast.
- A full fill adds a small press pop (scale 1.03) that says "let go now".
- At Instant speed there is no fill. The first activation arms the button, which shows
  `confirmLabel`. A second activation within 3 s fires `confirm`.
- Activation is a hold: the primary pointer button, or Space or Enter held down. A plain click
  acts only at Instant, where it arms and then confirms.

## Gotchas

- Instant speed (and reduced motion, which starts at Instant) does not hold. It arms and confirms.
  It does not open a dialog.
- `duration` is the time at ×1 speed. The real hold is `duration` times the speed multiplier.
- Listen to `(confirm)`, not `(click)`: above Instant a click alone does not confirm.
