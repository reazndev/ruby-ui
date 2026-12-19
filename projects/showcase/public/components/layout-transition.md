---
name: Layout transition
group: Effects
classes: [RubyLayout]
selectors: [[rubyLayout]]
showcase: /layout-transition
summary: Glides an element from its old box to its new one after any render that moves or resizes it, for reordered lists, chips and panels that grow in place
layer: none
related: [animate-height, content-swap, in-view-and-stagger, chip, tag-input, morphing-dialog]
---
# Layout transition

## Example structure

```text
div
  div
    button rubyButton
  div
    span rubyShape rubyLayer rubyLayout
```

Animates an element from its last layout box to its new one after every render that moves or resizes
it (FLIP). Reordered items glide, and a grown pill stretches without its content squashing.

## Use it when / not when

- Items that reorder inside a `@for` list.
- Chips or tags that are added and removed among their neighbours (the tag input and multi-select use it).
- A pill, note or panel that changes size in place.
- A card that morphs into a dialog: [morphing-dialog](morphing-dialog.md).
- Content whose height changes: [animate-height](animate-height.md).
- Items that enter or leave: give them their own enter and leave animation. The chips do.

## Quick start

```ts
import { RubyShape, RubyLayer } from '@reazndev/ruby-ui';
import { RubyLayout } from '@reazndev/ruby-ui/effects';
// imports: [RubyLayout, RubyShape, RubyLayer]
```

```html
@for (chip of chips(); track chip) {
  <span class="chip" rubyShape rubyLayer="-1" rubyLayout>{{ chip }}</span>
}
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `[rubyLayout]` | – |
<!-- api:end -->

## Options

No inputs. What moves:

- Position glides with `transform`.
- Size animates `width` and `height`, so content and corners do not stretch.
- Travel gets a short motion blur along its main axis. A resize does not blur.
- Content that arrives with the change fades in.

## Patterns

```html
<!-- Reorderable list: the key must stay with the item -->
@for (item of items(); track item.id) {
  <li rubyLayout>{{ item.name }}</li>
}

<!-- A note that expands in place when its state changes -->
<div class="dock" [class.open]="open()">
  <div class="note" rubyShape rubyLayer="1" rubyLayout>
    @if (open()) {
      <span><b>3 new</b> · Linear mentioned you</span>
    } @else {
      <b>3</b>
    }
  </div>
</div>
```

## Design advice

- Use a stable `track` key. The directive follows elements that persist, so a new key makes a new
  element that arrives without a glide.
- Put `rubyLayout` on the element that moves, not on its parent.
- Keep the animated set small. Many flights at once look busy.
- Pair it with enter and leave animations for items that come and go.

## Accessibility and motion

- The final width and height keep fractional pixels so the box lines up with its resting size.
- Order changes are silent to screen readers. Announce a change that matters.
- Motion: ease-out over the morph duration. The motion blur peaks at 1.2 px on
  text and 1.8 px on bare surfaces.
- Rendering the same layout again keeps the current animation running.
- A window resize applies at once. At Instant nothing animates.

## Gotchas

- Do not set `transform` or a fixed size on the same element in CSS. While it flies, the directive's
  keyframes replace the transform.
- If the element's offset parent changes, it snaps instead of gliding.
- The element needs a layout box. Hidden elements are not tracked.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyLayout } from '@reazndev/ruby-ui/effects';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { rubyShuffle } from '@reazndev/ruby-ui/icons';

const CHIPS = ['Design', 'Motion', 'Tokens', 'Icons', 'Shape', 'Docs', 'A11y'];

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports, RubyLayout, RubyLayer, RubyShape],
  templateUrl: './example.html',
})
export class Example {
  protected readonly chips = signal(CHIPS);
  protected readonly rubyShuffle = rubyShuffle;
  protected shuffle(): void {
    this.chips.update((c) => [...c].sort(() => Math.random() - 0.5));
  }
}
```

```html
<div class="demo">
  <div class="actions">
    <button
      rubyButton
      variant="secondary"
      [icon]="rubyShuffle"
      (click)="shuffle()"
      >Shuffle</button
    >
  </div>
  <div class="chips">
    @for (chip of chips(); track chip) {
      <span
        class="chip"
        rubyShape
        rubyLayer="-1"
        rubyLayout
        >{{ chip }}</span
      >
    }
  </div>
</div>
```
