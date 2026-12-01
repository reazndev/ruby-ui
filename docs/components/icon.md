---
name: Icon
group: Foundations
classes: [RuIcon]
selectors: [ru-icon]
showcase: /icons
summary: A stroke icon from the ruby-ui set that morphs point by point into any other icon, for every glyph in the UI
layer: none (badge mode draws a +1 circle)
related: [icon-state, icon-button, button, dot-icon]
---

# Icon

A stroke icon from the ruby-ui set, 1em square and drawn in `currentColor`. When its `icon` changes,
the strokes morph point by point into the new one.

## Use it when / not when

- Use it for any glyph: in buttons, menus, fields, chips, list rows and headings.
- An action that shows busy, done or error: [icon-state](icon-state.md).
- An icon-only control: [icon-button](icon-button.md), which needs a label and a tooltip.
- A pixel-style glyph: [dot-icon](dot-icon.md).
- To find an icon name, open the Icon library page (`/icon-library`).

## Quick start

```ts
import { RuIcon, ruBell, ruCheck, ruMenu, ruX } from '@reazndev/ruby-ui';
// imports: [RuIcon]
```

```html
<ru-icon [icon]="ruCheck" />
<ru-icon [icon]="open() ? ruX : ruMenu" morph="stagger" />
<ru-icon [icon]="ruBell" badge />
```

## API

<!-- api:start (generated, do not edit) -->
| Selector | Inputs, models, outputs |
|---|---|
| `ru-icon` | `icon: RuIconData = required`<br>`morph: 'ease' \| 'spring' \| 'stagger' = 'ease'`<br>`badge: boolean = false`<br>`set: 'lucide' \| 'hugeicons' = –` |
<!-- api:end -->

## Options

| `morph` | Movement | Used for in the library |
|---|---|---|
| `ease` (default) | Ease-in-out between points | Plain swaps; the default for any change |
| `spring` | Overshoots a little, then settles | Chevrons, switch glyphs, copy, file upload |
| `stagger` | Bouncy spring; strokes start one after another and new strokes draw on | Onboarding checks, a menu turning into a close icon |

| Input | Default | What it does |
|---|---|---|
| `badge` | `false` | Draws the glyph inside a raised +1 circle, 2em across |
| `set` | app-wide `RuIconSet` | Draws from `lucide` or `hugeicons`. An icon missing from that set uses the other drawing |

Set the app default with `provideRuIconSet('hugeicons')`. Changing `RuIconSet` morphs every icon on
screen into the other set.

## Patterns

```html
<!-- Toggle an icon with a morph -->
<button ruButton (click)="open.set(!open())">
  <ru-icon [icon]="open() ? ruX : ruMenu" morph="stagger" />
</button>

<!-- A leading glyph on a button: pass the icon as data, not as a child -->
<button ruButton variant="primary" [icon]="ruPlus">New issue</button>

<!-- One icon from the other set -->
<ru-icon [icon]="ruHouse" set="hugeicons" />
```

## Design advice

- Use one set per app. Switch the app default with `provideRuIconSet`, not each icon.
- Size with `font-size`, not width or height. The icon is 1em square.
- Color with `color`; strokes are `currentColor`.
- Keep the default stroke (`--icon-stroke`, 1.5 in the 24-unit box) unless the design says otherwise.
- An icon-only control needs a label. The icon never carries the meaning alone.

## Accessibility and motion

- The host is `aria-hidden="true"`. The icon is decorative; the control supplies the name (an
  `aria-label`, or visible text).
- A morph runs when `icon` changes and ends on the new icon at rest. Bindings never fight the
  animation.
- Morph timing follows the global speed. At Instant the swap is immediate.

## Gotchas

- `icon` is required. An icon with no drawing in either set throws.
- A morph between unrelated icons looks busy. Pick pairs that read as one change (menu and close,
  copy and check).
- `badge` adds padding, so the badge is about 2em across. Size the container, not the glyph.
