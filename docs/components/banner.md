---
name: Banner
group: Feedback and status
classes: [RuBanner]
selectors: [ru-banner]
showcase: /fb-banner
summary: A full-width notice across the top of a page or panel that applies to the whole view, with a status icon and optional action and dismiss
layer: +1 (the bar is a raised card)
related: [inline-alert, toast-card, status-dot, empty-state-block]
---

# Banner

A raised card across a page or panel that carries one status notice, with a status icon, an
optional action and an optional dismiss that collapses its height.

## Use it when / not when

- Use it for a notice that holds for the whole view: billing fails, scheduled maintenance, a
  domain is verified.
- A message inside one form, card or section: [inline-alert](inline-alert.md).
- The result of an action that should fade away (Saved, Deleted): [toast-card](toast-card.md).
- An empty list or panel: [empty-state-block](empty-state-block.md).
- The live state of one thing (online, building): [status-dot](status-dot.md).

## Quick start

```ts
import { RuBanner, RuButton } from '@reazndev/ruby-ui';
// imports: [RuBanner, RuButton]
```

```html
<ru-banner status="warning" dismissible>
  Billing fails in 3 days.
  <button ruButton size="sm" ruBannerAction>Update card</button>
</ru-banner>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-banner` | `status: 'neutral' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'info'`<br>`icon: RuIconData = –`<br>`dismissible: boolean = false`<br>`[(open)]: boolean = true` |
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
<ru-banner status="info" dismissible [(open)]="maintenanceOpen">
  Maintenance on Sunday, 02:00 to 03:00 UTC.
  <button ruButton size="sm" ruBannerAction>Details</button>
</ru-banner>

<!-- Problem that must stay visible: not dismissible -->
<ru-banner status="danger">
  Payments are failing. Check your card.
  <button ruButton size="sm" ruBannerAction>Fix payment</button>
</ru-banner>

<!-- Bring back a dismissed banner -->
<button ruButton size="sm" variant="ghost" (click)="maintenanceOpen.set(true)">Show notice</button>
```

## Design advice

- Show one notice per banner. Stacking several at the top reads as noise; put the most severe first.
- Use `danger` only for something broken now, and `warning` for something that will break soon.
- Make a banner dismissible only when the user can safely ignore it. A failing payment is not.
- Keep the text to one or two sentences. The action goes in the banner, not in a second line of text.
- Place it outside cards. It is a +1 surface, so inside a +1 card it would be raised on raised, which the layer rules do not allow.

## Accessibility and motion

- Every banner except `danger` has `role="status"`. `danger` has `role="alert"`, so it is announced at once. Render the banner when the notice applies.
- Dismissing moves focus to the next tabbable element after the banner, or the previous one if there
  is none after it. Focus never drops to the page body.
- Opening and dismissing animate the height with the content fading along. The content below moves
  up with it. At Instant the change is immediate.

## Gotchas

- Content without `ruBannerAction` lands in the text column. Only the element with that attribute
  goes to the action slot.
- The height animation runs when `open` changes. Removing the banner with `@if` skips it.
- The first `open` value is applied without animation, so a banner that starts closed stays closed
  on load.
