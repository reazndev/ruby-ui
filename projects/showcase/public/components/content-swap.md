---
name: Content swap
group: Effects
classes: [RubyContentSwap]
selectors: [ruby-content-swap]
showcase: /content-swap
summary: Swaps one slot's content with a slide and blur when its key changes, for button labels, icons, month titles and panels that change state
layer: none
related: [copy-button, button, calendar, text-loop, animate-height]
---
# Content swap

## Example structure

```text
button rubyButton
  ruby-content-swap
    ruby-icon
    ruby-icon
```

Swaps the content of one slot when `key` changes. The old content leaves and the new content arrives
in the direction of travel, and the slot's width follows. A fast run of swaps keeps only the
latest old content on screen, and it leaves from wherever it was in its own entrance.

## Use it when / not when

- A button label or icon that changes state: Copy to Copied.
- A title that moves forward or back: a month name in a pager.
- A label or panel with two states of the same slot.
- Content that is a whole panel opening or closing: [collapsible](collapsible.md) or [animate-height](animate-height.md).
- A number: [sliding-number](sliding-number.md).
- Words cycling on their own: [text-loop](text-loop.md), which uses this internally.

## Quick start

```ts
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyContentSwap } from '@reazndev/ruby-ui/effects';
import { RubyIcon, rubyCheck, rubyCopy } from '@reazndev/ruby-ui/icons';
// imports: [RubyButtonImports, RubyContentSwap, RubyIcon]
protected readonly rubyCheck = rubyCheck;
protected readonly rubyCopy = rubyCopy;
```

```html
<button rubyButton variant="secondary" (click)="copy()">
  <ruby-content-swap [key]="copied()" [direction]="copied() ? 1 : -1">
    @if (copied()) {
      <ruby-icon [icon]="rubyCheck" /> Copied
    } @else {
      <ruby-icon [icon]="rubyCopy" /> Copy link
    }
  </ruby-content-swap>
</button>
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-content-swap` | `key: unknown = required`<br>`direction: number = 1`<br>`axis: 'x' \| 'y' = 'x'`<br>`distance: string = '12px'` |
<!-- api:end -->

## Options

| Input | Use it for |
|---|---|
| `key` | Required. A change of key runs the swap. The same key updates the content with no motion. |
| `direction` | 1 forward: the new content arrives from the right (from below on `axis="y"`). -1 back. 0 a cross-fade with no travel. Default 1. |
| `axis` | `x` (default) for horizontal travel, `y` for stacked or vertical content. |
| `distance` | How far content travels, as a CSS length. Default `12px`. |

## Patterns

```ts
import { rubyChevronLeft, rubyChevronRight } from '@reazndev/ruby-ui/icons';

// In the component
protected readonly rubyChevronLeft = rubyChevronLeft;
protected readonly rubyChevronRight = rubyChevronRight;
```

```html
<!-- Pager: the direction follows the button the user pressed -->
<button rubyIconButton variant="secondary" round [icon]="rubyChevronLeft" aria-label="Previous month" (click)="step(-1)"></button>
<ruby-content-swap class="month" [key]="month()" [direction]="dir()">{{ months[month()] }}</ruby-content-swap>
<button rubyIconButton variant="secondary" round [icon]="rubyChevronRight" aria-label="Next month" (click)="step(1)"></button>

<!-- Vertical title on a card -->
<ruby-content-swap [key]="project.title" axis="y" [direction]="1">{{ project.title }}</ruby-content-swap>
```

## Design advice

- Set `direction` from the user's action: forward for next, back for previous, 0 for a state toggle
  with no sense of place.
- Keep the content short and on one line. The slot's width animates, so a wide swap moves the
  layout around it.
- Change `key` only when the content should change. The directive compares keys, nothing else.

## Accessibility and motion

- The swap uses the unscaled width, even when a parent control shrinks on press.
- During the move the old content is a cloned, inert copy hidden from assistive tech. Screen readers
  see the new content.
- The component announces nothing. If the change matters (copied, saved), announce it yourself.
- Motion: a move eases in and out over the move duration. A cross-fade (`direction="0"`) eases out
  over the enter duration. Blur runs along the axis. At Instant the swap happens at once.

## Gotchas

- The outgoing copy omits embedded media, IDs and form names so it cannot reload a frame or change a radio selection.

- The first key does not animate; only later changes do.
- Only the content projected inside the component swaps. Anything outside it stays put.
- Focus on an element that the change removes is lost, as it is in any re-render.

## Complete example

```ts
import { Component, signal } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyContentSwap } from '@reazndev/ruby-ui/effects';
import { RubyIcon, rubyCheck, rubyCopy } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [RubyButtonImports, RubyContentSwap, RubyIcon],
  templateUrl: './example.html',
})
export class Example {
  protected readonly copied = signal(false);
  protected readonly rubyCheck = rubyCheck;
  protected readonly rubyCopy = rubyCopy;
  private timer?: ReturnType<typeof setTimeout>;
  protected copy(): void {
    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), 1600);
  }
}
```

```html
<button
  rubyButton
  variant="secondary"
  (click)="copy()"
>
  <ruby-content-swap
    [key]="copied()"
    [direction]="copied() ? 1 : -1"
    axis="x"
  >
    @if (copied()) {
      <ruby-icon [icon]="rubyCheck" /> Copied
    } @else {
      <ruby-icon [icon]="rubyCopy" /> Copy link
    }
  </ruby-content-swap>
</button>
```
