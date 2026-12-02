---
name: Comment
group: Social
classes: [RuComment]
selectors: [ru-comment]
showcase: /soc-comment
summary: A comment with avatar, name, time, text, like and reply, with nested replies on a thread line; reach for it for comments under posts, docs or tasks
layer: none (sits on the surface around it)
related: [post, like-toggle, avatar, message]
---

# Comment

One comment: avatar, name, an optional badge, relative time, the text, and a row with like and
reply. Replies are `ru-comment`s nested inside. A thread line runs from the avatar and bends into
each reply. When more replies exist than are loaded, a "View n more replies" button asks for them.

## Use it when / not when

- Use it for comments and replies under a post, document, task or video.
- Chat turns with an assistant: [message](message.md).
- A log of events: [timeline](timeline.md).

## Quick start

```ts
import { RuComment } from '@reazndev/ruby-ui';
// imports: [RuComment]
```

```html
<ru-comment author="Linus Park" src="/linus.jpg" [time]="c.at" [(liked)]="c.liked" [(likes)]="c.likes"
            [replies]="c.replyCount" (reply)="replyTo(c)" (loadReplies)="load(c)">
  The light on the left dune is unreal.
  <button ruCommentMenu ruIconButton size="sm" [icon]="ruMoreHorizontal" aria-label="Comment options" [ruMenuTrigger]="menu"></button>
  @for (r of c.loadedReplies; track r.id) {
    <ru-comment [author]="r.author" [time]="r.at" [likes]="r.likes">{{ r.text }}</ru-comment>
  }
</ru-comment>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-comment` | `author: string = required`<br>`src: string = –`<br>`time: RuTimeInput = –`<br>`badge: string = –`<br>`edited: boolean = false`<br>`pending: boolean = false`<br>`[(liked)]: boolean = false`<br>`[(likes)]: number \| null = 0`<br>`replies: number = 0`<br>`[(expanded)]: boolean = true`<br>`(reply): void`<br>`(loadReplies): void` |
<!-- api:end -->

## Options

- `badge`: a short ruby tag after the name, such as "Author" or "Creator".
- `likes`: the like count. `null` hides the number. Like with `[(liked)]` and `[(likes)]` to keep them in step.
- `replies`: all replies, loaded or not. The difference from the nested comments becomes "View n more replies", which emits `loadReplies`.
- `expanded` (`true`): replies shown. "Hide replies" and "Show n replies" toggle it.
- `pending`: still sending. The comment is faded, shows "Sending…" and has no actions.
- `edited`: adds "edited" after the time.
- Slots: the text is the default content. `[ruCommentMenu]` shows on hover and focus, and always on touch. Nested `ru-comment`s are the replies.

## Design advice

- Nest one level, as most feeds do. Deeper nesting works, but each level costs 36 px of width.
- Use `<p>` elements for multi-paragraph text. Links take the accent color.
- Inside a raised card, the line color is mixed against the card. Elsewhere, set `--comment-ground` to the surface color so the line stays opaque.

## Accessibility and motion

- A top-level comment is an `article` named by its header. Replies form a list labelled "Replies to …", and each reply is a list item.
- The like button announces its state and count. The time is a `<time>` element with an ISO `datetime`.
- Opening and closing replies animates the height, and new replies fade in. At Instant they appear at once.

## Gotchas

- `liked` and `likes` are models. Pass `[liked]="true"`, not a bare `liked` attribute.
- Content children are found per comment, so replies must be direct `ru-comment` children, not wrapped in another element.
