---
name: Icon state
group: Foundations
classes: [RubyIconState]
selectors: [ruby-icon-state]
showcase: /icons
summary: An icon that shows what its action is doing (busy, done, error) and runs one-off reactions like a bell ring or a send fly
layer: none
related: [icon, copy-button, icon-button, toast-card]
---

# Icon state

An icon that shows what its action is doing: `busy` spins, `done` pops to a check, `error` tilts
an X. `play()` runs a one-off reaction on demand.

## Use it when / not when

- Use it on a button or toast whose action has a result: save (busy, then done), copy (done),
  send (fly), notify (ring).
- A glyph that never changes: [icon](icon.md).
- A copy button with its own label swap: [copy-button](copy-button.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubyIconState, rubyBell, rubyCopy } from '@reazndev/ruby-ui/icons';
// imports: [RubyIconState]

// In the component
protected readonly rubyCopy = rubyCopy;
protected readonly copied = signal(false);

async copy() {
  await navigator.clipboard.writeText(location.href);
  this.copied.set(true);
}
protected readonly rubyBell = rubyBell;
```

```html
<button type="button" class="icon" aria-label="Copy link" (click)="copy()">
  <ruby-icon-state [icon]="rubyCopy" [state]="copied() ? 'done' : 'idle'" />
</button>

<button type="button" aria-label="Notify" (click)="bell.play()">
  <ruby-icon-state #bell [icon]="rubyBell" />
</button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-icon-state` | `icon: RubyIconData = required`<br>`state: 'idle' \| 'busy' \| 'done' \| 'error' = 'idle'`<br>`morph: 'ease' \| 'spring' \| 'stagger' = 'stagger'`<br>`reaction: 'spin' \| 'ring' \| 'pop' \| 'fly' \| 'shake' = –` |
<!-- api:end -->

## Options

| `state` | Shows | Movement |
|---|---|---|
| `idle` (default) | `icon` | None |
| `busy` | Loader circle, spinning a turn every 800 ms at speed 1 | Turns until the state ends, then lands upright |
| `done` | Check | Pops as the check lands |
| `error` | X | Tilts once and straightens |

`play()` runs one reaction. Its default follows the icon name: bell rings, send flies, refresh-cw
and rotate-cw spin, anything else pops. The `reaction` input overrides that.

| `reaction` | Looks like | Use it for |
|---|---|---|
| `spin` | One full turn | Refresh, rotate |
| `ring` | Single tilt from the top | Bell, notifications |
| `pop` | Grow to full size | Confirmation, a count bump |
| `fly` | Out to the top right, back in from the bottom left | Send |
| `shake` | A single tilt | Rejected or failed |

## Patterns

```ts
import { rubyCheck } from '@reazndev/ruby-ui/icons';

// In the component
protected readonly rubyCheck = rubyCheck;
```

```html
<!-- An async save: the state follows the request -->
<button type="button" class="icon" aria-label="Save" (click)="save()">
  <ruby-icon-state [icon]="rubyCheck"
    [state]="saving() ? 'busy' : failed() ? 'error' : saved() ? 'done' : 'idle'" />
</button>

<!-- A signal that is not a lasting state: play it when a message arrives -->
<ruby-icon-state #bell [icon]="rubyBell" reaction="ring" />
```

```ts
import { viewChild } from '@angular/core';

readonly bell = viewChild.required<RubyIconState>('bell');
notify() { this.bell().play(); }
```

## Design advice

- Use the state for a lasting condition, `play()` for a moment.
- Keep the icon that names the action (copy, save, send). Don't add a second label swap for the
  same event.
- Return to `idle` once the feedback has been seen. The component won't do it for you.
- Use `fly` only for send-like actions.

## Accessibility and motion

- The host is `aria-hidden`. The wrapping control needs an `aria-label` that names the action, not
  the state.
- Announce results that are not otherwise visible (a toast, or a live region).
- Motion follows the [global speed](../terms.md#speed-and-instant). Reduced motion starts at Instant, where states change without
  any movement.

## Gotchas

- Leaving `busy` lands the spinner upright with an ease; don't reset the rotation yourself.
- An explicit `reaction` input replaces the icon-name default for `play()`. An argument to `play()`
  replaces both.
- Reactions need the Web Animations API. Without it the icon still changes state, with no motion.
- Only the glyph changes. Put the label outside it.
