---
name: Banner
group: Feedback and status
classes: [RubyBanner]
selectors: [ruby-banner]
showcase: /banner
summary: A full-width notice across the top of a page or panel that applies to the whole view, with a status icon and optional action and dismiss
layer: −1 (the bar is a recessed card)
related: [inline-alert, toast-card, status-dot, empty-state-block]
---

# Banner

## Example structure

```text
div
  ruby-banner
```

A recessed card across a page or panel that carries one status notice, with a status icon, an
optional action and an optional dismiss that collapses its height.

## Use it when / not when

- Use it for a notice that holds for the whole view: billing fails, scheduled maintenance, a
  domain is verified.
- For a message inside a form, card or section, [Inline alert](inline-alert.md) uses the same status icons and announces only danger alerts.
- The result of an action that should fade away (Saved, Deleted): [toast-card](toast-card.md).
- An empty list or panel: [empty-state-block](empty-state-block.md).
- The live state of one thing (online, building): [status-dot](status-dot.md).

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyBanner } from '@reazndev/ruby-ui/feedback';
// imports: [RubyBanner, RubyButtonImports]
```

```html
<ruby-banner status="warning" dismissible>
  Billing fails in 3 days.
  <button rubyButton size="sm" rubyBannerAction>Update card</button>
</ruby-banner>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-banner` | `status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'info'`<br>`icon: RubyIconData = –`<br>`dismissible: boolean = false`<br>`[(open)]: boolean = true` |
<!-- api:end -->

## Options

| `status` | Icon | Use it for |
|---|---|---|
| `info` (default) | info | Maintenance, news, neutral notices |
| `success` | check | A confirmed state: domain verified |
| `warning` | triangle alert | Something will break soon: quota, expiry |
| `danger` | x | Something is broken now: failed payments |
| `neutral` | bell | An announcement that is not a status |

- `icon`: replaces the status icon. The colors still follow `status`.
- `dismissible`: adds a close button labelled "Dismiss".
- `[(open)]`: two-way. Set it to `false` to collapse the banner, `true` to show it again.

## Patterns

```html
<!-- Dismissible notice, action in the banner -->
<ruby-banner status="info" dismissible [(open)]="maintenanceOpen">
  Maintenance on Sunday, 02:00 to 03:00 UTC.
  <button rubyButton size="sm" rubyBannerAction>Details</button>
</ruby-banner>

<!-- Problem that must stay visible: not dismissible -->
<ruby-banner status="danger">
  Payments are failing. Check your card.
  <button rubyButton size="sm" rubyBannerAction>Fix payment</button>
</ruby-banner>

<!-- Bring back a dismissed banner -->
<button rubyButton size="sm" variant="ghost" (click)="maintenanceOpen.set(true)">Show notice</button>
```

## Design advice

- Show one notice per banner. Stacking several at the top reads as noise; put the most severe first.
- Use `danger` only for something broken now, and `warning` for something that will break soon.
- Make a banner dismissible only when the user can safely ignore it. A failing payment is not.
- Keep the text to one or two sentences. The action goes in the banner, not in a second line of text.
- Place it outside cards. It is a card itself, so inside another card it would sink a second step.

## Accessibility and motion

- Every banner except `danger` has `role="status"`. `danger` has `role="alert"`, so it is announced at once. Render the banner when the notice applies.
- Dismissing moves focus to the next tabbable element after the banner, or the previous one if there
  is none after it. Focus never drops to the page body.
- Opening and dismissing animate the height with the content fading along. The content below moves
  up with it. At Instant the change is immediate.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-banner-height` | Minimum height | 52px |
| `--ruby-banner-padding` | Left and right padding | 10px |
| `--ruby-banner-gap` | Space between the icon, text and actions | 10px |
| `--ruby-banner-radius` | Corner radius; the G2 shape follows it | `min(--r-card, 16px)` |
| `--ruby-banner-font-size` | Text size | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Content without `rubyBannerAction` lands in the text column. Only the element with that attribute
  goes to the action slot.
- The height animation runs when `open` changes. Removing the banner with `@if` skips it.
- The first `open` value is applied without animation, so a banner that starts closed stays closed
  on load.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyBanner, type RubyStatus } from '@reazndev/ruby-ui/feedback';

@Component({
  selector: 'app-example',
  imports: [RubyBanner],
  templateUrl: './example.html',
})
export class Example {
  protected readonly statuses: Array<{ status: RubyStatus; text: string }> = [
    { status: 'info', text: 'Maintenance on Sunday, 02:00 to 03:00 UTC.' },
    { status: 'success', text: 'Your domain is verified.' },
    { status: 'warning', text: 'You have used 90% of your build minutes.' },
    { status: 'danger', text: 'Payments are failing. Check your card.' },
    { status: 'neutral', text: 'New: run previews on every branch.' },
    {
      status: 'info',
      text: 'Scheduled maintenance: the dashboard and the API are read only on Sunday from 02:00 to 03:00 UTC while the database moves to a new region. Deploys queued in that window start right after.',
    },
  ];
}
```

```html
<div class="stack">
  @for (s of statuses; track $index) {
    <ruby-banner
      [status]="s.status"
      dismissible
      >{{ s.text }}</ruby-banner
    >
  }
</div>
```
