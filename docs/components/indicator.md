---
name: Indicator
group: Data display
classes: [RuIndicatorBadge]
selectors: [ru-indicator]
showcase: /disp-indicator
summary: A dot or count pinned to a corner of an avatar, icon or button, sitting in a concave pocket cut into it
layer: solid cap over the content
related: [badge, status-dot, avatar, sliding-number]
---

# Indicator

A dot, a count or a short word pinned to a corner of whatever it wraps. The content gets a concave
pocket cut around the mark with an even gap (the shape engine's G2 outline), so the mark sits in
its own space instead of covering the content. The mark and its pocket spring in and out together.

## Use it when / not when

- Unread counts on a bell, an inbox button or a person.
- Presence or "something new" dots on an avatar or an icon.
- A count or a status next to text: [badge](badge.md).
- A person's own presence: [avatar](avatar.md) has a `status` built in.

## Quick start

```ts
import { RuIndicatorBadge, RuAvatar } from '@reazndev/ruby-ui';
// imports: [RuIndicatorBadge, RuAvatar]
```

```html
<ru-indicator overlap="circle" [count]="unread()" label="unread messages">
  <ru-avatar name="Grace Hopper" />
</ru-indicator>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-indicator` | `count: number \| undefined = undefined`<br>`max: number = 99`<br>`text: string = –`<br>`showZero: boolean = false`<br>`disabled: boolean = false`<br>`tone: 'neutral' \| 'accent' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'accent'`<br>`position: 'top-end' \| 'top-start' \| 'bottom-end' \| 'bottom-start' = 'top-end'`<br>`overlap: 'rect' \| 'circle' = 'rect'`<br>`size: 'sm' \| 'md' = 'md'`<br>`processing: boolean = false`<br>`label: string = –` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
| --- | --- | --- |
| `count` | number | A count; above `max` (99) it shows `99+`. 0 hides the mark unless `showZero` |
| `text` | string | A short word instead ("New") |
| (neither) | | A dot |
| `position` | `top-end` (default), `top-start`, `bottom-end`, `bottom-start` | The corner; start and end follow the reading direction |
| `overlap` | `rect` (default), `circle` | `circle` puts the mark on a round content's edge at 45° |
| `tone` | badge tones, `accent` (default) | The mark's colour |
| `processing` | boolean | A ring pulses out: something is in progress |
| `size` | `md` (default), `sm` | `sm` for a dot on a 16px icon |
| `disabled` | boolean | Hide the mark; its pocket closes with it |
| `label` | string | Words for screen readers, read after the content |

## Design advice

- Keep ruby (`accent`) for "needs a look". Status dots use their status tone.
- Put the indicator on the thing it describes, not on its row.
- `processing` is for short waits; don't leave things pulsing.

## Accessibility and motion

- The mark is hidden from screen readers. Say what it means with `label` (read after the content)
  or in the wrapped control's own `aria-label` ("Notifications, 3 unread").
- Motion: the mark scales in on the spring and its pocket opens with it; counts roll with the
  sliding number. At Instant both appear at once and the pulse stops.

## Gotchas

- The class is `RuIndicatorBadge`: `RuIndicator` is the sliding indicator (`[ruIndicator]`).
- The pocket clips the wrapped content (and its shadow) with the outline; content that must not
  be clipped, such as an open popup, belongs outside the indicator.
