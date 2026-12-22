---
name: Lightbox
group: Media
classes: [RubyLightbox, RubyLightboxGroup, RubyLightboxActions, RubyLightboxView]
selectors: [[rubyLightbox], [rubyLightboxGroup], ng-template[rubyLightboxActions], ruby-lightbox-view]
showcase: /lightbox
summary: Opens a thumbnail's photo or video full screen and morphs it back on close; use it for any image that should open larger, with a group to page through
layer: none on the page; +1 for the viewer's pager and its `float` close button
related: [image, carousel, morphing-dialog, dialog-and-alert-dialog, layout-transition]
---

# Lightbox

A directive that turns a thumbnail into a button: the photo opens from the thumbnail full screen and back into it on close.

## Use it when / not when

- Use it for an image that should open larger from where it sits: a gallery, a case-study cover.
- Several images to page through: wrap them in `rubyLightboxGroup`.
- A video played where it sits: [video-player](video-player.md). For a video in a gallery, use a video item (see options).
- A form or a message: [dialog-and-alert-dialog](dialog-and-alert-dialog.md) or [morphing-dialog](morphing-dialog.md).
- A photo that only needs to be seen where it is: [image](image.md) on its own.
- A slideshow that moves by itself: [carousel](carousel.md).

## Quick start

```ts
import { RubyImage } from '@reazndev/ruby-ui/image';
import { RubyLightboxImports } from '@reazndev/ruby-ui/lightbox';
// imports: [RubyImage, RubyLightboxImports]
protected readonly covers = [
  { src: 'ridge.jpg', alt: 'Ridge at sunrise' },
  { src: 'lake.jpg', alt: 'Glacier lake' },
];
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
| `[rubyLightbox]` as rubyLightbox (RubyLightbox) | `rubyLightboxReferrerPolicy: ReferrerPolicy = ''`<br>`rubyLightboxCrossOrigin: 'anonymous' \| 'use-credentials' \| undefined = undefined`<br>`rubyLightbox: string = ''`<br>`rubyLightboxKind: 'image' \| 'video' = 'image'` |
| `[rubyLightboxGroup]` (RubyLightboxGroup) | `[(rubyLightboxGroupIndex)]: number \| null = null` |
| `ruby-lightbox-view` (RubyLightboxView) | – |
| `ng-template[rubyLightboxActions]` (RubyLightboxActions) | – |
<!-- api:end -->

## Options

The full image inherits the thumbnail’s referrer and CORS settings. Override either with `rubyLightboxReferrerPolicy` or `rubyLightboxCrossOrigin`.

| Form | Use it for |
|---|---|
| `rubyLightbox` on its own | One image; the full-size file is the thumbnail's own `src`. |
| `rubyLightbox="full.jpg"` | The thumbnail is small and the full-size file is separate. Empty uses the thumbnail's `src`. |
| `rubyLightboxGroup` on a container | Pages between every `rubyLightbox` inside it, in DOM order. |
| `rubyLightboxKind="video"` | The value is a video file. The viewer plays it with the [video player](video-player.md) controls, and the thumbnail image is its poster. |
| `[(rubyLightboxGroupIndex)]` on the group | Opens, pages and closes the viewer from code. A number opens or pages to that item, `null` closes it. Opening or paging by hand writes it back. |
| `ng-template[rubyLightboxActions]` in the group | Buttons beside the close button, such as download or share. The template gets the full-size source, `index` and `close`. |

A single image that needs actions can sit in a group of one; the pager shows only for two or more items.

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

The next example also needs `RubyButtonImports` from `@reazndev/ruby-ui/button`, and
`downloadIcon = rubyDownload` with `rubyDownload` from `@reazndev/ruby-ui/icons`.

```html
<!-- Photos and a video in one gallery, opened from the URL and with a download action -->
<div rubyLightboxGroup [(rubyLightboxGroupIndex)]="openItem">
  <button rubyLightbox="dunes-full.jpg" aria-label="Open dunes">
    <ruby-image src="dunes.jpg" alt="Dunes at noon" ratio="4/5" />
  </button>
  <button rubyLightbox="tour.mp4" rubyLightboxKind="video" aria-label="Play product tour">
    <ruby-image src="tour-poster.jpg" alt="Product tour" ratio="4/5" />
  </button>
  <ng-template rubyLightboxActions let-src>
    <a rubyIconButton round variant="float" [href]="src" download [icon]="downloadIcon" aria-label="Download"></a>
  </ng-template>
</div>
```

`openItem` is a `signal<number | null>(null)`. The app decides what it means, for example a query parameter.

## Design advice

- Put the trigger on the thumbnail itself, with the card's radius. The photo morphs out of the thumbnail's corners, so a mismatch is visible.
- Reset the trigger's button styles (padding, border, background) so it looks like the thumbnail.
- Show focus on the thumbnail: set `--s-focus: 1` on its shape under `:focus-visible`.
- Group only related images. The viewer pages through the whole group.
- Do not put other buttons or links inside the trigger.
- The viewer is always dark, in both themes, so photos read well on any page.
- Use round `float` icon buttons in `rubyLightboxActions`, like the close button. Keep it to one or two.
- Give a video item a poster thumbnail cropped like the other thumbnails. The viewer eases to the video's own shape once its size is known.

## Accessibility and motion

- For a slide that opens a lightbox, put a named `<button rubyLightbox>` inside a `<div rubySlide>`. The wrapper announces the position and the button keeps its action name. A button used directly as a slide also keeps its native role and name.
- The viewer is a dialog: focus moves in, Escape closes it, and focus returns to the thumbnail it closes on (after paging, the current one).
- Arrow keys page. In RTL the next photo is on the left, as in the carousel. The pager buttons are labelled Previous image and Next image; the close button is labelled Close.
- The viewer's alt text is the thumbnail's `alt`, so write real alt text on the thumbnail. A video item uses it as the player's accessible name.
- Buttons in `rubyLightboxActions` need their own accessible names.
- On a video, the arrow keys seek while the scrubber has focus and page the viewer otherwise. A paged video starts paused.
- A trigger with no text needs `aria-label`. The directive sets `aria-haspopup="dialog"`.
- While the full-size file loads, the thumbnail's picture stands in for it. The frame then eases to the file's own shape if the thumbnail was cropped.
- Motion: the photo slides from the thumbnail's position, size and corner radius together while the backdrop fades. Fast travel blurs along the longer axis. Pages slide sideways with blur. A vertical swipe or a click beside the photo closes it; a sideways swipe pages. A swipe too short to close eases the photo and the backdrop back together. Pages with a different aspect ease the frame to the new size. One finger drags; a second finger is ignored by the drag, and two fingers pinch-zoom the page. At [Instant](../terms.md#speed-and-instant) everything jumps.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-lightbox-radius` | Corner radius of the pager tray | `--r` (pill) |
| `--ruby-lightbox-font-size` | Size of the photo counter | 13px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Without an `img` inside the trigger and without a `rubyLightbox` value there is no photo to show.
- A video item needs a `rubyLightbox` value. Its thumbnail is only the poster.
- Captions cannot be added to a video item. Use the [video player](video-player.md) with `<track>` for clips with speech.
- An index outside the group is ignored.
- The directive handles the click only. Put it on a `button` (or a link) so Enter and Space work.
