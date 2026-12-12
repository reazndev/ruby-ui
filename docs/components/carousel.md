---
name: Carousel
group: Media
classes: [RuCarousel, RuSlide]
selectors: [ru-carousel, [ruSlide]]
showcase: /media-carousel
summary: A row of slides you swipe or step through with buttons and dots, or a card deck that fans out; use it for a few photos or cards in one place
layer: −1 (dot tray), +1 (buttons and thumb)
related: [image, lightbox, marquee, expand-gallery, icon-button]
---

# Carousel

A set of slides in one place, moved by swipe, drag, arrow keys or buttons, in a peeking row or a deck of cards.

## Use it when / not when

- Use it for a few slides the user steps through: photos, cards, onboarding steps.
- Everything visible at once: a grid, not a carousel.
- A loop that moves by itself with nothing to act on: [marquee](marquee.md).
- Photos that open full screen: put a [lightbox](lightbox.md) trigger on each image.
- Switching between sections of one view: [tabs](tabs.md).
- One photo: [image](image.md).

## Quick start

```ts
import { RuCarousel, RuImage, RuSlide } from '@reazndev/ruby-ui';
// imports: [RuCarousel, RuImage, RuSlide]
```

```html
<ru-carousel label="Projects" [(index)]="i">
  <ru-image ruSlide src="a.jpg" alt="Dunes" ratio="4/5" />
  <ru-image ruSlide src="b.jpg" alt="Orbs" ratio="4/5" />
</ru-carousel>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-carousel` (RuCarousel) | `look: 'peek' \| 'deck' = 'peek'`<br>`label: string = required`<br>`[(index)]: number = 0` |
| `[ruSlide]` (RuSlide) | – |
<!-- api:end -->

## Options

| Look | Looks like | Use it for |
|---|---|---|
| `peek` (default) | A row of cards, centred, neighbours peeking in and dimmed; dots in a tray | Photos and cards you browse in order. Stops at both ends. |
| `deck` | A stack of cards that fans out on hover; a count instead of dots | A few hero cards where the stack is the point. Loops. |

- `label` names the carousel for screen readers. Required.
- `[(index)]` is the active slide, two-way. Set it to jump; read it to sync other UI.
- Peek slides are at most 280px wide and at least 72% of the row. Plan content for that width.

## Patterns

```html
<!-- Two-way index: a button jumps back to the first slide -->
<ru-carousel label="Covers" [(index)]="current">
  @for (c of covers; track c.src) {
    <ru-image ruSlide [src]="c.src" [alt]="c.alt" ratio="4/5" />
  }
</ru-carousel>
<button ruButton variant="ghost" (click)="current.set(0)">Back to first</button>

<!-- Deck of hero cards -->
<ru-carousel look="deck" label="Featured">
  <article ruSlide class="card">…</article>
  <article ruSlide class="card">…</article>
</ru-carousel>
```

`current` is a `signal(0)` in the component.

## Design advice

- Use `peek` by default. Use `deck` only for a few cards where the stacking is the design.
- Keep slides to a handful. Twenty slides is a list problem: use a grid or a table.
- Give slides one ratio so the row does not jump in height as it moves.
- The buttons and dots are +1 controls in a −1 tray.

## Accessibility and motion

- The track is focusable. Arrow keys, Home and End move one slide or go to the ends; the active slide shows a focus ring.
- The buttons are labelled Previous and Next slide; dots are labelled Slide 1, Slide 2 and so on. Each slide reads as "n of m".
- The track is a polite live region, so slide changes are announced.
- Motion: peek travels as a scrolling row with blur while it moves fast; a mouse drag coasts after release and stretches like a rubber band past either end, then eases back; touch scrolls natively with snapping. Held arrow keys take short moves that keep up with key repeat. Buttons and dots move the thumb in the direction of travel. The deck throws the top card to the back, or drags it away. At Instant every move jumps.

## Gotchas

- `ruSlide` must sit directly inside `ru-carousel`. A wrapper `div` hides the slide from the count.
- `label` is required; the component does not render without it.
- `deck` loops, so Next on the last slide goes to the first. `peek` stops, and its buttons disable at the ends.
- Slides cannot be dragged as images; the track blocks native image drag on purpose.
