---
name: Dynamic island
group: Showpieces
classes: [RuIsland, RuIslandState, RuWaveform]
selectors: [ru-island, ng-template[ruIslandState], ru-waveform]
showcase: /show-island
summary: A dark pill hanging from the top edge that morphs between states (live, call, upload, expanded) to show what is happening; a showpiece for status surfaces, not navigation
layer: +1 (ink pill, sticky above the page)
related: [morphing-popover, morphing-dialog, preloaders]
---

# Dynamic island

A pill that hangs from the top edge of its container and springs between sizes as its `state`
changes, with each state's content cross-fading in.

## Use it when / not when

- A status surface at the top of an app or a demo screen: a timer, a call, an upload, playback.
- Not for navigation or menus: use [navigation-menu](navigation-menu.md) or
  [command-menu](command-menu.md).
- Not for a persistent toast: use [toast-card](toast-card.md), which stacks and dismisses.
- Not for an in-page status line: use [banner](banner.md) or [inline-alert](inline-alert.md).

## Quick start

```ts
import { RuIsland, RuIslandState, RuWaveform } from '@reazndev/ruby-ui';
// imports: [RuIsland, RuIslandState, RuWaveform]
```

```html
<ru-island [state]="state()">
  <ng-template ruIslandState="live">
    <span>0:42</span>
    <ru-waveform [bars]="5" />
  </ng-template>
  <ng-template ruIslandState="expanded">
    <span>Night drive</span>
    <button ruIconButton round [icon]="ruPause" aria-label="Pause"></button>
  </ng-template>
</ru-island>
```

Place the island at the top edge of a positioned container. A state with no matching template
is the idle pill.

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-island` (RuIsland) | `state: string = 'idle'` |
| `ng-template[ruIslandState]` (RuIslandState) | `ruIslandState: string = required` |
| `ru-waveform` (RuWaveform) | `bars: number = 5` |
<!-- api:end -->

## Options

- `state`: the name of the `ruIslandState` template to show. `idle` (or any name without a
  template) is the bare pill.
- Size is set in CSS: `--island-w` and `--island-h` (idle size, default 132 × 30px),
  `--island-pad` (inner padding, 8px), `--island-r` (corner radius of the card state, 26px),
  `--hang` (height of the top shoulders, 12px).
- `ru-waveform` `bars`: how many bars pulse out of step (default 5). Colour is `currentColor`.

## Patterns

```html
<!-- Timer while recording, card while playing -->
<ru-island [state]="playing() ? 'expanded' : 'live'">
  <ng-template ruIslandState="live">…timer…</ng-template>
  <ng-template ruIslandState="expanded">…card…</ng-template>
</ru-island>

<!-- Upload progress; the island grows to fit the content of each state -->
<ru-island [state]="uploading() ? 'progress' : 'idle'">
  <ng-template ruIslandState="progress">…ring and percentage…</ng-template>
</ru-island>

<!-- Tint the waveform with the status colour (it follows currentColor) -->
<ru-waveform class="ok" [bars]="4" />
```

## Design advice

- Show at most one island per screen.
- Keep each state's content short: a time, a name, one action. The pill grows to fit, but a
  card with five controls reads as a second screen.
- Use the inverse ink for the pill; it is dark in light mode and light in dark mode. Do not
  restyle it per state.
- Use the success colour for live signals and the danger colour only for a failure state.

## Accessibility and motion

- The island is not a live region. Announce important changes yourself (a toast or the live
  announcer) when the state matters to a non-visual user.
- Buttons inside a state need their own labels (`aria-label` on icon-only buttons, as in the
  showcase).
- `ru-waveform` is `aria-hidden`.
- Motion: the size springs on the bouncy curve, content blurs in as it changes, the old content
  ghosts out. Everything scales with the global speed. At Instant the change is immediate.

## Gotchas

- The state change is a size change, so the island's parent needs room for the largest state.
- The size is read when the state changes. Content that grows later (an image, a web font) is not
  re-measured until the next state change.
- The `ruIslandState` value must match the `state` string exactly, or that state shows the bare pill.
- The shoulders reach 1px above the island's top edge, and the container clips that strip. Place
  the island flush with the top edge of its container.
