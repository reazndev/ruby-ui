---
name: Lightbox
group: Media
classes: [RubyLightbox, RubyLightboxGroup, RubyLightboxView]
selectors: [[rubyLightbox], [rubyLightboxGroup], ruby-lightbox-view]
showcase: /lightbox
summary: Opens a thumbnail's photo full screen and morphs it back on close; use it for any image that should open larger, with a group to page through
layer: none on the page; +1 for the viewer's pager and its `float` close button
related: [image, carousel, morphing-dialog, dialog-and-alert-dialog, layout-transition]
---

# Lightbox

## Example structure

```text
div rubyLightboxGroup
  button rubyLightbox
    ruby-image
```

A directive that turns a thumbnail into a button: the photo opens from the thumbnail full screen and back into it on close.

## Use it when / not when

- Use it for an image that should open larger from where it sits: a gallery, a case-study cover.
- Several images to page through: wrap them in `rubyLightboxGroup`.
- A video: [video-player](video-player.md). The viewer shows images only.
- A form or a message: [dialog-and-alert-dialog](dialog-and-alert-dialog.md) or [morphing-dialog](morphing-dialog.md).
- A photo that only needs to be seen where it is: [image](image.md) on its own.
- A slideshow that moves by itself: [carousel](carousel.md).

## Quick start

```ts
import { RubyImage, RubyLightboxImports } from '@reazndev/ruby-ui/media';
// imports: [RubyImage, RubyLightboxImports]
```

```html
<div rubyLightboxGroup>
  @for (c of covers; track c.src) {
    <button rubyLightbox [attr.aria-label]="'Open ' + c.alt">
      <ruby-image [src]="c.src" [alt]="c.alt" ratio="4/5" [lazy]="false" />
    </button>
  }
</div>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyLightbox]` as rubyLightbox (RubyLightbox) | `rubyLightboxReferrerPolicy: ReferrerPolicy = ''`<br>`rubyLightboxCrossOrigin: 'anonymous' \| 'use-credentials' \| undefined = undefined`<br>`rubyLightbox: string = ''` |
| `[rubyLightboxGroup]` (RubyLightboxGroup) | – |
| `ruby-lightbox-view` (RubyLightboxView) | – |
<!-- api:end -->

## Options

The full image inherits the thumbnail’s referrer and CORS settings. Override either with `rubyLightboxReferrerPolicy` or `rubyLightboxCrossOrigin`.

| Form | Use it for |
|---|---|
| `rubyLightbox` on its own | One image; the full-size file is the thumbnail's own `src`. |
| `rubyLightbox="full.jpg"` | The thumbnail is small and the full-size file is separate. Empty uses the thumbnail's `src`. |
| `rubyLightboxGroup` on a container | Pages between every `rubyLightbox` inside it, in DOM order. |

## Patterns

```html
<!-- Thumbnail small, full-size file separate -->
<button rubyLightbox="photos/peak-4k.jpg" aria-label="Open peak">
  <ruby-image src="photos/peak-thumb.jpg" alt="Snow peak" ratio="3/2" />
</button>

<!-- Case study: one cover that opens large -->
<button rubyLightbox="cover-full.jpg" aria-label="Open cover">
  <img src="cover-thumb.jpg" alt="Project cover, snow peak at dusk" />
</button>
```

## Design advice

- Put the trigger on the thumbnail itself, with the card's radius. The photo morphs out of the thumbnail's corners, so a mismatch is visible.
- Reset the trigger's button styles (padding, border, background) so it looks like the thumbnail, as the showcase does.
- Show focus on the thumbnail: set `--s-focus: 1` on its shape under `:focus-visible`, as the showcase does.
- Group only related images. The viewer pages through the whole group.
- Do not put other buttons or links inside the trigger.
- The viewer is always dark, in both themes, so photos read well on any page.

## Accessibility and motion

- For a slide that opens a lightbox, put a named `<button rubyLightbox>` inside a `<div rubySlide>`. The wrapper announces the position and the button keeps its action name. A button used directly as a slide also keeps its native role and name.
- The viewer is a dialog: focus moves in, Escape closes it, and focus returns to the thumbnail it closes on (after paging, the current one).
- Arrow keys page. The pager buttons are labelled Previous image and Next image; the close button is labelled Close.
- The viewer's alt text is the thumbnail's `alt`, so write real alt text on the thumbnail.
- A trigger with no text needs `aria-label`. The directive sets `aria-haspopup="dialog"`.
- Motion: the photo slides from the thumbnail's position, size and corner radius together while the backdrop fades. Fast travel blurs along the longer axis. Pages slide sideways with blur. A vertical swipe or a click beside the photo closes it; a sideways swipe pages. A swipe too short to close eases the photo and the backdrop back together. Pages with a different aspect ease the frame to the new size. One finger drags; a second finger is ignored by the drag, and two fingers pinch-zoom the page. At Instant everything jumps.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-lightbox-radius` | Corner radius of the pager tray | `--r` (pill) |
| `--ruby-lightbox-font-size` | Size of the photo counter | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Without an `img` inside the trigger and without a `rubyLightbox` value there is no photo to show.
- The directive handles the click only. Put it on a `button` (or a link) so Enter and Space work.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyLightboxImports, RubyImage } from '@reazndev/ruby-ui/media';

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
  imports: [RubyLightboxImports, RubyImage],
  templateUrl: './example.html',
})
export class Example {
  protected readonly covers = COVERS;
}
```

```html
<!-- Replace demo image paths with files in your app's public folder. -->
<div
  class="grid"
  rubyLightboxGroup
>
  @for (c of covers; track c.src) {
    <button
      class="thumb"
      rubyLightbox
      [attr.aria-label]="'Open ' + c.alt"
    >
      <ruby-image
        [src]="c.src"
        [alt]="c.alt"
        ratio="4/5"
        [lazy]="false"
      />
    </button>
  }
</div>
```
