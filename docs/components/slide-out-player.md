---
name: Slide-out player
group: Media
classes: [RubySlideOutPlayer]
selectors: [ruby-slide-out-player]
showcase: /player
summary: A play button that slides a mini player bar out from under itself and draws it back in; use it for a compact clip or track player in a card, row or toolbar
layer: −1 (the bar, a well); +1 (the button)
related: [video-player, button, toggle-button, progress]
---

# Slide-out player

> **Experimental.** This API can change in a minor release. See the [release policy](../changelog.md#release-policy).

A play button that opens into a mini player: a sunken bar slides out from under the button, and on pause it slides back in. The button keeps its place and covers the bar's round end, so the two read as one piece.

## Use it when / not when

- A compact player with progress and elapsed time: a card footer, a list row, a hero.
- A full player with a scrubber and full screen: [video-player](video-player.md).
- Play and pause with nothing to show: [toggle-button](toggle-button.md).
- A plain progress bar with no control: [progress](progress.md).

## Quick start

```ts
import { signal } from '@angular/core';
import { RubySlideOutPlayer } from '@reazndev/ruby-ui/slide-out-player';
// imports: [RubySlideOutPlayer]
protected readonly playing = signal(false);
```

```html
<ruby-slide-out-player [(playing)]="playing" [progress]="0.4" time="1:24" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-slide-out-player` | `[(playing)]: boolean = false`<br>`buttonPaint: 'primary' \| 'control' = 'primary'`<br>`progress: number = 0`<br>`time: string = ''` |
<!-- api:end -->

## Options

| Input | Default | Use it for |
|---|---|---|
| `[(playing)]` | `false` | Two-way state. Play opens the bar; pause folds it back to the button. |
| `buttonPaint` | `'primary'` | `primary`: the primary icon button, the call to action. `control`: the secondary icon button. |
| `progress` | `0` | Position from 0 to 1, drawn in the bar. |
| `time` | `''` | Elapsed label in the bar, such as `1:24`. |

Size is set with CSS variables, not inputs: see [Restyling](#restyling). Both can change at any time, open or closed, and the bar follows; in a narrower container the bar shrinks to fit.

## Patterns

```html
<!-- Card footer: neutral, so the card keeps its one call to action -->
<ruby-slide-out-player buttonPaint="control" [(playing)]="playing" [progress]="progress()" [time]="time()" />

<!-- Longer bar -->
<ruby-slide-out-player [style.--ruby-slide-out-player-width.px]="300" [(playing)]="playing" [progress]="progress()" [time]="time()" />
```

`progress` and `time` come from your player; the component only draws them.

## Design advice

- Use `primary` for the one call to action in a view. Use `control` next to other buttons or inside a card.
- Keep the default 220px bar where it fits. The host shrinks to the container width, so a narrow column still works.
- Drive `progress` and `time` from the real media. A player that shows a made-up position misleads.
- The bar is a [−1](../terms.md#layers) [well](../terms.md#well) and the button a +1 [cap](../terms.md#cap). Put it on the ground or on a card, not inside another well.

## Accessibility and motion

- The button is a native `<button>`: Enter and Space toggle it.
- It names itself: the label flips between Play and Pause and `aria-pressed` carries the state. Do not add a label of your own.
- The bar and the time are `aria-hidden`. Progress is visual only; give the position in text elsewhere if it matters.
- Motion: play slides the bar out from under the button with a spring, and the content appears once it is open. Play morphs into pause. Pause hides the content first, then draws the bar back under the button. At [Instant](../terms.md#speed-and-instant) it jumps.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-slide-out-player-size` | Width and height of the button, and the height of the bar | 48px |
| `--ruby-slide-out-player-width` | Length of the open bar beside the button | 220px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Progress and time show only while the bar is open and playing. Once paused, the player is the button alone.
- The component plays nothing. Connect `playing` to your audio or video element yourself.
