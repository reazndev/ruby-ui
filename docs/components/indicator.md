---
name: Indicator
group: Data display
classes: [RuIndicatorBadge]
selectors: [ru-indicator]
showcase: /disp-indicator
summary: A corner dot, label or rolling count pinned to an avatar, button or tile with an inverted concave cut-out drawn by the shape engine
layer: +1 raised pin with concave cut into the wrapped host
related: [badge, avatar, status-dot, sliding-number, icon-button]
---

# Indicator

Pins a dot, short label or rolling count to any corner of an avatar, icon button or tile. Where the
indicator overlaps, the wrapped host gets a G2 inverted (concave) cut-out drawn by the shape engine,
revealing whatever surface lies behind it.

## Use it when / not when

- Use it to pin an unread count, notification dot or live processing pulse to a corner of an avatar,
  icon button or tile.
- For a standalone status pill or inline count next to text, use [badge](badge.md).
- For a standalone status indicator dot next to a label, use [status-dot](status-dot.md).
- For a sliding active thumb inside tabs or menus, use the foundation `[ruIndicator]` directive
  ([sliding-indicator](sliding-indicator.md)).

## Quick start

```ts
import { RuAvatar, RuIndicatorBadge } from '@reazndev/ruby-ui';
// imports: [RuIndicatorBadge, RuAvatar]
```

```html
<ru-indicator [count]="unread()" tone="accent" position="top-right">
  <ru-avatar name="Ada Lovelace" shape="square" [size]="48" />
</ru-indicator>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-indicator` | `count: number \| undefined = undefined`<br>`label: string \| undefined = undefined`<br>`max: number = 99`<br>`position: 'top-left' \| 'top-right' \| 'bottom-right' \| 'bottom-left' = 'top-right'`<br>`tone: 'neutral' \| 'accent' \| 'success' \| 'warning' \| 'info' \| 'danger' = 'accent'`<br>`size: 'sm' \| 'md' \| 'lg' = 'md'`<br>`pulse: boolean = false`<br>`showZero: boolean = false`<br>`hidden: boolean = false`<br>`hostShape: 'auto' \| 'rect' \| 'circle' = 'auto'`<br>`aria-label: string \| undefined = undefined` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
| --- | --- | --- |
| `count` | `number \| undefined` | Rolling count pill via `ru-sliding-number`; omit for dot mode |
| `max` | number (default `99`) | Caps the display at `max+` (e.g. `99+`) |
| `label` | `string \| undefined` | Short text pill (e.g. `"New"`) when `count` is unset |
| `position` | `top-right` (default), `top-left`, `bottom-right`, `bottom-left` | Corner where the pin sits and the concave cut is carved |
| `tone` | `accent` (default), `neutral`, `success`, `warning`, `info`, `danger` | Pin color role |
| `pulse` | boolean | Soft expanding ring for live or processing states |
| `showZero` | boolean (default `false`) | Keeps the badge visible when `count` is `0` |
| `hostShape` | `auto` (default), `rect`, `circle` | Auto-detects circular vs rounded-rect hosts for ring bite vs corner notch |

## Patterns

```html
<!-- Presence dot with pulse on a circular avatar -->
<ru-indicator tone="success" pulse position="bottom-right" aria-label="Online">
  <ru-avatar name="Grace Hopper" [size]="44" />
</ru-indicator>

<!-- Unread count on a raised icon button -->
<ru-indicator [count]="alerts()" [max]="99" tone="danger">
  <button ruIconButton variant="raised" [icon]="ruBell" aria-label="Alerts"></button>
</ru-indicator>
```

## Design advice

- Use `accent` for unread counts and `success` / `warning` / `danger` for semantic states.
- Keep `pulse` for genuinely active or in-progress states, not static unread counts.

## Accessibility and motion

- Pass `aria-label` on `ru-indicator` (or describe the count in the wrapped button's `aria-label`).
- Count changes roll smoothly through `ru-sliding-number`, and the concave cut widens automatically
  as the badge grows (e.g. `9` → `10` → `99+`) via the shared `ResizeObserver`.
- The pulse animation scales with `--speed`, stops at Instant, and pauses off-screen or in hidden tabs.

## Gotchas

- The class is exported as `RuIndicatorBadge` (selector `ru-indicator`) so it never collides with
  the foundation `RuIndicator` (`[ruIndicator]`) sliding-thumb directive.
- Counts of `0` hide the pin (and remove the concave cut) unless `showZero` is set.
