---
name: Preloaders
group: Showpieces
classes: [RubyCounterPreloader]
selectors: [ruby-counter-preloader]
showcase: /preloaders
summary: A full-cover intro screen with a count that plays while a page loads, then reveals it; use it for a first-load splash, not for inline spinners
layer: 0 (covers the page in the page colour)
related: [cursor]
---

# Preloaders

## Example structure

```text
div rubyShape rubyLayer
  ng-container
  ruby-counter-preloader rubyShapeClip
span rubyShape
  img rubyShapeClip
div
  b
  button rubyIconButton
```

A full-cover loading screen with a count, in three looks. It runs one lifecycle: intro, hold
until progress reaches 1, exit, then `(done)`.

## Use it when / not when

- A first-load splash for a whole page or app shell, shown until the data is ready.
- Not for a spinner inside a card or button: use [button](button.md) `loading`.

## Quick start

```ts
import { RubyCounterPreloader } from '@reazndev/ruby-ui/showpiece';
// imports: [RubyCounterPreloader]
```

```html
<ruby-counter-preloader
  style="position: fixed"
  [progress]="loaded()"
  (done)="ready.set(true)" />
```

The host is `position: absolute; inset: 0` by default, so it covers its positioned parent. Set
`position: fixed` to cover the viewport.

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-counter-preloader` | `progress: number \| null = null`<br>`(done): void`<br>`variant: 'corner' \| 'ring' \| 'rise' = 'corner'` |
<!-- api:end -->

## Options

| Component | Look | Use it for |
| --- | --- | --- |
| `ruby-counter-preloader` `variant="corner"` (default) | Large count in the bottom corner over a bar; panel lifts | Default loading screen |
| `ruby-counter-preloader` `variant="ring"` | Count inside a ring; the panel closes like an iris | Compact or focused loads |
| `ruby-counter-preloader` `variant="rise"` | Ruby fill rises with the count riding its edge | Loads where the progress itself is the message |

- `progress`: 0 to 1. Leave it unset to simulate a load over the intro.

## Patterns

```html
<!-- Bind real progress; the preloader waits at 100% and then exits -->
<ruby-counter-preloader style="position: fixed" [progress]="loaded() / total()" (done)="ready.set(true)" />

<!-- No progress: it simulates a load over the intro, then emits done -->
<ruby-counter-preloader style="position: fixed" variant="ring" (done)="ready.set(true)" />
```

## Design advice

- Show it on first load only; replaying it on every route change feels slow.
- Use `corner` for most screens; reach for `ring` or `rise` only when the layout suits it.
- Keep the page under it ready to reveal: the preloader hides the page the moment it exits.
- Don't stack two preloaders; one full-cover screen owns the page.

## Accessibility and motion

- The host is `role="progressbar"` with `aria-label="Loading"` and `aria-valuenow` from progress.
  Add a more specific label on the host if the load has a name.
- The count is decorative (`aria-hidden`); the host's `aria-valuenow` carries the value.
- Motion: the intro and exit scale with the global speed. At Instant there is no motion: with no
  bound progress it emits `done` at once, otherwise it stays still until progress reaches 1.
- The exit leaves a motion blur on the moving element; it is part of the look, not configurable.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-preloaders-color` | Color of the panel | `--page` |
| `--ruby-preloaders-font-size` | Size of the word or the count, in every variant | Scales with the box: 28 to 64px (words), 44 to 128px (corner, rise), 28 to 52px (ring) |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Without `style="position: fixed"` (or a fixed parent) the screen covers only its positioned
  parent, not the viewport.
- `done` fires after the exit, not when progress reaches 1.
- The host stays in the DOM after `done` with `display: none`. Remove it with `@if` if you need
  the DOM freed.
- A bound progress that never reaches 1 keeps the screen up forever; there is no timeout.
- `play()` replays from the top, for example on a route change. With no bound progress the count
  restarts from 0; with a bound progress it starts from the current value.

## Complete example

```ts
import { Component } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/actions';
import { RubyLayer, RubyShape } from '@reazndev/ruby-ui';
import { RubyShapeClip } from '@reazndev/ruby-ui/signature';
import {
  RubyCounterPreloader,
  type RubyCounterPreloaderVariant,
  type RubyPreloader,
} from '@reazndev/ruby-ui/showpiece';
import { NgTemplateOutlet } from '@angular/common';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';

@Component({
  selector: 'app-example',
  imports: [
    RubyButtonImports,
    RubyLayer,
    RubyShape,
    RubyShapeClip,
    RubyCounterPreloader,
    NgTemplateOutlet,
  ],
  templateUrl: './example.html',
})
export class Example {
  protected readonly replayIcon = rubyRotateCcw;
  protected readonly counters: Array<{ label: string; variant: RubyCounterPreloaderVariant }> = [
    { label: 'Corner count (default)', variant: 'corner' },
    { label: 'Ring iris', variant: 'ring' },
  ];
  protected replay(pre: RubyPreloader): void {
    pre.play();
  }
}
```

```html
<!-- Replace demo image paths with files in your app's public folder. -->
  @for (v of counters; track v.variant; let i = $index) {

      <div
        class="page"
        rubyShape
        rubyLayer="-1"
      >
        <ng-container *ngTemplateOutlet="mock; context: { $implicit: pre, i }" />
        <ruby-counter-preloader
          #pre
          rubyShapeClip
          [variant]="v.variant"
        />
      </div>

  }

<ng-template
  #mock
  let-pre
  let-i="i"
>
  <span
    class="cover"
    rubyShape
    ><img
      rubyShapeClip
      [src]="'sig/cover-' + (i + 2) + '.jpg'"
      alt=""
  /></span>
  <div class="foot">
    <b>Ruby Labs</b>
    <button
      rubyIconButton
      round
      size="sm"
      [icon]="replayIcon"
      aria-label="Replay"
      (click)="replay(pre)"
    ></button>
  </div>
</ng-template>
```
