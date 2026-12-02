---
name: Like toggle
group: Social
classes: [RuLike]
selectors: [button[ruLike]]
showcase: /soc-post
summary: A heart (or any icon) that fills, pops and bursts when on, with an optional rolling count; reach for it for likes, saves and favorites
layer: none (ghost)
related: [post, comment, toggle-button, icon-button]
---

# Like toggle

A ghost button whose icon fills when it is on. Turning it on plays a pop and a small burst. With a
count, the number sits beside the icon and rolls when it changes.

## Use it when / not when

- Use it for likes, favorites and saves on posts, comments and cards.
- An on/off setting with a label: [toggle-button](toggle-button.md) or [switch](switch.md).
- An action that is not a state: [icon-button](icon-button.md).

## Quick start

```ts
import { RuLike, ruBookmark } from '@reazndev/ruby-ui';
// imports: [RuLike]
```

```html
<button ruLike [(liked)]="liked" [(count)]="likes"></button>
<button ruLike [icon]="ruBookmark" tone="neutral" label="Save" [(liked)]="saved"></button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `button[ruLike]` | `[(liked)]: boolean = false`<br>`[(count)]: number \| null = null`<br>`icon: RuIconData = ruHeart`<br>`label: string = 'Like'`<br>`tone: 'accent' \| 'neutral' = 'accent'`<br>`size: 'sm' \| 'md' = 'md'`<br>`compact: boolean = false`<br>from primitive: disabled |
<!-- api:end -->

## Options

- `tone`: `accent` (default) is ruby when on, for likes. `neutral` uses the text color, for saves.
- `count`: `null` (default) shows only the icon. A number shows beside it and moves by one with each toggle.
- `compact`: shows 1.2K instead of a rolling 1,204. `ruCompactCount(n)` formats numbers the same way.
- `pop()`: plays the reaction without changing the state. [Post](post.md) uses it after a double tap.

## Accessibility and motion

- `aria-pressed` carries the state. The name is `label`, plus the count when there is one ("Like, 12").
- The pop and burst follow the global speed. At Instant only the fill changes.

## Gotchas

- Bind `count` two-way. Otherwise the shown number drifts from yours after a toggle.
- The fill works on icons drawn as closed shapes (heart, bookmark, star). Open strokes fill oddly.
