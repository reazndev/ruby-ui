---
name: Carousel
group: Media
classes: [RubyCarousel, RubySlide]
selectors: [ruby-carousel, [rubySlide]]
showcase: /carousel
summary: A row of slides you swipe or step through with buttons and dots, or a stacked card deck; use it for a few photos or cards in one place
layer: −1 (dot tray), +1 (buttons and thumb)
related: [image, lightbox, marquee, expand-gallery, icon-button]
---

# Carousel

## Example structure

```text
ruby-carousel
  ruby-image rubySlide
ruby-carousel
  ruby-image rubySlide
```

A set of slides in one place, moved by swipe, drag, arrow keys or buttons, in a peeking row or a deck of cards.

## Use it when / not when

- Use it for a few slides the user steps through: photos, cards, product tours.
- Everything visible at once: a grid, not a carousel.
- A loop that moves by itself with nothing to act on: [marquee](marquee.md).
- Photos that open full screen: put a [lightbox](lightbox.md) trigger on each image.
- Switching between sections of one view: [tabs](tabs.md).
- One photo: [image](image.md).

## Quick start

```ts
import { RubyCarouselImports, RubyImage } from '@reazndev/ruby-ui/media';
// imports: [RubyCarouselImports, RubyImage]

i = 0;
```

```html
<ruby-carousel label="Projects" [(index)]="i">
  <ruby-image rubySlide src="a.jpg" alt="Dolomite ridge" ratio="4/5" />
  <ruby-image rubySlide src="b.jpg" alt="Peak above the clouds" ratio="4/5" />
</ruby-carousel>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-carousel` (RubyCarousel) | `look: 'peek' \| 'deck' = 'peek'`<br>`label: string = required`<br>`[(index)]: number = 0`<br>`loop: boolean \| undefined = undefined`<br>`autoplay: number = 0` |
| `[rubySlide]` (RubySlide) | – |
<!-- api:end -->

## Options

Set `[autoplay]="5000"` to advance every five seconds. Hover, keyboard focus and Instant motion pause it. Use `loop` or `[loop]="false"` to override the default.

| Look | Looks like | Use it for |
|---|---|---|
| `peek` (default) | A row of cards, centred, neighbours peeking in and dimmed; dots in a tray | Photos and cards you browse in order. Stops at both ends. |
| `deck` | A stack of cards; a count instead of dots | A few hero cards where the stack is the point. Loops. |

- `label` names the carousel for screen readers. Required.
- `[(index)]` is the active slide, two-way. Set it to jump; read it to sync other UI.
- Peek slides take 72% of the row, up to 280px. Plan content for that width.

## Patterns

Additional imports for these examples

```ts
import { signal } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
// imports: [RubyButtonImports]

readonly current = signal(0);
```

```html
<!-- Two-way index: a button jumps back to the first slide -->
<ruby-carousel label="Covers" [(index)]="current">
  @for (c of covers; track c.src) {
    <ruby-image rubySlide [src]="c.src" [alt]="c.alt" ratio="4/5" />
  }
</ruby-carousel>
<button rubyButton variant="ghost" (click)="current.set(0)">Back to first</button>

<!-- Deck of hero cards -->
<ruby-carousel look="deck" label="Featured">
  <article rubySlide class="card">…</article>
  <article rubySlide class="card">…</article>
</ruby-carousel>
```


## Design advice

- Use `peek` by default. Use `deck` only for a few cards where the stacking is the design.
- Keep slides to a handful. Twenty slides is a list problem: use a grid or a table.
- Give slides one ratio so the row does not jump in height as it moves.
- The buttons and dots are +1 controls in a −1 tray.

## Accessibility and motion

- For a slide that opens a lightbox, put a named `<button rubyLightbox>` inside a `<div rubySlide>`. The wrapper announces the position and the button keeps its action name. A button used directly as a slide also keeps its native role and name.
- In RTL, the next slide is on the left. Press ArrowLeft to advance or ArrowRight to go back.
- The track is focusable. Arrow keys, Home and End move one slide or go to the ends; the active slide shows a focus ring.
- The buttons are labelled Previous and Next slide; dots are labelled Slide 1, Slide 2 and so on. Each slide reads as "n of m".
- The track is a polite live region, so slide changes are announced.
- Motion: peek travels as a scrolling row with blur while it moves fast; a mouse drag coasts after release and stretches like a rubber band past either end, then eases back; touch scrolls natively with snapping. Held arrow keys take short moves that keep up with key repeat. Buttons and dots move the thumb in the direction of travel. The deck drops the top card down and fades it in at the back; a dragged card flies out to the side it was thrown. At Instant every move jumps.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-carousel-gap` | Space between slides in the peek look | 12px |
| `--ruby-carousel-slide-width` | Width of each slide (peek) or card (deck) | `min(72cqw, 280px)` / `min(220px, 70%)` |
| `--ruby-carousel-radius` | Corner radius of the dot tray and its thumb | `--r` (pill) |
| `--ruby-carousel-font-size` | Size of the slide counter | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `rubySlide` must sit directly inside `ruby-carousel`. A wrapper `div` hides the slide from the count.
- `label` is required; the component does not render without it.
- By default, `deck` loops, so Next on the last slide goes to the first. `peek` stops, and its buttons disable at the ends.
- Slides cannot be dragged as images; the track blocks native image drag on purpose.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyCarouselImports, RubyImage } from '@reazndev/ruby-ui/media';

interface DemoPhoto {
  readonly src: string;
  readonly alt: string;
}

const COVER_ALTS = [
  'Dolomite ridge at sunrise',
  'Peak above the clouds',
  'Snow peak at dusk',
  'Pine forest in fog',
  'Sunset over a sea of clouds',
  'Glacier lake in a valley',
  'Mountain road through pines',
  'Hills fading into haze',
] as const;

const COVERS: readonly DemoPhoto[] = [1, 3, 6, 2, 4, 8].map((n) => ({
  src: `sig/cover-${n}.jpg`,
  alt: COVER_ALTS[n - 1],
}));

@Component({
  selector: 'app-example',
  imports: [RubyCarouselImports, RubyImage],
  templateUrl: './example.html',
})
export class Example {
  protected readonly covers = COVERS;
}
```

```html
<!-- Replace demo image paths with files in your app's public folder. -->
<ruby-carousel
  class="wide"
  label="Covers"
>
  @for (c of covers; track c.src) {
    <ruby-image
      rubySlide
      [src]="c.src"
      [alt]="c.alt"
      ratio="4/5"
    />
  }
</ruby-carousel>

<ruby-carousel
  class="wide"
  look="deck"
  label="Covers"
>
  @for (c of covers; track c.src) {
    <ruby-image
      rubySlide
      [src]="c.src"
      [alt]="c.alt"
      ratio="4/5"
    />
  }
</ruby-carousel>
```
