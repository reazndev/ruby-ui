---
name: Message scroller
group: AI
classes: [RuMessageScroller]
selectors: [ru-message-scroller]
showcase: /ai-scroller
summary: A scroller that follows new content at the bottom and offers a jump back that counts what arrived; for logs, feeds and streams
layer: content's own; jump pill +2
related: [thread, streaming-text, scroll-area, virtual-list]
---

# Message scroller

Sticks to the bottom while entries arrive or an entry grows, lets go when the reader scrolls up,
and floats a control to jump back. The control is a round arrow while the reader is only scrolled
up; once new entries arrive below it stretches into a pill that counts them ("↓ 3 new").

## Use it when / not when

- Build and deploy logs, activity feeds, live transcripts: anything that grows at the bottom.
- A chat: [thread](thread.md), which has the same scroller (and the same count) built in.
- A long static list: [scroll area](scroll-area.md) or [virtual list](virtual-list.md).

## Quick start

```ts
import { RuMessageScroller } from '@reazndev/ruby-ui';
// imports: [RuMessageScroller]
```

```html
<ru-message-scroller style="height: 320px" aria-label="Build log">
  @for (line of lines(); track line.id) { <div>{{ line.text }}</div> }
</ru-message-scroller>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-message-scroller` as ruMessageScroller | `threshold: number = 70`<br>`start: 'start' \| 'end' = 'end'`<br>`role: 'log' \| 'feed' \| 'region' = 'log'`<br>`aria-label: string = ''`<br>`newLabel: string = 'new'`<br>`countSelector: string = ''`<br>`countNew: boolean = true` |
<!-- api:end -->

## Options

| Input | Values | Use it for |
| --- | --- | --- |
| `threshold` | px (70) | How close to the bottom still counts as at the bottom |
| `start` | `end` (default), `start` | Open at the newest or the oldest entry |
| `role` | `log` (default), `feed`, `region` | The scroller's role |
| `countNew`, `countSelector` | boolean (true), selector | Whether and which direct children count as new entries |
| `newLabel` | string ("new") | The word after the count |

Methods: `toLatest()` and `scrollTo(entry)`.

## Accessibility and motion

- The viewport is focusable so keyboards can scroll it, and it is not live: screen readers aren't
  read every line. Announce what matters (a failed step) with the announcer.
- The jump control's label includes the count ("3 new, jump to latest"); after a jump focus moves to
  the scroller, not the page.
- Motion: following uses smooth scrolling (instant at Instant); the pill grows out of the arrow on
  the spring and its count rolls.

## Gotchas

- Give it a height (or put it in a flex column); it scrolls inside itself.
- Only direct children count as entries; text growing inside an entry keeps the plain arrow.
