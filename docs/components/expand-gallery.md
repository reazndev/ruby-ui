---
name: Expand gallery
group: Media
classes: [RubyExpandGallery, RubyGalleryCaption, RubyGalleryMedia]
selectors: [ruby-expand-gallery, ng-template[rubyGalleryCaption], ng-template[rubyGalleryMedia]]
showcase: /gallery
summary: A row of image strips where the one under the pointer or focus widens and opens on a second press; use it for a few covers or features where one at a time is the focus
layer: −1 (the strips)
related: [image, carousel, lightbox, slide-out-player]
---

# Expand gallery

> **Experimental.** This API can change in a minor release. See the [release policy](../changelog.md#release-policy).

A row of image strips: the one under the pointer or focus widens, and the wide one opens on a second press.

## Use it when / not when

- Three to eight covers, features or sections where one item at a time is the focus.
- Many items, or browsing with no single focus: [carousel](carousel.md).
- A grid of photos that open full screen: a grid of [image](image.md) with [lightbox](lightbox.md) triggers.
- A static set of photos that all show at once: a grid of [image](image.md).
- A row of on/off choices: [toggle-group](toggle-group.md).

## Quick start

```ts
import { RubyExpandGallery } from '@reazndev/ruby-ui/expand-gallery';
import { RubyGalleryItem } from '@reazndev/ruby-ui/signature';
// imports: [RubyExpandGallery]
protected readonly covers: RubyGalleryItem[] = [
  { src: 'cover-1.jpg', alt: 'Ruby orb', label: 'Orb' },
  { src: 'cover-2.jpg', alt: 'Teal stripes' },
];

open(item: RubyGalleryItem) {
  console.log(item.alt);
}
```

```html
<ruby-expand-gallery [items]="covers" (opened)="open($event)" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-expand-gallery` (RubyExpandGallery) | `items: readonly RubyGalleryItem[] = required`<br>`orientation: 'auto' \| 'horizontal' \| 'vertical' = 'auto'`<br>`[(active)]: number = 0`<br>`(opened): RubyGalleryItem` |
| `ng-template[rubyGalleryCaption]` (RubyGalleryCaption) | – |
| `ng-template[rubyGalleryMedia]` (RubyGalleryMedia) | – |
<!-- api:end -->

## Options

If the active index falls outside the collection, the first item takes its place.

| Input | Default | Use it for |
|---|---|---|
| `items` | required | `{ src, alt, label? }`. `alt` is the strip's accessible name. `label` is the short text on the wide strip; it defaults to the number (01, 02 …). |
| `orientation` | `'auto'` | `auto` is a row on wide screens and a stack below 640px. Force `horizontal` or `vertical` when the container decides. |
| `[(active)]` | `0` | Index of the wide strip, two-way. |
| `(opened)` | – | Emits the item when its wide strip is opened. |

To draw your own caption, add an `ng-template rubyGalleryCaption`. It replaces the label text on
each strip. The context is typed `RubyGalleryCaptionContext`: the item as `let-item`, plus `index`
and `active`. The same template works in [hover-expand-gallery](hover-expand-gallery.md).

To show something other than the photo, such as a muted video or a composed cover, add an
`ng-template rubyGalleryMedia`. It has the same context as the caption. Its content fills the strip
and is clipped to the strip's outline. The strip stays the button and keeps `alt` as its name, so
keep the media visual only, with no buttons, links or controls. `src` stays required: it is the
strip's key, and the template may use it.

```html
<ruby-expand-gallery [items]="reels">
  <ng-template rubyGalleryMedia let-item let-active="active">
    <video [src]="item.src" muted loop playsinline [autoplay]="active"></video>
  </ng-template>
</ruby-expand-gallery>
```

## Patterns

```html
<!-- Open a project page for the wide strip -->
<ruby-expand-gallery [items]="projects" (opened)="openProject($event)" />

<!-- Keep the wide strip in sync with outside state -->
<ruby-expand-gallery [items]="projects" [(active)]="current" />

<!-- Three items, forced row -->
<ruby-expand-gallery [items]="featured" orientation="horizontal" />

<!-- Custom caption: the label on the wide strip, the number on the others -->
<ruby-expand-gallery [items]="projects">
  <ng-template rubyGalleryCaption let-item let-index="index" let-active="active">
    {{ active ? item.label : index + 1 }}
  </ng-template>
</ruby-expand-gallery>
```

`openProject(item)` and `current` (a `signal(0)`) are yours to define.

## Design advice

- Use three to eight items.
- Make `alt` the full name, since it is what a screen reader hears. Keep `label` to one short word.
- Use covers that work cropped to a strip: the image is clipped to the strip's [G2](../terms.md#g2-corners) outline and covers it.
- One gallery, one action: `opened` should mean one thing, such as open this project.

## Accessibility and motion

- On touchscreens, tap a narrow strip to preview it. Tap the wide strip to emit `opened` once.
- Each strip is a native button named by its `alt`. The wide one carries `aria-current="true"`.
- Keyboard: arrow keys move focus between strips (up and down in the vertical orientation) through ng-primitives' roving focus. Focus widens the strip, and Enter or Space opens it.
- Pointer: entering a strip widens it; the wide strip is the one under the pointer. A click on a narrow strip widens it; a click on the wide one opens it.
- Strips change width while their shared edges stay aligned, even during a press. The last strip
  stays wide when the pointer leaves. At [Instant](../terms.md#speed-and-instant) the widths change immediately.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-expand-gallery-height` | Height of the row, or of the stack when vertical | 380px (row), 520px (stack) |
| `--ruby-expand-gallery-gap` | Space between strips | 6px |
| `--ruby-expand-gallery-radius` | Corner radius of each strip; the G2 shape and the notch follow it | `--r-card` (20px) |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- `opened` fires only from the wide strip. A click on a narrow strip only widens it.
- Items are tracked by `src`. Two items with the same `src` make the tracking unreliable.
- `active` is an index, not an id. Reordering `items` moves the wide strip to a different item.
- The `auto` switch to vertical uses a 640px breakpoint, not the container width.
