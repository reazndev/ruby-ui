---
name: Dialog and alert dialog
group: Overlays
classes: [RubyDialogTrigger, RubyDialog, RubyDialogTitle, RubyDialogDescription, RubyDialogActions, RubyDialogClose]
selectors: [[rubyDialogTrigger], ruby-dialog, [rubyDialogTitle], [rubyDialogDescription], [rubyDialogActions], [rubyDialogClose]]
showcase: /dialog
summary: A modal +1 panel with a title, a description and actions that holds focus until answered; reach for it for a short task or a confirmation, and use the alert form for a risky one
layer: +1
related: [drawer, popover, inline-alert, toast-card, morphing-dialog, button]
---

# Dialog and alert dialog

A modal +1 panel with 20px corners over a scrim, with a focus trap and actions pinned at the foot.
An alert dialog is the same panel with `role="alertdialog"`, used to confirm a risky action.

## Use it when / not when

- A short task that needs the whole focus: rename, a short form, a detail view.
- A destructive action that must be confirmed: alert dialog with `tone="danger"`.
- Small content tied to one button: [popover](popover.md).
- A list of commands: [menu](menu.md).
- A phone sheet, or a panel that snaps to heights: [drawer](drawer.md).
- A message that stays on the page: [inline-alert](inline-alert.md). A result that needs no answer:
  [toast-card](toast-card.md).

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/button';
import { rubyPencil, rubyTrash } from '@reazndev/ruby-ui/icons';
import { RubyDialogImports } from '@reazndev/ruby-ui/dialog';
// imports: [RubyDialogImports, RubyButtonImports]
protected readonly pencil = rubyPencil;
protected readonly trash = rubyTrash;
```

```html
<button rubyButton [icon]="pencil" [rubyDialogTrigger]="rename">Rename</button>

<ng-template #rename>
  <ruby-dialog>
    <h2 rubyDialogTitle>Rename project</h2>
    <p rubyDialogDescription>The new name shows up for everyone on the team.</p>
    <div rubyDialogActions>
      <button rubyButton variant="ghost" rubyDialogClose>Cancel</button>
      <button rubyButton variant="primary" rubyDialogClose>Save</button>
    </div>
  </ruby-dialog>
</ng-template>
```

For destructive confirmations, set `role="alertdialog"` and `tone="danger"` on the panel.
Set `rubyDialogTriggerCloseOnOutsideClick="false"` on its trigger. The tone changes only the color.

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyDialogTrigger]` as rubyDialogTrigger (RubyDialogTrigger) | `rubyDialogTrigger: TemplateRef<NgpDialogContext> = required`<br>`rubyDialogTriggerCloseOnOutsideClick: boolean = true`<br>`rubyDialogTriggerCloseOnEscape: NgpDismissGuard<KeyboardEvent> = true`<br>`rubyDialogTriggerCanClose: RubyDialogCloseGuard<R> = true`<br>`rubyDialogTriggerModal: boolean = true`<br>`(rubyDialogTriggerOpened): void`<br>`(rubyDialogTriggerClosed): R \| undefined` |
| `ruby-dialog` (RubyDialog) | `tone: 'neutral' \| 'danger' = 'neutral'`<br>from primitive: role |
| `[rubyDialogTitle]` (RubyDialogTitle) | – |
| `[rubyDialogDescription]` (RubyDialogDescription) | – |
| `[rubyDialogActions]` (RubyDialogActions) | – |
| `[rubyDialogClose]` (RubyDialogClose) | `rubyDialogClose: unknown = undefined` |
<!-- api:end -->

## Options

| Setting | Values | Use it for |
| --- | --- | --- |
| `ruby-dialog` `role` | `dialog` (default), `alertdialog` | `alertdialog` for a confirmation |
| `ruby-dialog` `tone` | `neutral` (default), `danger` | `danger` turns the title red. The danger colour belongs on the action button, not the whole panel |
| `rubyDialogTriggerCloseOnOutsideClick` | boolean, default true | `"false"` for an alert dialog, so a stray click cannot dismiss the question |
| `rubyDialogClose` | any value | The result the dialog closes with. The trigger emits it on `(rubyDialogTriggerClosed)` |
| `[rubyDialogTriggerCanClose]` | boolean or guard function, default true | Asked before the user closes the panel. See [Keep unsaved work open](#keep-unsaved-work-open) |
| `rubyDialogTriggerModal` | boolean, default true | `"false"` opens a dialog or [drawer](drawer.md) that leaves the page usable |

## Patterns

```html
<!-- Confirm a destructive action -->
<button
  rubyButton
  variant="danger"
  [icon]="trash"
  [rubyDialogTrigger]="confirm"
  rubyDialogTriggerCloseOnOutsideClick="false"
>Delete project</button>

<ng-template #confirm>
  <ruby-dialog role="alertdialog" tone="danger">
    <h2 rubyDialogTitle>Delete Pesto?</h2>
    <p rubyDialogDescription>Its 48 issues and files go with it. This can't be undone.</p>
    <div rubyDialogActions>
      <button rubyButton variant="ghost" rubyDialogClose>Cancel</button>
      <button rubyButton variant="danger" rubyDialogClose>Delete</button>
    </div>
  </ruby-dialog>
</ng-template>
```

### Open from code

Use `RubyDialogs` with either a dialog or a drawer, from a template or a component. Inside the
template, `let-ref` gives you `ref.data` and `ref.close(result)`. The optional `origin` is the
element the panel opens from and returns focus to.

```ts
import { TemplateRef, inject } from '@angular/core';
import { NgpDialogContext } from 'ng-primitives/dialog';
import { RubyDialogs } from '@reazndev/ruby-ui/overlays';

private readonly dialogs = inject(RubyDialogs);
open(tpl: TemplateRef<NgpDialogContext<string, boolean>>, origin: HTMLElement) {
  return this.dialogs.open(tpl, { origin, data: 'Pesto', closeOnOutsideClick: false }).afterClosed;
}
```

A component reads its data and closes with `injectDialogRef<T, R>()`. Its template holds the
`ruby-dialog` or `ruby-drawer`. Pass the same types to `open` to type the returned ref.

```ts
import { Component } from '@angular/core';
import { injectDialogRef } from 'ng-primitives/dialog';
import { RubyDialogImports } from '@reazndev/ruby-ui/dialog';
import { RubyDialogs } from '@reazndev/ruby-ui/overlays';

@Component({
  imports: [RubyDialogImports],
  template: `<ruby-dialog><h2 rubyDialogTitle>Rename {{ ref.data.name }}</h2>…</ruby-dialog>`,
})
class RenameDialog {
  protected readonly ref = injectDialogRef<{ name: string }, string>();
}

// In the opener
this.dialogs.open<{ name: string }, string>(RenameDialog, { data: { name: 'Pesto' } });
```

For a trigger, `(rubyDialogTriggerOpened)` fires when the panel opens.
`[rubyDialogTriggerCloseOnEscape]` accepts a boolean or a function that receives the
keyboard event and returns a boolean or a promise of one. Return false to keep the form open.
The dialog primitive imports Angular Router, so a standalone consumer may also bundle router code.

### Leave the page usable

Set `rubyDialogTriggerModal="false"`, or pass `modal: false` to `RubyDialogs.open()`, for a
panel the user works beside, such as an inspector. It has no scrim, no scroll lock and no focus
trap. Page shortcuts keep working, a click on the page does not close it, and Escape closes it
only while focus is inside. A second click on the trigger closes it.

### Keep unsaved work open

Pass `canClose` to `RubyDialogs.open()`, or `[rubyDialogTriggerCanClose]` to a trigger. The
guard runs when the user presses Escape, clicks outside, swipes a drawer away, clicks a
`rubyDialogClose` button or clicks the trigger of a nonmodal panel. It receives
`{ reason, result }` and returns a boolean or a promise of one. `reason` is `escape`, `outside`,
`swipe`, `close` or `trigger`. `result` is the value of the `rubyDialogClose` button.

```ts
canClose: ({ reason }) => !this.form.dirty() || this.confirmDiscard(reason)
```

- The panel stays open while a promise is pending. Attempts made meanwhile are ignored, so the
  guard runs once.
- A guard that throws or rejects is passed to `reportError` and the panel stays open.
- `closeOnEscape` and `closeOnOutsideClick` run first. When they block a route, the guard is
  not asked.
- `ref.close(result)` and the template's `close` skip the guard. Call them after a save.
  A Save button that uses `rubyDialogClose` goes through the guard, so read `result` there or
  close from code.
- For a close control of your own, call `RubyDialogs.dismiss(ref, { reason: 'close' })`.
  `RubyDialogs.allowsClose(ref, request)` only asks.

## Design advice

- Name the consequence in the title ("Delete Pesto?") and the detail in the description.
- One primary action per dialog, last in `rubyDialogActions`, on the right. Cancel is `ghost`.
- Use `danger` on the button that destroys, and only in an alert dialog.
- Keep the content short. Long content scrolls inside the panel and the actions stay in view.

## Accessibility and motion

- The dialog keeps its text on the same layer as it finishes opening.
- Modal dialogs and alert dialogs suspend page shortcuts until they close. To bind shortcuts inside a dialog, give it a `rubyHotkeyScope` and use that name with `rubyHotkeyIn`.
- When the content is tall, the body scrolls inside the dialog. Leave room at its edges for focus rings.
- Focus trap, Escape, focus return and outside clicks come from ng-primitives. Page scroll is
  locked with the CDK block strategy, so the scrollbar stays and nothing shifts.
- `rubyDialogTitle` and `rubyDialogDescription` name and describe the dialog. Always give it a title.
- The panel grows from its trigger and reveals the content at full size. It returns to the trigger
  faster on close. Closing partway through reverses the motion from the current frame.
  At Instant the panel appears in place.
- A click on the trigger during the exit opens the panel again once the exit ends.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-dialog-width` | Width of the dialog | Falls back to `--ruby-dialog-and-alert-dialog-width`, then 440px |
| `--ruby-dialog-and-alert-dialog-padding` | Padding inside the surface | 22px |
| `--ruby-dialog-and-alert-dialog-gap` | Space between the title, text and actions | 8px |
| `--ruby-dialog-and-alert-dialog-radius` | Corner radius; the G2 shape follows it | `--r-card` (20px) |

Set them on the `ruby-dialog` element or on `:root`. It opens in an overlay, so a container around
the trigger does not reach it. See [Restyling](../restyling.md).

## Gotchas

- `rubyDialogClose` must sit in the same `<ng-template>` as its dialog. A shared fragment included
  with `ngTemplateOutlet` has no dialog to close: write the close buttons where the dialog is written.
- An alert dialog needs `rubyDialogTriggerCloseOnOutsideClick="false"`. Without it, a click outside
  dismisses the confirmation as if the user had cancelled.
- Put the buttons in `rubyDialogActions`. Other markup in the footer scrolls away with the content.
