---
name: Pinch-off player
group: Media
classes: [RubyPinchPlayer]
selectors: [ruby-pinch-player]
showcase: /player
summary: A play button that grows into a mini player bar and pinches back into the button; use it for a compact clip or track player in a card, row or toolbar
layer: +1 (the bar; the primary button uses its own +1 cap)
related: [video-player, button, toggle-button, progress]
---

# Pinch-off player

A play button that opens into a mini player: the bar grows out of the button, and on pause it pinches back through a thin neck.

## Use it when / not when

- A compact player with progress and elapsed time: a card footer, a list row, a hero.
- A full player with a scrubber and full screen: [video-player](video-player.md).
- Play and pause with nothing to show: [toggle-button](toggle-button.md).
- A plain progress bar with no control: [progress](progress.md).

## Quick start

```ts
import { RubyPinchPlayer } from '@reazndev/ruby-ui/signature';
// imports: [RubyPinchPlayer]
protected readonly playing = signal(false);
```

```html
<ruby-pinch-player [(playing)]="playing" [progress]="0.4" time="1:24" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ruby-pinch-player` | `[(playing)]: boolean = false`<br>`buttonPaint: 'primary' \| 'control' = 'primary'`<br>`progress: number = 0`<br>`time: string = ''` |
<!-- api:end -->

## Options

| Input | Default | Use it for |
|---|---|---|
| `[(playing)]` | `false` | Two-way state. Play opens the bar; pause folds it back to the button. |
| `buttonPaint` | `'primary'` | `primary`: the ruby call-to-action cap. `control`: the neutral material of the bar. |
| `progress` | `0` | Position from 0 to 1, drawn in the bar. |
| `time` | `''` | Elapsed label in the bar, such as `1:24`. |

Size is set with CSS variables, not inputs: see [Restyling](#restyling).

## Patterns

```html
<!-- Card footer: neutral, so the card keeps its one call to action -->
<ruby-pinch-player buttonPaint="control" [(playing)]="playing" [progress]="progress()" [time]="time()" />

<!-- Longer bar -->
<ruby-pinch-player [style.--bar.px]="300" [(playing)]="playing" [progress]="progress()" [time]="time()" />
```

`progress` and `time` come from your player; the component only draws them.

## Design advice

- Use `primary` for the one call to action in a view. Use `control` next to other buttons or inside a card.
- Keep the default 220px bar where it fits. The host shrinks to the container width, so a narrow column still works.
- Drive `progress` and `time` from the real media. A player that shows a made-up position misleads.
- It is a +1 control. Put it on the ground or on a card, not inside a well.

## Accessibility and motion

- The button is a native `<button>`: Enter and Space toggle it.
- It names itself: the label flips between Play and Pause and `aria-pressed` carries the state. Do not add a label of your own.
- The bar and the time are `aria-hidden`. Progress is visual only; give the position in text elsewhere if it matters.
- Motion: play grows the bar out of the button, the content appears once it is open, and the neck thins and snaps as the bar pinches off. Play morphs into pause. Pause hides the content first, then folds the bar in. At Instant it jumps.

## Restyling

| Variable | Changes | Default |
|---|---|---|
| `--ruby-pinch-off-player-size` | Width and height of the button, and the height of the bar | 48px |
| `--ruby-pinch-off-player-width` | Length of the open bar | 220px |
| `--ruby-pinch-off-player-gap` | Space between the bar and the button | 16px |

Set them on one element, a container or `:root`. See [Restyling](../restyling.md).

## Gotchas

- Progress and time show only while the bar is open and playing. Once paused, the player is the button alone.
- `--size`, `--bar` and `--gap` are CSS variables, not inputs. Set them with `[style]` or a class on the element.
- The component plays nothing. Connect `playing` to your audio or video element yourself.
