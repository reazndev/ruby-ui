---
name: Shape clip
group: Layout and surfaces
classes: [RubyShapeClip]
selectors: [[rubyShapeClip]]
showcase: /cursor
summary: A directive that clips a child, usually an image or video, to the G2 outline of the nearest shaped element; reach for it when you draw your own shaped box that holds media
layer: none
related: [aspect-frame, surface-and-well, card-and-notch-card]
---

# Shape clip

## Example structure

```text
div rubyShape rubyLayer rubyCursor
  a
    span rubyShape
      img rubyShapeClip
    span
      ruby-icon
  div
    button rubyButton
    button rubyIconButton
    button rubyIconButton
  ruby-field
    ruby-icon
    input rubyInput
```

A directive that clips its element to the outline of the nearest `rubyShape` box, so media takes the same corners and notches as the box.

## Use it when / not when

- A photo or video inside a shaped box you wrote yourself.
- A fixed-ratio frame with media in it: [aspect-frame](aspect-frame.md) already clips its media, so do
  not add this directive again.
- A card with text and no media: no clip needed.

## Quick start

```ts
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyShapeClip } from '@reazndev/ruby-ui/signature';
// imports: [RubyLayer, RubyShape, RubyShapeClip]
```

```html
<figure rubyShape rubyLayer="-1" class="cover">
  <img rubyShapeClip src="cover.jpg" alt="Project cover" />
</figure>
```

```css
.cover { position: relative; }
.cover img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyShapeClip]` | – |
<!-- api:end -->

## Options

No inputs. The clip reads the outline of the nearest `[rubyShape]` ancestor. Choose the corners and
notches with `rubyShape` (its `kind` and `target`), and the paint with `rubyLayer`.

## Patterns

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { rubyExpand } from '@reazndev/ruby-ui/icons';
// imports: [RubyButtonImports]

// In the component
protected readonly expand = rubyExpand;
```

```html
<!-- Notched cover: the action sits in the cut, outside the clip -->
<figure [rubyShape]="notch" [rubyShapeTarget]="open" rubyLayer="-1" class="cover">
  <img rubyShapeClip src="cover.jpg" alt="Project cover" />
  <span #open style="display: inline-flex">
    <button rubyIconButton round variant="float" [icon]="expand" aria-label="Open"></button>
  </span>
</figure>
```

The template reference belongs on the span. A reference on the icon button gives you the
Angular component, while `rubyShapeTarget` needs an element.

In the component, `notch` is `notchShape` from `@reazndev/ruby-ui`, and the figure needs
`position: relative` and a size.

## Design advice

- Clip media only. Text inside a clipped box is cut at the corners.
- Match the media to the shaped box's size. The clip maps the outline one to one.
- Don't set your own `clip-path` or `border-radius` on the media. The outline does that job.

## Accessibility and motion

- No semantics of its own. The image keeps its `alt` text.
- The clip follows every redraw of the shape (resize, a moving target) in the same frame, so it
  stays in step with morphs.
- No motion of its own.

## Gotchas

- Until the shape has drawn (after first render) the media is not clipped yet.
- The directive finds the nearest `[data-shape]` ancestor. Without one it does nothing and does not
  warn.
- The media must sit at the top-left of the shaped element at its full size. Padding or margin on the
  media shifts the clip out of line.
- The directive sets `clip-path` inline, so a `clip-path` of your own on the same element is
  overridden.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyFieldImports } from '@reazndev/ruby-ui/fields';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import {
  RubyIcon,
  rubyArrowUpRight,
  rubyHeart,
  rubyPlus,
  rubySearch,
  rubyStar,
} from '@reazndev/ruby-ui/icons';
import { RubyShapeClip } from '@reazndev/ruby-ui/signature';
import { RubyCursor } from '@reazndev/ruby-ui/showpiece';

@Component({
  selector: 'app-example',
  imports: [
    RubyButtonImports,
    RubyFieldImports,
    RubyLayer,
    RubyShape,
    RubyIcon,
    RubyShapeClip,
    RubyCursor,
  ],
  templateUrl: './example.html',
})
export class Example {
  protected readonly arrow = rubyArrowUpRight;
  protected readonly plus = rubyPlus;
  protected readonly heart = rubyHeart;
  protected readonly star = rubyStar;
  protected readonly search = rubySearch;
}
```

```html
<!-- Replace demo image paths with files in your app's public folder. -->
<div
  class="region"
  rubyShape
  rubyLayer="-1"
  rubyCursor
>
  <a
    class="work"
    href="#"
    data-cursor-label="View"
    (click)="$event.preventDefault()"
  >
    <span
      class="cover"
      rubyShape
      ><img
        rubyShapeClip
        src="sig/cover-3.jpg"
        alt="Project cover"
    /></span>
    <span>Ruby Labs <ruby-icon [icon]="arrow" /></span>
  </a>
  <div class="row">
    <button
      rubyButton
      variant="primary"
      size="sm"
      [icon]="plus"
      >Add</button
    >
    <button
      rubyIconButton
      round
      [icon]="heart"
      aria-label="Like"
    ></button>
    <button
      rubyIconButton
      round
      [icon]="star"
      aria-label="Star"
    ></button>
  </div>
  <ruby-field>
    <ruby-icon [icon]="search" />
    <input
      rubyInput
      placeholder="Search"
      aria-label="Search"
    />
  </ruby-field>
</div>
```
