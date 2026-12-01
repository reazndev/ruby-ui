---
name: Dot icon
group: Dot matrix
classes: [RuDotIcon]
selectors: [ru-dot-icon]
showcase: /dot-icons
summary: One of 20 pixel glyphs on a shared 9×9 dot grid that morphs into the next when `name` changes; use it for a small status or state mark with a retro dot look
layer: −2 well
related: [icon, dot-matrix, dot-text, dot-loader, status-dot]
---

# Dot icon

A pixel glyph from a set of 20 on the 9×9 dot grid, where changing `name` morphs the dots from one
glyph to the next.

## Use it when / not when

- Use it for a small state mark in dots: play to pause, a sun to a moon, a check after a save.
- A general icon set with many glyphs, or an icon in a button: [icon](icon.md). Buttons take icon
  data from the icon set, not a dot icon.
- A word in dots: [dot-text](dot-text.md).
- A waiting state: [dot-loader](dot-loader.md).
- A status colour dot, with no glyph: [status-dot](status-dot.md).

## Quick start

```ts
import { DOT_ICON_NAMES, DotIconName, RuDotIcon } from '@reazndev/ruby-ui';
// imports: [RuDotIcon]

readonly playing = signal(false); // signal from @angular/core
```

```html
<ru-dot-icon [name]="playing() ? 'pause' : 'play'" label="Playback" />
<ru-dot-icon name="check" [dot]="6" color="1" />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-dot-icon` | `name: DotIconName = required`<br>`dot: number = 4`<br>`gap: number \| undefined = undefined`<br>`shape: 'round' \| 'square' = 'round'`<br>`color: number = 0`<br>`transition: 'auto' \| 'touch' \| 'dissolve' \| 'wave' \| 'scanline' \| 'travel' \| order function = 'auto'`<br>`label: string \| undefined = undefined` |
<!-- api:end -->

## Options

The 20 names (`DOT_ICON_NAMES` lists them at runtime):

| Group | Names |
|---|---|
| Actions | `play`, `pause`, `plus`, `minus`, `check`, `close` |
| Things | `heart`, `star`, `home`, `bell`, `mail`, `lock`, `user`, `chat`, `music` |
| Weather and light | `sun`, `moon`, `cloud`, `bolt` |
| Mood | `smile` |

- `color` is a palette index: 0 ruby (default), 1 teal, 2 orange, 3 ink.
- `dot` sets the dot size in px (default 4). `gap` defaults to a third of `dot`.
- `transition` as on the [dot matrix](dot-matrix.md). `auto` dissolves for a change from code and
  plays from the pointer when a click caused it.

## Patterns

```html
<!-- A toggle that morphs between two glyphs -->
<button ruInteractive (click)="playing.set(!playing())" [attr.aria-pressed]="playing()">
  <ru-dot-icon [name]="playing() ? 'pause' : 'play'" [dot]="6" label="Playback" />
</button>

<!-- A status mark: ink when idle, ruby when it needs attention -->
<ru-dot-icon [name]="failed() ? 'close' : 'check'" [color]="failed() ? 0 : 3" [dot]="5" [label]="failed() ? 'Failed' : 'Saved'" />

<!-- Travel: the glyph's lit dots move to the new shape -->
<ru-dot-icon [name]="mode()" transition="travel" [dot]="8" color="2" />
```

## Design advice

- Use one size per row. The grid is always 9 × 9, so a small `dot` is the small icon.
- The default is 4 px dots. The showcase's large sample uses 9 px.
- Use the set's glyphs only. A missing glyph has to come from the icon library instead.
- Use ruby (color 0) for a state that needs attention, ink (3) for a calm one.
- Pairs that belong together, such as play and pause, morph best.

## Accessibility and motion

- The host is `role="img"` with `aria-label` set to `label`, or to the name when `label` is not set.
  Set `label` when the name is not the meaning: `label="Playback"` for `play`.
- There is no decorative switch. When text beside the glyph says the same, wrap it in an element with
  `aria-hidden="true"`.
- A name change morphs the dots over the global speed. At Instant the new glyph appears at once.

## Gotchas

- `name` is required and must be one of the 20; the type rejects other names.
- The dot set is separate from the icon library. A dot icon is not an icon value for `[icon]` and
  takes none of the icon styling.
- The label defaults to the name (for example "heart"), which is rarely the right accessible name.
  Set `label`.
- The grid is always 9 × 9 for every glyph. A glyph does not change the size of the component.
