---
name: Toast card
group: Overlays
classes: [RubyToastCard, RubyToast]
selectors: [ruby-toast-card, ruby-toast]
showcase: /toast
summary: A one-line notification pill with a status glyph, shown as a stack by the toaster service; reach for it to confirm a result that needs no answer
layer: +1
related: [inline-alert, banner, dialog-and-alert-dialog, button]
---

# Toast card

## Example structure

```text
button rubyButton
button rubyButton
```

A +1 pill with a small status glyph, one short line and an optional action, shown as a stack by
the `RubyToaster` service, or drawn on its own as a static card. The glyph morphs when the status
changes and spins while loading.

## Use it when / not when

- Confirm a finished action without interrupting: "Link copied", "Saved".
- Show a task that is running and then succeeds or fails: a loading toast, or `toaster.promise()`.
- A status inside a layout that stays put: `<ruby-toast-card>` used directly.
- A message the user must read and answer: [dialog-and-alert-dialog](dialog-and-alert-dialog.md).
- A problem that stays on the page until fixed: [inline-alert](inline-alert.md) or
  [banner](banner.md).

## Quick start

```ts
// app config: add once, next to provideRouter
import { provideRuby } from '@reazndev/ruby-ui';
import { withRubyToaster } from '@reazndev/ruby-ui/feedback';

providers: [provideRuby({}, withRubyToaster())]
```

`provideRubyToaster()` on its own does the same. Both take `placement` (`'bottom-end'`),
`duration` (4000), `maxToasts` (3), `gap` (12) and `offset` (24).

```ts
// in a component
import { inject } from '@angular/core';
import { RubyToastCard, RubyToaster } from '@reazndev/ruby-ui/feedback';
// imports: [RubyToastCard] for the static card below

private readonly toaster = inject(RubyToaster);

save(): void {
  this.toaster.show({ title: 'Link copied', status: 'success' });
}
```

```html
<!-- static card, no stack -->
<ruby-toast-card status="success" heading="Link copied" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-toast-card` (RubyToastCard) | `status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' \| 'loading' = 'neutral'`<br>`heading: string = required`<br>`description: string = –`<br>`actionLabel: string = –`<br>`closable: boolean = false`<br>`(action): void`<br>`(dismiss): void` |
| `ruby-toast` (RubyToast) | – |
<!-- api:end -->

## Options

`toaster.show()` takes a title and, optionally, these:

| Option | Values | Use it for |
| --- | --- | --- |
| `status` | `neutral` (default), `success`, `warning`, `info`, `danger`, `loading` | The glyph: bell, check, triangle, info, alert circle, spinner. `loading` stays until updated |
| `action` | `{ label, run }` | One action, such as Undo. Running it also dismisses the toast |
| `placement` | `top-start`, `top-center`, `top-end`, `bottom-start`, `bottom-center`, `bottom-end` (default) | Where the stack sits |
| `duration` | ms, default 4000 | Time on screen. Loading toasts stay until updated, whatever the duration |

The static `ruby-toast-card` has the same `status` and `heading`, plus `actionLabel`
(outputs `action`), and `closable` (outputs `dismiss`).

## Load the toaster on demand

If you only need the default toast settings, skip `withRubyToaster()` and `provideRubyToaster()`
at startup. Import the service in the action that needs it. Angular reuses the root instance.
The first toast waits for the import. Any eager use of the same components can still put them
in the initial bundle.

```ts
import { Injector, inject } from '@angular/core';

// In your component
private readonly injector = inject(Injector);

async saved(): Promise<void> {
  const { RubyToaster } = await import('@reazndev/ruby-ui/feedback');
  this.injector.get(RubyToaster).show({ title: 'Saved', status: 'success' });
}
```

Use the app provider instead if you need Ruby's stack spacing, offsets, layer or toast limit.
Without the provider, ng-primitives supplies those settings.

## Patterns

```ts
// Action toast: Undo
this.toaster.show({
  title: 'Block deleted',
  action: { label: 'Undo', run: () => this.undo() },
});

// A task: loading, then success or error
const request = Promise.resolve({ id: 42 }); // Replace with your save request.
this.toaster.promise(request, {
  loading: 'Saving',
  success: 'Saved',
  error: 'Could not save',
});

// Update in place: the glyph morphs to the new status and the timer restarts
const ref = this.toaster.show({ title: 'Deploying', status: 'loading' });
// later
ref.update({ title: 'Deployed', status: 'success' });
```

## Design advice

- One short line in sentence case, no full stop ("Link copied"). There is no body: put a long
  detail behind an action such as Logs. A longer line wraps and the pill grows into a rounded card.
- Use `danger` only for a failure. It is announced assertively, so it interrupts.
- Add an action only when the user can use it. Undo is the common case.
- A loading toast never leaves by itself. Always update it or dismiss it.

## Accessibility and motion

- The stack keeps each toast on its own layer as it settles after a swipe.
- The toast region is a polite live region. `danger` is announced assertively.
- Keyboard focus inside a toast opens the stack and pauses the timers, so every message can be read
  (WCAG 2.2.1). Hover does the same.
- Motion: a new toast enters from its edge with ease-out, with a short blur. Older toasts tuck behind
  the newest one, and their outline shrinks to its height as they go; on hover they fan out and grow
  back. A toast leaves toward its edge, or along the swipe.
- The dismiss button sits at the end of the pill, shows on hover or focus and is labelled "Dismiss". It keeps its space while hidden, so nothing shifts. On touch screens, which cannot hover, it always shows.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-toast-card-width` | Width of a toast in the stack | 356px |
| `--ruby-toast-card-gap` | Space between the glyph, text and buttons | 12px |
| `--ruby-toast-card-radius` | Corner radius; the G2 shape follows it | 24px |
| `--ruby-toast-card-font-size` | Text size | 14px |

Set them on one element, a container or `:root`. The toaster's stack opens in an overlay, so set
them on `:root` for toasts. See [Restyling](../restyling.md).

## Gotchas

- To configure the stack, add `withRubyToaster()` (or `provideRubyToaster()`) once in the app config. It sets the stack's
  gap, its three-toast limit and the 24px offsets, unless you pass `gap`, `maxToasts` or `offset`. There is no `ruby-toaster` element to add; the service renders the stack.
- A toast with an action lasts at least 10 seconds, but a `duration` you pass wins over that minimum.
- `update()` restarts the timer, so an update late in a toast's life gives it a full duration again.
- The glyph is decorative (`aria-hidden`), so the line has to say the outcome ("Can't save while
  offline"). A `danger` toast is announced assertively.
- `danger` uses an alert circle here, not the x the other feedback components use, so it never
  reads as a second dismiss button.

- Pass `description` for a second line or `closable: false` to hide the dismiss button. Await `ref.dismissed` to run cleanup after removal. Call `toaster.dismissAll()` when the session ends.

- Use `heading` on a toast card, section or empty state. The toaster accepts `heading` as an alias for `title` in `show`, `update` and `promise`.

## Complete example

```ts
import { Component, inject } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import {
  type RubyToastData,
  RubyToaster,
  type RubyToastPlacement,
  type RubyToastStatus,
} from '@reazndev/ruby-ui/feedback';
import { rubyRotateCw } from '@reazndev/ruby-ui/icons';

const SAMPLES: Record<RubyToastStatus, RubyToastData> = {
  success: { title: 'Link copied', status: 'success' },
  warning: { title: 'Credits are running low', status: 'warning' },
  info: { title: 'Pulled 3 changes from origin', status: 'info' },
  danger: { title: 'Can’t save while offline', status: 'danger' },
  loading: { title: 'Publishing', status: 'loading' },
  neutral: { title: 'Block deleted', status: 'neutral' },
};

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports],
  templateUrl: './example.html',
})
export class Example {
  private readonly toaster = inject(RubyToaster);
  private count = 0;
  private wins = 0;
  protected readonly retry = rubyRotateCw;
  protected readonly statusOrder: RubyToastStatus[] = [
    'success',
    'warning',
    'info',
    'danger',
    'neutral',
  ];
  protected show(
    withAction = false,
    duration = 4000,
    placement: RubyToastPlacement = 'bottom-end',
  ): void {
    const pick = this.statusOrder[this.count++ % this.statusOrder.length];
    this.toaster.show({
      ...SAMPLES[pick],
      placement,
      duration,
      action: withAction
        ? {
            label: pick === 'danger' ? 'Retry' : 'Undo',
            run: () => {
              /* The example has no external action. */
            },
          }
        : undefined,
    });
  }
  protected promise(): void {
    const ok = this.wins++ % 3 !== 2;
    const task = new Promise<number>((resolve, reject) =>
      setTimeout(() => (ok ? resolve(3) : reject(new Error('Demo publish failed'))), 2200),
    );
    this.toaster
      .promise(
        task,
        {
          loading: 'Publishing',
          success: (n) => ({
            title: `Published in ${n} s`,
            action: {
              label: 'Open',
              run: () => {
                /* The example has no external action. */
              },
            },
          }),
          error: {
            title: 'Publish timed out',
            action: { label: 'Retry', run: () => this.promise() },
          },
        },
        { placement: 'bottom-end' },
      )
      .catch(() => {
        /* The toast already displays the rejection. */
      });
  }
}
```

```html
<button
  rubyButton
  variant="primary"
  (click)="show()"
  >Show</button
>
<button
  rubyButton
  [icon]="retry"
  (click)="promise()"
  >Promise</button
>
```
