---
name: Dot loader
group: Dot matrix
classes: [RuDotLoader]
selectors: [ru-dot-loader]
showcase: /dot-loaders
summary: A looping waiting state drawn in dots, with sweep, pulse and snake looks; use it for a wait with no known progress, where a spinner would feel generic
layer: −2 well
related: [spinner, dot-progress, dot-matrix, ascii-art, preloaders]
---

# Dot loader

A waiting animation on the dot matrix that loops until the work finishes, in one of three looks.

## Use it when / not when

- Use it for a wait with no known end: loading a panel, syncing, a pending result.
- The wait has a known value: [dot-progress](dot-progress.md) or [progress](progress.md).
- A small indicator inside a control, or a plain look: [spinner](spinner.md).
- A full-page intro that plays while the app loads: [preloaders](preloaders.md).
- A text or picture that animates once and stays: [ascii-art](ascii-art.md) for a generated art
  loader, or [dot-matrix](dot-matrix.md) for your own frames.

## Quick start

```ts
import { RuDotLoader } from '@reazndev/ruby-ui';
// imports: [RuDotLoader]
```

```html
<ru-dot-loader />
<ru-dot-loader variant="pulse" [dot]="7" label="Saving" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-dot-loader` | `variant: 'sweep' \| 'pulse' \| 'snake' = 'sweep'`<br>`dot: number = 6`<br>`gap: number \| undefined = undefined`<br>`shape: 'round' \| 'square' = 'round'`<br>`label: string = 'Loading'` |
<!-- api:end -->

## Options

| Variant | Looks like | Grid | Use it for |
|---|---|---|---|
| `sweep` (default) | A column sweeps left and right, each row a beat behind | 11 × 5 | Inline waits, panels and lists, the wide default |
| `pulse` | Rings breathe out from the centre | 7 × 7 disc | Square areas and a calm wait |
| `snake` | A snake crawls a closed path through every dot | 6 × 6 | A busy process, a background sync |

- `dot` sets the dot size in px (default 6). `gap` defaults to a third of `dot`. Use `[dot]="3"`
  with `[gap]="1"` for an inline loader next to text.
- `shape="square"` for a LED-panel look.
- `label` is the accessible name. Set it to what is loading: "Saving", "Syncing".

## Patterns

```html
<!-- Inline, next to a line of text -->
<p class="status"><ru-dot-loader [dot]="3" [gap]="1" label="Syncing" /> Syncing your library</p>

<!-- A panel waiting for its data -->
<section class="panel">
  @if (loading()) {
    <ru-dot-loader variant="pulse" [dot]="7" label="Loading invoices" />
  } @else {
    <div class="list"><!-- the loaded content --></div>
  }
</section>

<!-- Square, for a loading tile -->
<ru-dot-loader variant="snake" [dot]="5" shape="square" label="Building" />
```

## Design advice

- Use `sweep` by default. It is the wide one and reads well inline.
- Keep the loader at one size per view. Mixing sizes looks like several loaders.
- Use it next to what it waits for: in the panel, not in a corner of the page.
- Don't put a loader on top of content that is already visible; swap the content for it.
- Pick `pulse` for a square area and `snake` for a busy process. Don't mix the three in one view.

## Accessibility and motion

- The host is `role="status"` and its accessible name is `label`. Set `label` to a specific phrase.
  The role is only a status region; if the end of the wait must be announced, announce it in text
  (a toast, or the content that replaces the loader).
- The dots are drawn in a hidden canvas; there is nothing else to read.
- Loops run at the global speed. At Instant, and under reduced motion, each variant holds one still
  frame instead of animating.
- The loop stops when the loader is off screen or the tab is hidden.

## Gotchas

- Only three variants are offered. `orbit` exists in the package's loops but is not a variant; it is
  for the matrix's own spinner.
- The grid size is set by the variant (11 × 5, 7 × 7, 6 × 6). `dot` and `gap` change the size on
  screen, not the grid, so the aspect ratio of each variant is fixed.
- The default `label` is "Loading". Leaving it on a save or a sync reads wrong to a screen reader.
