---
name: Toast card
group: Overlays
classes: [RuToastCard, RuToast]
selectors: [ru-toast-card, ru-toast]
showcase: /fb-toast
summary: A plain notification card, shown as a stack by the toaster service; reach for it to confirm a result that needs no answer
layer: +2
related: [inline-alert, banner, dialog-and-alert-dialog, button]
---

# Toast card

A plain +2 notification card with a title, an optional line and an optional action, shown as a
stack by the `RuToaster` service, or drawn on its own as a static card. The card carries no icon;
`tint` washes it in the status color when the status should show.

## Use it when / not when

- Confirm a finished action without interrupting: "Deployed", "Saved".
- Show a task that is running and then succeeds or fails: a loading toast, or `toaster.promise()`.
- A status inside a layout that stays put: `<ru-toast-card>` used directly.
- A message the user must read and answer: [dialog-and-alert-dialog](dialog-and-alert-dialog.md).
- A problem that stays on the page until fixed: [inline-alert](inline-alert.md) or
  [banner](banner.md).

## Quick start

```ts
// app config: add once, next to provideRouter
import { provideRuToaster } from '@reazndev/ruby-ui';

providers: [provideRuToaster()]
```

```ts
// in a component
import { RuToaster } from '@reazndev/ruby-ui';

private readonly toaster = inject(RuToaster);

save(): void {
  this.toaster.show({ title: 'Deployed', body: 'main is live', status: 'success' });
}
```

```html
<!-- static card, no stack -->
<ru-toast-card status="success" heading="Deployed" body="main is live" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-toast-card` (RuToastCard) | `status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' \| 'loading' = 'neutral'`<br>`heading: string = required`<br>`body: string = –`<br>`tint: boolean = false`<br>`actionLabel: string = –`<br>`closable: boolean = false`<br>`(action): void`<br>`(dismiss): void` |
| `ru-toast` (RuToast) | – |
<!-- api:end -->

## Options

`toaster.show()` takes a title and, optionally, these:

| Option | Values | Use it for |
| --- | --- | --- |
| `status` | `neutral` (default), `success`, `warning`, `info`, `danger`, `loading` | Green, amber, blue, red; `loading` stays until updated |
| `body` | string | The detail, one line |
| `action` | `{ label, run }` | One action, such as Undo. Running it also dismisses the toast |
| `placement` | `top-start`, `top-center`, `top-end`, `bottom-start`, `bottom-center`, `bottom-end` (default) | Where the stack sits |
| `tint` | boolean, default `false` | Washes the card in the status color (green, amber, blue, red; gray while loading). Neutral stays plain. App-wide: `provideRuToaster({ tint: true })` |
| `duration` | ms, default 4000 | Time on screen. Loading toasts stay until updated, whatever the duration |

The static `ru-toast-card` has the same `status`, `heading`, `body` and `tint`, plus `actionLabel`
(outputs `action`), and `closable` (outputs `dismiss`).

## Patterns

```ts
// Action toast: Undo
this.toaster.show({
  title: 'Invite sent',
  body: 'mara@ruby.dev can join now',
  action: { label: 'Undo', run: () => this.undo() },
});

// A task: loading, then success or error
this.toaster.promise(this.save(), {
  loading: 'Saving',
  success: 'Saved',
  error: 'Could not save',
});

// Update in place: the tint fades to the new status and the timer restarts
const ref = this.toaster.show({ title: 'Deploying', status: 'loading' });
// later
ref.update({ title: 'Deployed', status: 'success' });
```

## Design advice

- Title in sentence case, one line, no full stop ("Deployed"). The body adds the detail.
- Use `danger` only for a failure. It is announced assertively, so it interrupts.
- Add an action only when the user can use it. Undo is the common case.
- A loading toast never leaves by itself. Always update it or dismiss it.

## Accessibility and motion

- The toast region is a polite live region. `danger` is announced assertively.
- Keyboard focus inside a toast opens the stack and pauses the timers, so every message can be read
  (WCAG 2.2.1). Hover does the same.
- Motion: a new toast enters from its edge on the spring, with a short blur. Older toasts tuck behind
  the newest one. A toast leaves toward its edge, or along the swipe.
- A card's dismiss button shows on hover or focus and is labelled "Dismiss".

## Gotchas

- Add `provideRuToaster()` once in the app config. It sets the stack's gap, its three-toast limit
  and the 24px offsets. There is no `ru-toaster` element to add; the service renders the stack.
- A toast with an action lasts at least 10 seconds, but a `duration` you pass wins over that minimum.
- `update()` restarts the timer, so an update late in a toast's life gives it a full duration again.
- Without `tint` the status shows only in the words, and with it only as a quiet wash. Write titles
  that say the outcome ("Build failed", "Deploying"): color alone doesn't carry the status. A loading
  toast has no spinner. A `danger` toast is still announced assertively.
