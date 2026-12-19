---
name: Image
group: Media
classes: [RubyImage]
selectors: [ruby-image]
showcase: /image
summary: A photo at a fixed ratio with G2 corners and a skeleton while it loads; use it for every photo in a card, grid or row
layer: none
related: [video-player, carousel, lightbox, compare-slider, aspect-frame, skeleton]
---

# Image

## Example structure

```text
div
  ruby-image
  button rubyButton
```

A photo in a fixed-ratio frame with G2 corners, a skeleton while it loads and a short fade-in when it does.

## Use it when / not when

- Use it for any photo or illustration in a card, grid, row or hero: covers, product shots, thumbnails.
- A photo that should open large on click: put a [lightbox](lightbox.md) trigger around it.
- Several photos to step through: [carousel](carousel.md).
- Before and after of one picture: [compare-slider](compare-slider.md).
- A clip: [video-player](video-player.md).
- Inline images in running text: a plain `<img>` is enough.

## Quick start

```ts
import { RubyImage } from '@reazndev/ruby-ui/media';
// imports: [RubyImage]
```

```html
<ruby-image src="cover.jpg" alt="Snow peak at dusk" ratio="7/5" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-image` | `referrerPolicy: ReferrerPolicy = –`<br>`crossOrigin: 'anonymous' \| 'use-credentials' = –`<br>`src: string = ''`<br>`alt: string = required`<br>`ratio: string \| number = '7/5'`<br>`lazy: boolean = true`<br>`(errored): Event` |
<!-- api:end -->

## Options

Set `referrerPolicy` and `crossOrigin` to control the image request. Both `lazy="false"` and `[lazy]="false"` load eagerly. A failed request clears the skeleton and emits `errored`.

| Input | Default | Use it for |
|---|---|---|
| `src` | `''` | The image URL. While it is empty the skeleton stays. |
| `alt` | required | What the photo shows. Pass `""` when the photo is decoration. |
| `ratio` | `'7/5'` | The frame's aspect ratio: `1`, `4/5`, `3/2`, `16/9`. A number works too. |
| `lazy` | `true` | Loads near the viewport. Use `false` for photos that show on load, such as the first row. |

Extra content (a caption, a badge) goes in the default slot and is laid over the photo.

## Patterns

```html
<!-- Card cover: caption laid over the photo (position it with your own CSS) -->
<ruby-image src="cover.jpg" alt="Snow peak at dusk" ratio="4/5">
  <span class="caption">Snow peak</span>
</ruby-image>

<!-- Grid: one ratio for every cell -->
<figure>
  <ruby-image [src]="c.src" [alt]="c.alt" ratio="4/5" />
  <figcaption>{{ c.alt }}</figcaption>
</figure>

<!-- Decorative texture: empty alt, nothing for screen readers to announce -->
<ruby-image src="texture.jpg" alt="" ratio="1" />
```

## Design advice

- Give every image in one row or grid the same ratio. Mixed ratios make a grid look ragged.
- Pick the ratio from the content: `1` or `4/5` for covers and avatars, `16/9` or `3/2` for banners.
- Match `ratio` to the file. The photo fills the frame and is not letterboxed, so a mismatch stretches it.
- The photo takes its corners from the frame, so set the radius with `--r-card` (20px) rather than by hand. Dense grids can use a smaller one (the showcase uses 14px).
- A photo has no border or shadow of its own. If it needs a surface, put it on a card (+1).

## Accessibility and motion

- `alt` is required. Describe what the photo shows; pass `""` for decoration so it is skipped.
- Nothing else to wire up: loading and the skeleton are internal.
- Motion: while loading the skeleton shows. On load the photo fades in over the skeleton and settles from 104% over the enter duration; the skeleton goes once the photo covers it. Changing `src` brings the skeleton back until the new photo loads. At Instant it appears at once.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-image-radius` | Corner radius; the G2 shape follows it | `--r-card` (20px) |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Changing `src` resets the frame to the skeleton. Do not swap `src` just to show the same photo again.
- An empty `src` shows only the skeleton.
- A `ratio` that does not match the file stretches the photo (see design advice).
- `lazy` is on by default. Photos visible on load, such as a marquee row, should set `[lazy]="false"` so they start at once.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyImage } from '@reazndev/ruby-ui/media';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';

interface DemoPhoto {
  readonly src: string;
  readonly alt: string;
}

const SCENES: readonly DemoPhoto[] = [
  { src: 'media/wide-1.jpg', alt: 'Peaks above the fog' },
  { src: 'media/hills-after.jpg', alt: 'Valley in evening light' },
  { src: 'media/lake-after.jpg', alt: 'Boat on a glacier lake' },
  { src: 'media/wide-3.jpg', alt: 'Alpine valley' },
  { src: 'media/wide-6.jpg', alt: 'Snow peak over golden grass' },
];

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports, RubyImage],
  templateUrl: './example.html',
})
export class Example {
  protected readonly replay = rubyRotateCcw;
  protected readonly photo = SCENES[2];
  protected readonly shown = signal(this.photo.src);
  protected readonly loading = signal(true);
  constructor() {
    this.reloadGrid();
  }
  protected reload(): void {
    this.shown.set('');
    setTimeout(() => this.shown.set(`${this.photo.src}?r=${Date.now()}`), 1100);
  }
  protected reloadGrid(): void {
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 1600);
  }
}
```

```html
<!-- Replace demo image paths with files in your app's public folder. -->
<div class="col">
  <ruby-image
    class="demo"
    [src]="shown()"
    [alt]="photo.alt"
    ratio="3/2"
  />
  <button
    rubyButton
    variant="ghost"
    size="sm"
    [icon]="replay"
    (click)="reload()"
    >Reload</button
  >
</div>
```
