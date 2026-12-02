---
name: Story
group: Social
classes: [RuStory, RuStoryRail, RuStoryViewer]
selectors: [button[ruStory], ru-story-rail, ru-story-viewer]
showcase: /soc-story
summary: An avatar in a ring that says there are new stories, a rail of them, and a full-screen viewer that grows out of the ring; reach for it for stories, status updates or highlights
layer: none (ring); +2 viewer, themed dark
related: [avatar, avatar-group, post, lightbox]
---

# Story

Three parts that work together:

- `button[ruStory]`: an avatar inside a ring. The ring splits into one arc per story. It has a ruby gradient while there are new stories, turns gray as they are seen, and is green for close friends.
- `ru-story-rail`: a row of rings that scrolls sideways. Pressing a ring opens the viewer, and the rail remembers what was seen.
- `RuStories.open()`: the viewer. It shows a 9:16 card with one progress bar per story. The card grows out of the ring's picture and shrinks back into it on close.

## Use it when / not when

- Use it for short-lived updates from people: stories, statuses, highlights.
- A person with no stories: [avatar](avatar.md). `[total]="0"` also draws no ring.
- Photos that only need to open larger: [lightbox](lightbox.md).
- Several people in a compact row without stories: [avatar-group](avatar-group.md).

## Quick start

```ts
import { RuStory, RuStoryRail, RuStoryUser } from '@reazndev/ruby-ui';
// imports: [RuStoryRail, RuStory]

protected readonly people: RuStoryUser[] = [
  { id: 'mia', name: 'Mia Chen', avatar: '/mia.jpg', items: [{ id: 'm1', src: '/s1.jpg', alt: 'Dunes at dusk' }] },
  { id: 'linus', name: 'Linus Park', close: true, seen: 1, items: [/* … */] },
];
```

```html
<ru-story-rail [users]="people" (seen)="store($event)" aria-label="Stories">
  <button ruStory name="Your story" src="/me.jpg" [total]="0" add named (click)="newStory()"></button>
</ru-story-rail>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `button[ruStory]` (RuStory) | `name: string = ''`<br>`src: string = –`<br>`size: number = 64`<br>`total: number = 1`<br>`seen: number = 0`<br>`close: boolean = false`<br>`add: boolean = false`<br>`named: boolean = false`<br>`loading: boolean = false`<br>from primitive: disabled |
| `ru-story-rail` (RuStoryRail) | `users: readonly RuStoryUser[] = []`<br>`size: number = 64`<br>`(seen): RuStorySeen`<br>`(opened): number`<br>`(closed): void` |
| `ru-story-viewer` (RuStoryViewer) | – |
<!-- api:end -->

`RuStories.open(config)` takes:

| Field | Type | What it does |
|---|---|---|
| `users` | `RuStoryUser[]` | The people to page through. Each has `id`, `name`, `avatar?`, `items`, `seen?` (how many items are seen) and `close?`. |
| `start` | `number` | Index of the person to start with. The viewer opens at their first unseen story. |
| `origin` | `(index, user) => HTMLElement \| null` | The ring (or any avatar element) for a person. The card grows out of it and lands back in it. Return `null` when the person is off screen, and the viewer fades instead. |
| `seen` | `(seen: RuStorySeen) => void` | Called the first time each story is shown. |
| `closed` | `() => void` | Called after the viewer has closed. |

A `RuStoryItem` is `{ id, src, alt, kind?: 'image' | 'video', duration?: ms (default 5000), postedAt? }`.

## Options

| Input on `ruStory` | Values, default | Use it for |
|---|---|---|
| `total` | `1` | One arc per story. `0` draws no ring. Above 40, the ring is drawn whole. |
| `seen` | `0` | Seen arcs turn gray one after another. When `seen >= total`, the whole ring is gray. |
| `close` | `false` | A green ring for close friends. |
| `add` | `false` | A ruby plus badge, cut into the picture: your own story. |
| `named` | `false` | The name under the ring, as in a rail. |
| `loading` | `false` | The ring breaks into dashes and turns while the stories load. |
| `size` | `64` | Outer size in px. The stroke and gap scale with it. |

## Patterns

```html
<!-- One ring of your own, opened with the service -->
<button #ring ruStory name="Mia Chen" [src]="mia.avatar" [total]="mia.items.length" [seen]="mia.seen"
        (click)="stories.open({ users: [mia], origin: () => ring })"></button>

<!-- A ring on a post's author: ru-post renders it and hands you the ring -->
<ru-post author="Mia Chen" story="unseen" (openStory)="stories.open({ users, start: 0, origin: () => $event.el })">…</ru-post>
```

## Design advice

- Use 56 to 72 px rings in a rail and 36 to 44 px rings on a post or comment header.
- Put seen people at the end of the rail. The rail keeps the order you give it.
- Always set `alt` on story items. The viewer has no caption to fall back on.

## Accessibility and motion

- Each ring is a button with a name such as "Mia Chen's story, 2 new" or "…, seen". The ring itself is decorative.
- The rail is a list with roving focus: Tab enters it and the arrow keys move between rings. Content you put inside comes first, in normal tab order.
- The viewer is a modal dialog. Right and Left step through stories, Space or K pauses, M mutes a video, Escape closes. Focus returns to the ring. A polite live region reads "Mia Chen, story 2 of 3".
- Pointer: tapping the left third goes back and the rest goes forward. Holding pauses and hides the bars. Swiping sideways changes person, and swiping down closes. On desktop, arrow buttons sit beside the card.
- Motion: the card grows out of the ring on the calm spring, from the picture's circle to its G2 corners, while the avatar fades out and the bars fade in. Changing person slides with a sideways blur. Seen arcs fade gray one after another. At Instant, nothing animates, but stories still advance on their timers.
- The timer pauses while the tab is hidden, while a video buffers and while the card grows.

## Gotchas

- `seen` on a ring is an input. The rail tracks seen counts for its own rings during the session, but a ring you place yourself only changes when you update `seen` from the `seen` callback.
- Videos start muted so they can autoplay. The mute button unmutes them.
- Ring IDs must be unique per person (`id`), because the rail tracks people by them.
