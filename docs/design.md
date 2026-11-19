# Design

The Linear base. Source files in the sketch: `sketch/palette.js` (colors), `sketch/src/layers.js`
(layers and paint bundles), `sketch/src/base.css` (components and knobs), `sketch/src/shape.js` and
`sketch/src/shape.css` (shape engine), `sketch/src/shared.js` (preset values).

## Knob values

The base preset in `sketch/src/shared.js`. Everything scales from these.

| Knob | Value | What it controls |
| --- | --- | --- |
| `--depth` | 0.6 | Shadow strength |
| `--hl` | 0.7 | Top highlight strength |
| `--grad` | 0.35 | Gradient on raised fills |
| `--ring` | 1.15 | 1px ring strength |
| `--r` | 999px (pill) | Control radius |
| `--r-card` | 20px | Card radius |
| `--smooth` | 0.6 | Corner smoothing: 0 = G1 arc, 0.6 = G2 (iOS-like), 1 = squircle |
| bounce | 0.12 | Spring overshoot |
| `--density` | 0.95 | Control height scale |
| `--weight` | 500 | Label weight |
| `--glass` | 0 | Frosted floating layers |
| primary | ruby | Primary fill (`ruby`, `gloss` or `neutral`) |

## Colors

14 scales of 10 steps, generated in OKLCH (`sketch/palette.js`) and stored as hex. Geist's roles:

| Steps | Role |
| --- | --- |
| 100–300 | Component fills: default, hover, active |
| 400–600 | Borders: default, hover, active |
| 700–800 | Solid fills, the same in both themes |
| 900–1000 | Text and icons: secondary and primary |

- Hues: gray, ruby, pink, orange, amber, yellow, lime, green, teal, cyan, blue, indigo, violet, purple.
- Ruby 700 = `#a50f18` and 800 = `#8a0c14` (pinned). Extras: ruby bright `#dc1826`, ruby deep
  `#760810`, used in the 108° ruby gradient from rubylabs.design.
- Neutrals follow Linear: page `#fafafb` / `#0f1011`, gray 1000 `#111827` in light mode.
- Every 900 text step passes 4.5:1 on the page in both themes.

## Type

Figtree only (300–900). An optional rounded mode uses `ui-rounded` (SF Pro Rounded) with Nunito as
fallback; no rounded Figtree exists and Nunito's metrics are within ~1% of Figtree's.

## Layers

| Layer | Name | Used for | Paint bundle |
| --- | --- | --- | --- |
| +2 | Float | Menus, popovers, dialogs, toasts | `--p2-*` |
| +1 | Raised | Buttons (`--p1-*`), cards and panels (`--s1-*`) | `--p1-*`, `--s1-*` |
| 0 | Ground | Page, stages | `--g0-*` |
| −1 | Field | Inputs, tracks, selected toggles | `--n1-*` |
| −2 | Well | Trays, toolbars, code blocks, drop zones | `--n2-*` |

- Each bundle has `top`, `bot` (fill gradient), `ring`, `hl` (top edge highlight), `shade` (bottom
  edge), `inset` (inner shadow for wells) and `drop` (a CSS `filter` list of `drop-shadow()`s).
  `--p1-*` also has hover values (`hover-top`, `hover-bot`, `hover-ring`, `hover-hl`,
  `hover-shade`, `drop-hover`).
- Buttons and cards share +1 but use different fills, so a button on a card still stands out.
- No raised-on-raised beyond one step. Down-then-up (tray holding raised buttons) is fine.

## Shape engine

Every surface is drawn by one SVG path function (`sketch/src/shape.js`), so G2 corners and inverted
corners match everywhere and work in every browser.

- **Geometry:** a shape is an outline of straight edges with a radius per corner. Corners turning
  the other way are concave and get the same smoothed curve mirrored. Smoothing follows Figma's
  algorithm (as in the MIT-licensed figma-squircle). When a corner has too little room, smoothing
  gives way first, then radius.
- **Inputs:** the element's own `border-*-radius` (so radius stays a CSS rule), `--smooth`, and
  `--s-kind` for the outline kind. Built-in kinds: `rect`, `notch` (card cut around its corner
  button: inner radius = button radius + gap), `tabs` (panel joined to the active tab). The toast's
  `badge-notch` kind lives in `sketch/variants/toast.shape.js`.
- **Paint:** an `<svg class="shape">` behind the content holds a gradient fill, an inner 1px ring,
  an edge highlight/shade stroke, an inner-shadow filter and outer `drop-shadow()`s. All colors come
  from `--s-top --s-bot --s-ring --s-hl --s-shade --s-inset --s-drop`, so states and themes are CSS
  only. Paint does not inherit: every shaped element starts blank.
- **Redraw:** on resize (ResizeObserver), when a tab is selected, and when a notch's button
  resizes. Never on hover.
- **In Angular:** becomes a `ruShape` directive with a kind registry, plus `ruLayer` for paint
  bundles. Components should pass the element to measure (corner button, active tab) instead of
  the directive searching with `closest()`.
- **Fallback:** if JS fails, elements keep plain CSS backgrounds with G1 corners.

## Inverted corners in use

| Where | How |
| --- | --- |
| Tabs | Active tab joins the panel with two concave corners (`tabs` kind). |
| Card | Notch cut around the corner button with an even 6px gap (`notch` kind). |
| Toast | Icon badge sits in a corner notch with curved shoulders (`badge-notch` kind). |

## Interaction states

- **Buttons:** hover brightens (lighter top, stronger highlight) and sinks 0.5px with a tighter
  shadow; press moves 1px down and drops the shadow.
- **Toolbars, menus, tab bars:** nearest-item hover, so gaps never leave nothing hovered
  (`hoverZone` in `sketch/src/shared.js`).
- **Focus:** 2px outline in `--focus` (ruby), offset 2px.
