---
name: Status dot
group: Feedback and status
classes: [RubyStatusDot]
selectors: [ruby-status-dot]
showcase: /status-dot
summary: A small colored dot in a tinted ring for a state such as online, building or failed, shown next to a text label
layer: none
related: [banner, inline-alert, badge, chip, spinner, avatar]
---

# Status dot

## Example structure

```text
ul
  li
    ruby-status-dot
```

A 14 px dot in a tinted ring that gives a state a color at a glance. It is decorative next to its text,
and it can run an arc around the ring while work is in progress.

## Use it when / not when

- The state of one item in a list or row: a deployment, a service, a teammate's presence.
- A page or panel notice: [banner](banner.md). A form or card message: [inline-alert](inline-alert.md).
- A count or tag: [badge](badge.md) or [chip](chip.md).
- A wait on one action: [spinner](spinner.md).

## Quick start

```ts
import { RubyStatusDot } from '@reazndev/ruby-ui/feedback';
// imports: [RubyStatusDot]
```

```html
<ruby-status-dot status="success" /> Ready
<ruby-status-dot status="warning" pulse label="Building" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-status-dot` | `status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'neutral'`<br>`pulse: boolean = false`<br>`label: string = –` |
<!-- api:end -->

## Options

| `status` | Color | Use it for |
|---|---|---|
| `neutral` (default) | Quiet gray | Inactive, unknown, not started |
| `success` | Green | Online, passed, ready |
| `warning` | Amber | Needs attention, degraded |
| `info` | Blue | Informational, queued |
| `danger` | Red | Failed, offline, blocked |

- `pulse`: an arc runs around the ring. Use it for work in progress only.
- `label`: gives the dot its own accessible name. Without it the dot is decorative.

## Patterns

```html
<!-- Decorative: the text carries the state -->
<span class="row"><ruby-status-dot status="success" /> api is up</span>

<!-- Standing alone: give it a label -->
<ruby-status-dot status="danger" label="Offline" />

<!-- In progress -->
<ruby-status-dot status="info" pulse label="Syncing" />
```

## Design advice

- Always pair the dot with a text label. Color alone never carries the state.
- Use `pulse` only for work in progress. A static `warning` already says "needs attention".
- Use `neutral` for inactive or unknown, not the brand color. Ruby is for actions, not states.
- Use the same status set as banners and alerts so the same color means the same thing everywhere.

## Accessibility and motion

- Without `label` the dot is `aria-hidden`, so the text next to it must say the state.
- With `label` it is `role="img"` with that name.
- The pulse arc runs at the global speed. When `pulse` turns off, the arc stops and fades out. At Instant, and when reduced motion starts the speed at
  Instant, `pulse` has no effect and the dot is still.
- Color changes ease over the morph duration.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-status-dot-size` | Width and height of the ring; the dot inside stays 6px | 14px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `pulse` without `label` is still decorative. Add `label` if the moving dot is the only state cue.
- It has no layer. The tinted ring is its own paint, not a surface.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyStatusDot, type RubyStatus } from '@reazndev/ruby-ui/feedback';

@Component({
  selector: 'app-example',
  imports: [RubyStatusDot],
  templateUrl: './example.html',
})
export class Example {
  protected readonly states: Array<{ status: RubyStatus; text: string; pulse?: boolean }> = [
    { status: 'success', text: 'Ready' },
    { status: 'warning', text: 'Building', pulse: true },
    { status: 'info', text: 'Deploying', pulse: true },
    { status: 'danger', text: 'Failed' },
    { status: 'neutral', text: 'Queued' },
  ];
}
```

```html
<ul>
  @for (s of states; track s.text) {
    <li
      ><ruby-status-dot
        [status]="s.status"
        [pulse]="!!s.pulse"
      />{{ s.text }}</li
    >
  }
</ul>
```
