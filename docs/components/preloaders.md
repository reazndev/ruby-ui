---
name: Preloaders
group: Showpieces
classes: [RuWordsPreloader, RuCounterPreloader, RuPixelPreloader]
selectors: [ru-words-preloader, ru-counter-preloader, ru-pixel-preloader]
showcase: /show2-preloaders
summary: Full-cover intro screens that play while a page loads, then reveal it; pick one for a first-load splash, not for inline spinners
layer: 0 (covers the page in the page colour)
related: [motion-grid, dynamic-island, cursor]
---

# Preloaders

Three full-cover loading screens (words, counter, pixels) that share one lifecycle: intro, hold
until progress reaches 1, exit, then `(done)`.

## Use it when / not when

- A first-load splash for a whole page or app shell, shown until the data is ready.
- Not for a spinner inside a card or button: use [button](button.md) `loading`.
- Not for a decorative loop on a hero: [motion-grid](motion-grid.md).

## Quick start

```ts
import { RuCounterPreloader } from '@reazndev/ruby-ui';
// imports: [RuCounterPreloader]
```

```html
<ru-counter-preloader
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
| `ru-words-preloader` (RuWordsPreloader) | `progress: number \| null = null`<br>`(done): void`<br>`words: readonly string[] = HELLO` |
| `ru-counter-preloader` (RuCounterPreloader) | `progress: number \| null = null`<br>`(done): void`<br>`variant: 'corner' \| 'ring' \| 'rise' = 'corner'` |
| `ru-pixel-preloader` (RuPixelPreloader) | `progress: number \| null = null`<br>`(done): void`<br>`origin: { x: number; y: number } \| null = null` |
<!-- api:end -->

## Options

| Component | Look | Use it for |
| --- | --- | --- |
| `ru-words-preloader` | Words flick past, then a curtain lifts away | Brand greeting; short loads |
| `ru-counter-preloader` `variant="corner"` (default) | Large count in the bottom corner over a bar; panel lifts | Default loading screen |
| `ru-counter-preloader` `variant="ring"` | Count inside a ring; the panel closes like an iris | Compact or focused loads |
| `ru-counter-preloader` `variant="rise"` | Ruby fill rises with the count riding its edge | Loads where the progress itself is the message |
| `ru-pixel-preloader` | Dot-matrix loader, then the panel dissolves cell by cell | Playful apps, transitions into a page |

- `progress`: 0 to 1. Leave it unset to simulate a load over the intro.
- `words`: the greeting sequence; the default is "Hello" in eight languages.
- `origin`: where the pixel dissolve starts, in px from the host's top-left. Defaults to the centre.

## Patterns

```html
<!-- Bind real progress; the preloader waits at 100% and then exits -->
<ru-counter-preloader style="position: fixed" [progress]="loaded() / total()" (done)="ready.set(true)" />

<!-- No progress: it simulates a load over the intro, then emits done -->
<ru-words-preloader style="position: fixed" [words]="['Hej', 'Hola', 'Ciao']" (done)="ready.set(true)" />

<!-- Replay from a button: the pixel dissolve starts from the click point -->
<ru-pixel-preloader style="position: fixed" [origin]="origin()" (done)="ready.set(true)" />
```

## Design advice

- Show it on first load only; replaying it on every route change feels slow.
- Use `corner` for most screens; reach for `ring` or `rise` only when the layout suits it.
- Keep the page under it ready to reveal: the preloader hides the page the moment it exits.
- Don't stack two preloaders; one full-cover screen owns the page.

## Accessibility and motion

- The host is `role="progressbar"` with `aria-label="Loading"` and `aria-valuenow` from progress.
  Add a more specific label on the host if the load has a name.
- The words and pixel effects are decorative (`aria-hidden`). Do not rely on them to convey state.
- Motion: the intro and exit scale with the global speed. At Instant there is no motion: with no
  bound progress it emits `done` at once, otherwise it stays still until progress reaches 1.
- The exit leaves a motion blur on the moving element; it is part of the look, not configurable.

## Gotchas

- Without `style="position: fixed"` (or a fixed parent) the screen covers only its positioned
  parent, not the viewport.
- `done` fires after the exit, not when progress reaches 1.
- The host stays in the DOM after `done` with `display: none`. Remove it with `@if` if you need
  the DOM freed.
- A bound progress that never reaches 1 keeps the screen up forever; there is no timeout.
- `play()` replays from the top, for example on a route change. With no bound progress the count
  restarts from 0; with a bound progress it starts from the current value.
