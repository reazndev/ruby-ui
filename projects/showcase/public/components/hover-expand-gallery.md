---
name: Hover expand gallery
group: Showpieces
classes: [RubyHoverExpandGallery]
selectors: [ruby-hover-expand-gallery]
showcase: /hover-expand-gallery
summary: A strip of photographs where hovering, focusing or tapping shifts the wide frame to a new image
layer: −1 (the tiles)
related: [expand-gallery, image, carousel]
---

# Hover expand gallery

## Example structure

```text
ruby-hover-expand-gallery
```

## Use it when / not when

Use it for a short photo series, where the picture itself is the point. Pick the
[expand gallery](expand-gallery.md) instead if a tile needs to open something.

## Quick start

```ts
import { RubyHoverExpandGallery, RubyGalleryItem } from '@reazndev/ruby-ui/signature';

// Component imports: [RubyHoverExpandGallery]
protected readonly photos: RubyGalleryItem[] = [
  { src: 'ridge.jpg', alt: 'Dolomite ridge at sunrise', label: '# 01' },
  { src: 'lake.jpg', alt: 'Glacier lake in a valley', label: '# 02' },
];
```

```html
<ruby-hover-expand-gallery [items]="photos" aria-label="Alpine light" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-hover-expand-gallery` | `items: readonly RubyGalleryItem[] = required`<br>`[(active)]: number = 1` |
<!-- api:end -->

## Gotchas

- Each image needs a unique `src` and meaningful `alt`. The optional `label` is a
  short visible caption; otherwise it shows a number.
- `[(active)]` is the zero-based index of the expanded tile. It starts at 1;
  an out-of-range value displays the first tile.

## Accessibility and motion

- Hover, click, or tap to choose an image. The last image stays open when you leave.
- Tab enters the strip; use the arrow keys to move between tiles. Below 640px the
  strip stacks vertically, and Up/Down take over from Left/Right.
- Pointer moves follow Ruby UI’s global motion speed. Keyboard focus snaps to
  the new image. The component uses G2 shapes and does not change the strip height.

## Restyling

Set `--ruby-hover-expand-gallery-height` or `--ruby-hover-expand-gallery-gap`
on the component to resize the strip or its gaps.

Interaction inspired by [Skiper UI’s ExpandOnHover](https://skiper-ui.com/v1/skiper52).

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyHoverExpandGallery } from '@reazndev/ruby-ui/signature';

@Component({
  selector: 'app-example',
  imports: [RubyHoverExpandGallery],
  templateUrl: './example.html',
})
export class Example {
  protected readonly covers = [
    { src: 'sig/cover-1.jpg', alt: 'Dolomite ridge at sunrise' },
    { src: 'sig/cover-2.jpg', alt: 'Peak above the clouds' },
    { src: 'sig/cover-3.jpg', alt: 'Snow peak at dusk' },
    { src: 'sig/cover-4.jpg', alt: 'Pine forest in fog' },
    { src: 'sig/cover-6.jpg', alt: 'Glacier lake in a valley' },
    { src: 'sig/cover-8.jpg', alt: 'Hills fading into haze' },
  ];
}
```

```html
<!-- Replace demo image paths with files in your app's public folder. -->
<ruby-hover-expand-gallery
  [items]="covers"
  aria-label="Alpine light"
/>
```
