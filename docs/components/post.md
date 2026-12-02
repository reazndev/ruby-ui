---
name: Post
group: Social
classes: [RuPost]
selectors: [ru-post]
showcase: /soc-post
summary: A feed card with author, media, like, comment, share and save, likes, a folding caption, a comments preview and a composer slot; double tap the media to like
layer: +1
related: [story, comment, like-toggle, image, carousel]
---

# Post

A raised card for a feed. It has the author on top (with a story ring when they have stories), the
media inset with parallel G2 corners, a row of actions, the like count, a caption that folds after
two lines, a link to all comments, a few comments, the time and a slot for a composer.
Double-tapping the media likes the post, and a heart pops where the finger landed.

## Use it when / not when

- Use it for user posts in a feed: photos, carousels, clips.
- A product or article tile: [feature-card](feature-card.md) or [card-and-notch-card](card-and-notch-card.md).
- A text-only update with replies: [comment](comment.md).

## Quick start

```ts
import { RuComment, RuImage, RuPost } from '@reazndev/ruby-ui';
// imports: [RuPost, RuImage, RuComment]
```

```html
<ru-post author="Mia Chen" src="/mia.jpg" subtitle="Lisbon" story="unseen" [time]="p.at"
         [(liked)]="p.liked" [(likes)]="p.likes" [(saved)]="p.saved" [comments]="48"
         (comment)="composer.focus()" (openComments)="showAll()" (openStory)="openStory($event)">
  <button ruPostMenu ruIconButton [icon]="ruMoreHorizontal" aria-label="Post options"></button>
  <ru-image ruPostMedia src="/dunes.jpg" alt="Dunes at dusk" ratio="4/5" />
  <span ruPostCaption>Golden hour, again. <a href="/tags/dunes">#dunes</a></span>
  <ru-comment author="Linus Park" [likes]="12">So good</ru-comment>
  <form ruPostFooter>…</form>
</ru-post>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-post` | `author: string = required`<br>`src: string = –`<br>`subtitle: string = –`<br>`time: RuTimeInput = –`<br>`story: 'none' \| 'unseen' \| 'seen' \| 'close' = 'none'`<br>`[(liked)]: boolean = false`<br>`[(likes)]: number = 0`<br>`[(saved)]: boolean = false`<br>`comments: number = 0`<br>`doubleTap: boolean = true`<br>`(comment): void`<br>`(share): void`<br>`(openComments): void`<br>`(openStory): RuStory` |
<!-- api:end -->

## Options

- `story`: `none` (default), `unseen`, `seen` or `close` puts a story ring around the author. `(openStory)` gives you the `RuStory` ring, so `RuStories.open({ origin: () => ring.el })` grows the viewer out of it.
- `likes` and `liked`: the like button and double tap keep both in step. With 0 likes the line reads "Be the first to like this".
- `comments`: above 0, a "View all n comments" link emits `openComments`.
- `doubleTap` (`true`): set it to false when the media has its own double-tap behavior.
- Slots: `[ruPostMedia]` (a `ru-image`, `ru-carousel` or video), `[ruPostCaption]`, `[ruPostMenu]`, `ru-comment` previews and `[ruPostFooter]`.
- `like()` likes the post from code and plays the pop.

## Design advice

- Use one ratio per feed: `4/5` or `1` for photos.
- Show two comments at most and link to the rest.
- Keep the caption to plain text, mentions and tags. It folds after two lines with a "more" button.

## Accessibility and motion

- The post is an `article` named by the author and described by the caption.
- Like and save are toggles with `aria-pressed`. Comment and share are labelled icon buttons.
- A double tap is a pointer shortcut. The like button does the same from the keyboard.
- Motion: the like button pops and bursts, the like count rolls, and the double-tap heart springs in at the finger and floats off. At Instant only the state changes.

## Gotchas

- Taps on buttons and links inside the media (carousel arrows, a mute toggle) never count toward a double tap.
- `liked`, `likes` and `saved` are models. Pass `[saved]="true"`, not a bare attribute.
