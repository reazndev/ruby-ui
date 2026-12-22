---
name: Hover expand gallery
group: Showpieces
classes: [RubyHoverExpandGallery, RubyGalleryCaption, RubyGalleryMedia]
selectors: [ruby-hover-expand-gallery, ng-template[rubyGalleryCaption], ng-template[rubyGalleryMedia]]
showcase: /hover-expand-gallery
summary: A strip of photographs where hovering, focusing or tapping shifts the wide frame to a new image
layer: −1 (the tiles)
related: [expand-gallery, image, carousel]
---

# Hover expand gallery

> **Experimental.** This API can change in a minor release. See the [release policy](../changelog.md#release-policy).

## Use it when / not when

Use it for a short photo series, where the picture itself is the point. Pick the
[expand gallery](expand-gallery.md) instead if a tile needs to open something.

## Quick start

```ts
import { RubyHoverExpandGallery } from '@reazndev/ruby-ui/hover-expand-gallery';
import { RubyGalleryItem } from '@reazndev/ruby-ui/signature';

// imports: [RubyHoverExpandGallery]
protected readonly photos: RubyGalleryItem[] = [
  { src: 'ridge.jpg', alt: 'Dolomite ridge at sunrise', label: '# 01' },
  { src: 'lake.jpg', alt: 'Glacier lake in a valley', label: '# 02' },
];
```

```html
<ruby-hover-expand-gallery [items]="photos" aria-label="Alpine light" />
```

To draw your own caption, add the `rubyGalleryCaption` template from
[expand-gallery](expand-gallery.md). Its context has the item, `index` and `active`. To replace the
photo, add the `rubyGalleryMedia` template (`RubyGalleryMedia` from
`@reazndev/ruby-ui/gallery-media`) with the same context. It fills the frame, is clipped to
it, and must stay visual only: the tile is the button and `alt` is its name.

```ts
import { RubyGalleryCaption } from '@reazndev/ruby-ui/gallery-caption';
// imports: [RubyHoverExpandGallery, RubyGalleryCaption]
```

```html
<ruby-hover-expand-gallery [items]="photos" aria-label="Alpine light">
  <ng-template rubyGalleryCaption let-item let-active="active">
    {{ active ? item.alt : item.label }}
  </ng-template>
</ruby-hover-expand-gallery>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-hover-expand-gallery` (RubyHoverExpandGallery) | `items: readonly RubyGalleryItem[] = required`<br>`[(active)]: number = 1` |
| `ng-template[rubyGalleryCaption]` (RubyGalleryCaption) | – |
| `ng-template[rubyGalleryMedia]` (RubyGalleryMedia) | – |
<!-- api:end -->

## Gotchas

- Each image needs a unique `src` and meaningful `alt`. The optional `label` is a
  short visible caption; otherwise it shows a number.
- `[(active)]` is the zero-based index of the expanded tile. It starts at 1;
  an out-of-range value displays the first tile.

## Accessibility and motion

- Each tile keeps `alt` as its accessible name. A caption template only changes what shows.
- Hover, click, or tap to choose an image. The last image stays open when you leave.
- Tab enters the strip; use the arrow keys to move between tiles. Below 640px the
  strip stacks vertically, and Up/Down take over from Left/Right.
- Pointer moves follow Ruby UI’s global motion speed. Keyboard focus snaps to
  the new image. The component uses [G2 shapes](../terms.md#g2-corners) and does not change the strip height.

## Restyling

Set `--ruby-hover-expand-gallery-height` or `--ruby-hover-expand-gallery-gap`
on the component to resize the strip or its gaps.

Interaction inspired by [Skiper UI’s ExpandOnHover](https://skiper-ui.com/v1/skiper52).
