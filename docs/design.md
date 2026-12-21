# Design

Base uses neutral layers and a charcoal accent that turns off-white in dark mode.
Ruby uses warm layers and a ruby accent in both themes. Both keep the concave joins,
round switch thumbs and all [motion](motion.md). The [configuration guide](configuration.md)
covers switching appearances.

Source files: `tools/tokens/palette.js` (colors), `tools/tokens/layers.js` (layers
and paint bundles), `projects/ui/styles/_tokens.scss` (knobs), `projects/ui/src/lib/foundations/shape/`
and `projects/ui/styles/_shape.scss` (shape engine).

## Knob values

The Ruby preset in `projects/ui/styles/_tokens.scss`. Base changes the control radius to 8px, card radius to 12px, depth to 0.24,
highlight to 0.34 and gradient to 0.16. The table lists Ruby values. An app sets
the global ones in `provideRuby({ style })` and its brand and ground colors with `withRubyPalette`
(see [configuration.md](configuration.md)).

| Knob | Value | What it controls |
| --- | --- | --- |
| `--depth` | 0.45 | Shadow strength |
| `--hl` | 0.6 | Top highlight strength |
| `--grad` | 0.35 | Gradient on raised fills |
| `--ring` | 1.15 | 1px ring strength |
| `--r` | 999px (pill) | Control radius |
| `--r-card` | 20px | Card radius |
| `--smooth` | 0.6 | Corner smoothing: 0 = G1 arc, 0.6 = G2 (iOS-like), 1 = squircle |
| Legacy easing | `--ease-spring`, `--ease-bounce` | Both use `--ease-out` |
| `--density` | 0.95 | Control heights, row heights and layout gaps. Container padding (cards, floats, dialogs, tab panels), button padding, font sizes and radii do not scale |
| `--card-pad-default` | 16px 18px 18px | Card padding, on `:root`; each card reads it into its local `--card-pad`, and `--ruby-card-padding` still wins per card |
| `--weight` | 500 | Control labels: buttons, tabs, nav items, choice labels |
| `--weight-content` | 400 | Reading text: list, tree, table and menu rows, timeline, meta |
| `--glass` | 0 | Frosted floating layers |
| primary | ruby | Primary fill (`ruby`, `gloss` or `neutral`) |

## Colors

15 scales of 10 steps, generated in OKLCH (`tools/tokens/palette.js`) and stored as hex. Geist's roles:

| Steps | Role |
| --- | --- |
| 100–300 | Component fills: default, hover, active |
| 400–600 | Borders: default, hover, active |
| 700–800 | Solid fills, the same in both themes |
| 900–1000 | Text and icons: secondary and primary |

- Hues: gray, ruby, pink, orange, amber, yellow, red, lime, green, teal, cyan, blue, indigo, violet,
  purple. `red` (red-orange, hue 33°, 700 = `#e03c1b`) exists for danger, so danger never reads as
  the ruby brand.
- Ruby 700 = `#a50f18` and 800 = `#8a0c14` (pinned). Extras: ruby bright `#dc1826`, ruby deep
  `#760810`, used in the 108° ruby gradient from rubylabs.design.
- Neutrals are warm off-whites (gray hue 70°): page `#eceae6` / `#161513`, floats `#f4f2ee`, knob caps `#f9f7f3`.
  Pure white read as clinical, so no surface is `#fff`. Cards sink a step below the ground, and
  floats lift above it by tone. The dark ground sits one small step above
  Linear's `#0f1011` so text can be softer. Gray 1000, the primary text, is `#2b2621` in light and
  `#dad8d5` in dark, not black and white, so text never glares.
- A well sits a step below whatever it is cut into: darker than the ground on the ground, deeper
  again inside a card, light inside popovers (`CONTEXTS` in `tools/tokens/layers.js`, see Layers).
- Every 900 text step passes 4.5:1 on the page in both themes.
- In the library the scales are SCSS maps (`projects/ui/styles/_palette.scss`, `_layers.scss`),
  generated with `node tools/tokens/export-scss.js`. Edit `tools/tokens/`, then export.

### Roles

**Where ruby goes.** Ruby marks the primary action, controls that are on (checkbox, radio, switch,
slider), position indicators (tab bar, stepper, table of contents, calendar day, progress, charts),
and brand pieces (pricing, call to action, gradient and pixel art). Marks that
repeat down a list stay neutral: checkmarks in menus, the active nav item, the tree
icon, a focused date segment and selected rows use `--fg` and `--selected-fill`. A screen then
shows a handful of ruby spots instead of one per row. Decided 2026-12-10.

`--fg --fg-2 --fg-3` (gray 1000/900/700; `--fg-3` is nudged toward 900 so it passes 4.5:1 on
every layer), `--accent` (ruby 700), `--focus`, `--page`,
`--hover-fill`, `--row-line`. Roles are emitted with each theme, so `data-theme` on any element
themes that subtree.

`--accent-fg` is ruby for marks, icons and text on neutral surfaces: a radio dot, a switch icon,
a chart line. `--accent` (ruby 700) is a fill and reads too dark on the dark layers (2.4:1), so
dark mode lifts ruby bright 15% toward white: 4.9:1 on the ground, 4.0:1 at the top of +1 floats, more on the darker wells. Light
mode uses ruby 700 (7.5:1). Use `--accent` for ruby fills and `--accent-fg` for ruby on gray.

`--selected-fill` / `--selected-fill-hot` tint selected rows and pressed toggles (`--fg` at 8% /
11%, one step above `--hover-fill`). `--scrim` dims the page behind dialogs, drawers and the command
palette (gray 1000 at 18% light, black 45% dark); `--scrim-soft` is the lighter spotlight version. `--scrim-chrome` sits behind the phone sidebar drawer: the same as `--scrim` in light, 70% black in dark, because the drawer's −1 chrome is darker than the ground there.

`--selection-bg` / `--selection-fg` paint `::selection` on the whole page: `--accent-fg` at 22%
(light) or 32% (dark) behind `--fg` text, so selected text reads in both themes.

### Sizes and shared values

In `_tokens.scss`. Heights multiply by `--density` and round to an even pixel (`tokens.dense()`), so
edges and separators beside them stay sharp and even icons centre on whole pixels. Use `tokens.dense(44px)` for a component's own
density-scaled size.

| Token | Value | Used by |
| --- | --- | --- |
| `--h-sm` `--h-md` `--h-lg` | 28 / 34 / 40px | Every control: buttons, fields, triggers, segmented trays, chips (sm), pagination |
| `--h-row` | 32px | Rows in floats: menu items, options |
| `--r-float` | 14px | Non-modal floats: menu, pickers, popover, hover card, rich tooltip |
| `--r-tip` | 10px | Plain tooltip |
| `--r-icon` | `min(--r, 10px)` | Icon-only buttons and toggles; a toolbar tray adds its padding to it so the corners stay concentric |

A container that changes `--density`, `--r`, `--r-float` or `--float-pad` carries
`data-ruby-scope`, so `--h-*`, `--h-row`, `--r-icon` and `--row-r` are worked out again inside it
(`@mixin tokens.derived`). Without it they keep the values worked out on `:root`.

**Nested corners are concentric.** A rounded container that pads its children declares the pad
once (`--tray-pad`, or a component name such as `--side-pad`) and derives the other radius from it:
inner = outer − pad, or outer = inner + pad. Then a change to `--r`, `--r-card` or `--r-float` keeps
the gap to the edge even all the way round. Pills stay pills: a pill inside a rounded square is left
as it is.
| `--float-pad` | 4px | Padding of menus, listboxes and pick panels |
| `--row-r`, `--row-font` | `--r-float` − `--float-pad` (10px), 13px `--weight-content` | Menu, option and command rows |
| `--disabled-opacity` | 0.5 | Every disabled control and row, with `cursor: not-allowed` |
| `--icon-stroke-mark` | 2.25 | Button icons beside labels, checks, dashes and dots at 12–16px |
| `--icon-stroke-status` | 2 | Status icons in banners, alerts and toasts |

`shape.solid-cap($color)` (`_shape.scss`) turns one solid color into raised cap paint (`--s-*`);
`shape.solid-cap-css($color)` does the same with CSS backgrounds for small unshaped fills.

### Spacing

`--space-0` … `--space-8`: 0 2 4 8 12 16 24 32 48px (`$space` in `_tokens.scss`). Gaps multiply a
step by `--density`, like control heights do.

### Status colors

| Role | Default hue | Tokens |
| --- | --- | --- |
| Success | green | `--success` (solid 700), `--success-fg` (text 900), `--success-bg` (tint 200), `--success-line` (500), `--success-on` (text on solid) |
| Warning | amber | `--warning-*`, same parts |
| Info | blue | `--info-*`, same parts |
| Danger | red | `--danger-*`, same parts |

Danger is brighter and more orange than ruby (`#e03c1b` against `#a50f18`), so a destructive button
and a primary button never look alike. This set (A, "tomato danger") was picked on 2026-11-20 and
is the only one; the `status-roles` mixin in `_theme.scss` emits it.

Every status part is mixed 40% toward the gray of the same step (`$status-mute`), so dots, tints,
icons and error text inform without shouting; lightness stays, so contrast stays. The destructive
button is the one exception: it fills with `--danger-solid` (red 800 at full strength), because it
is the one place danger has to stop the hand. Decided 2026-12-10.

## Type

Figtree Round, our own cut of Figtree with rounded corners and stroke ends, is the Ruby UI font
(`--font`). Plain Figtree is the alternative. Two
weights carry most text: 500 (`--weight`) for control labels, so controls read as controls, and 400
(`--weight-content`) for what you read in rows, cells and body copy. Headings and emphasis go
heavier.

- **Code.** Code blocks and diffs use [Paper Mono](https://github.com/paper-design/paper-mono/releases/tag/v1.000)
  through `--font-mono`. The variable WOFF2 covers weights 100 to 800.
- **Self-hosted.** `styles/_fonts.scss` declares the fonts from `projects/ui/fonts/`, which ships with
  the library, and `ruby.scss` includes it. Apps load nothing from Google Fonts. An app with its
  own font skips the bundled faces with `@use '@reazndev/ruby-ui/styles/ruby' with ($fonts: false)`.
- **Weights.** Figtree Round is static, so it has one file per weight the components set: 300–900
  in steps of 100, plus 450, 550, 650 and 750. They are built from
  Figtree's sources at a radius of 0.45 of the stem width (corner method).
- **Metrics.** Both Figtree fonts use ascent 90%, descent 30%, line gap 0. The line box stays 1.2em, but
  the text sits 0.05em higher, so a line's centre falls between lowercase and capitals and text
  centres beside icons. Single-line control labels use `text-box: trim-both cap alphabetic`
  to centre capitals. Native inputs use a 0.1em top inset to offset the 0.05em shift. Masked
  password dots and multiline text keep their original positions.
- **While fonts load.** `Figtree Round Fallback` and `Paper Mono Fallback` scale a font the device
  already has to our widths and line box, so text doesn't move when the web fonts arrive. A device
  with none of the listed fonts, such as Android, shows its own font at its own size.
- **No italics.** Figtree Round has none; the browser slants the upright where italic is set.

## Layers

Lowered first (decided 2026-12-11). Most of the screen sinks: cards, panels, fields, triggers and
trays are −1. Only what floats or what you grab rises to +1. Fewer raised surfaces means fewer
shadows, highlights and rings on one screen.

| Layer | Name | Used for | Paint bundle |
| --- | --- | --- | --- |
| +1 | Raised | Floats: menus, popovers, dialogs, drawers, toasts, dragged items (`rubyPaint="float"`, the default). Knobs: switch knob, slider thumb, segmented and pill-tab thumbs, selected toolbar toggles, number-field steppers, kbd keys (`control`). Primary and danger buttons (`primary`) | `--f1-*`, `--p1-*`, `--pri-*` |
| 0 | Ground | Page, main panel | `--g0-*` |
| −1 | Field | Cards, panels, tables, tab panels, inputs, select/date/color triggers, trays, toolbars, tracks, code blocks, drop zones | `--n1-*` |
| −2 | Deep | A −1 cut into a −1: a field in a card, a track in a panel. Automatic. Set by hand on the list well of select and combobox, so it reads darker than its trigger | `--n1-*` (deep copies) |

- Each bundle has `top`, `bot` (fill gradient), `ring`, `hl` (top edge highlight), `shade` (bottom
  edge), `inset` (inner shadow for wells) and `drop` (a CSS `filter` list of `drop-shadow()`s).
  `--p1-*` also has hover values (`hover-top`, `hover-bot`, `hover-ring`, `hover-hl`,
  `hover-shade`, `drop-hover`).
- **Wells follow what they are cut into.** The well tokens (`--n1-top`, `--n1-bot`, `--n1-inset`,
  `--n1-drop`, `--l-n1-bg`, `--l-n1`) have four copies in `tools/tokens/layers.js`: on the ground,
  inside a −1 (`--deep-*`, the −2 step), inside a +1 (`--raised-*`) and inside a −1 in a +1
  (`--raised-deep-*`). `shape.paint()` repoints them: a −1 surface hands `--deeper-*` to its
  children, the ground resets them, a +1 surface hands down the raised copies. So nobody writes
  `rubyLayer="-2"` except for the rare well that must sit deeper than its context says, and a −1
  inside a −2 stays −2.
- **Selection is never raised.** The marker on the current item in a list or nav (sidebar, breadcrumbs, pagination,
  listbox, option list, selectable list, list, accordion tray) is a sunken −1 pill. Knobs and
  thumbs you drag or that switch a control stay raised.
- **Buttons:** only primary and danger rise. Secondary is a quiet flat fill. Controls that sit on
  photos or video use `variant="float"`, so they stay readable.
- **Modal floats** (dialogs, drawers) use `--f1-drop-lift`, a deeper shadow, so a menu opened from
  them still separates.
- `--surface` is the fill of the nearest painted surface, for children that must match what they
  sit on (chart cutouts, badge rings, table rows).
- App shells (`ruby-sidebar`): the chrome behind the sidebar is −1, the main panel is ground (0), and
  cards inside it are −1 again. On phones the sidebar is a +1 drawer.
- Floats sit on the same +1 fill as knobs; nothing stacks beyond +1.

## Breakpoints

One scale, in `RUBY_BREAKPOINTS` / `RubyBreakpoints` (services/breakpoints.ts). SCSS media queries repeat
the same numbers.

| Name | Width | Used for |
| --- | --- | --- |
| `mobile` | < 640px | Components switch to their phone form: sheets, full-width dialogs, command menu sheet |
| `narrowShell` | < 760px | App shells switch to their phone layout: sidebar drawer, one pane at a time (`isNarrowShell`) |
| `tablet` | 640–1023px | Two-column layouts that tighten |
| container 440px | < 440px container | Rows inside a component: settings rows, stepper, page header actions |

## Shape engine

Keep `RubyControlShape` for circles and pills. CSS follows the host radius without a resize observer.
For square controls such as checkboxes and icon buttons, use the SVG engine so `--smooth` applies.

Use `rubyShape` for G2 corners, notches, fused outlines, media clips and buttons that can switch
to a reflection or progress fill. The SVG engine draws these with `shapePath` in
`foundations/shape/geometry.ts`. A CSS clip alone would cut off the shadow or leave a round
inner rim that misses the G2 edge.

- **Geometry:** a shape is an outline of straight edges with a radius per corner. Corners turning
  the other way are concave and get the same smoothed curve mirrored. Smoothing follows Figma's
  algorithm (as in the MIT-licensed figma-squircle). When a corner has too little room, smoothing
  gives way first, then radius. Corners may turn by any angle, not only 90° (the flared walls of an
  edge notch): the same construction runs in the corner's own frame, and right angles draw exactly
  as before. A kind may return several outlines; they share one surface, and each gets its own
  gradient and edge light.
- **Inputs:** the element's own `border-*-radius` (so radius stays a CSS rule), `--smooth`, and
  `--s-kind` for the outline kind. Built-in kinds: `rect`, `notch` (card cut around its corner
  button: inner radius = button radius + gap), `tabs` (panel joined to the active tab). The
  `badge-notch` kind cuts a card around an icon badge, and `cup` cuts a well around the half of a
  pill that lies on it (`--cup-top` or `--cup-bottom` deep, `--cup-r` corners).
- **Paint:** an `<svg class="shape">` behind the content holds a gradient fill, an inner 1px ring,
  an edge highlight/shade stroke, an inner shadow (the area around the outline, blurred by one
  filter the whole document shares and clipped back inside) and outer `drop-shadow()`s. All colors come
  from `--s-top --s-bot --s-ring --s-hl --s-shade --s-inset --s-drop`, so states and themes are CSS
  only. Paint does not inherit: every shaped element starts blank. `--s-body` is an optional middle
  stop. Without it the fill runs evenly from top to bottom. The primary cap keeps pure ruby in
  the middle. Primary buttons, danger buttons and primary groups share a radial highlight.
  On hover the reflection grows from the top center inside the outline. Pressing a primary or
  danger button compresses the reflection. The top rim darkens and the lower rim catches the light.
- **Redraw:** on resize (ResizeObserver), when a tab is selected, and when a notch's button
  resizes. Never on hover. While something moves without resizing, see Animated redraws below.
- **In Angular:** `[rubyShape]` takes a kind function (`rectShape`, `notchShape`, `tabsShape`,
  `badgeNotchShape`, tree-shakable) or a name registered with `provideShapeKinds()`, and
  `[rubyShapeTarget]` for the element the kind measures (corner button, active tab, badge), plus
  `[rubyShapeTargets]` for kinds that join several boxes. One ResizeObserver for the whole page
  watches every shaped element and its targets; the shapes that resized in a frame measure first
  and paint after, so they share one layout. The SVGs are sized by CSS and have no viewBox, so a
  redraw only writes paths. Kind settings are CSS lengths (`--notch-gap`, `--notch-shoulder`,
  `--tab-join`, `--split-gap`, `--join-radius`, `--neck`, `--neck-radius`); `setVars()` and
  `animateTo()` override them from JS.
- **Layers:** `rubyLayer="-2|-1|0|1"` sets the `--s-*` paint from the bundle, with hover and pressed
  paint when the element also has `rubyInteractive`. On +1, `rubyPaint` picks `float` (popups,
  `--f1-*`, the default), `control` (knobs you drag, `--p1-*`), `quiet` (a flat neutral tint with no
  ring or shadow, for secondary buttons, selection thumbs and keycaps; tweak with `--quiet-fill` and
  `--quiet-fill-hover`) or `primary` (ruby fill, `--pri-*`).
- **Buttons:** `primary` and `danger` wear the pillow cap (the call to action). `secondary`, the
  default, is the quiet paint (`data-paint="quiet"`) that does not stand out. `float` is the +1 popup paint for controls over
  photos and video. `ghost` has no layer until hovered.
- **Fallback:** until the engine draws (SSR, no JS), a `[data-layer]` element paints a plain CSS
  gradient and 1px ring with its own G1 corners. The engine sets `data-shaped` once drawn.

### Kinds that join boxes

In `foundations/shape/joins.ts`. Group and bridge take their boxes from `[rubyShapeTargets]`.

| Kind | What it draws | Settings |
| --- | --- | --- |
| `groupShape` | Boxes that touch merge into one outline: straight joins where widths match, concave corners where they step. Boxes apart get their own outlines, and the corners facing a gap round off as it opens (box radius × gap ÷ `--split-gap`, up to 1.25×). Stacks vertically or side by side, whichever way the boxes spread. | `--split-gap` (10px), `--join-radius` (8px) |
| `bridgeShape` | Two boxes joined by a neck with concave corners, a smooth waist. Below 0.5px the neck snaps into two outlines. | `--neck` (half the narrower box), `--neck-radius` (half the gap) |
| `edgeNotchShape` | The edge nearest the target is cut around it with an even gap, meeting the edge in curved shoulders. The arc is centred on the target; when the target sits half outside the edge, the walls flare instead of the arc shrinking. | `--notch-gap` (6px), `--notch-shoulder` (10px) |

Because the group kind derives corners from gaps, a component animates only the gaps (margins) and
the corners follow on the same curve. The accordion works this way.

### Fused runs (`ruby-fuse`)

`ruby-fuse` (`foundations/fuse`) is the one primitive for items that sit next to each other and
fuse into one shape while they are "on": selected toggles, filled rating pills, toolbar buttons,
selected list rows, the number field's side buttons and table pills. Give it the items (elements
or a selector) and which are on; it draws one `groupShape` per run behind them and animates the
runs as items turn on, turn off, reorder or leave. `paint` picks the +1 paint, `tint`
(`--selected-fill`) or `none`; `seam` draws a hairline between fused items. Do not hand-roll a
fused group with `groupShape` for this.

### Animated redraws

`RubyShapeAnimator` (root service) runs one animation-frame loop for every shape that moves. Each
frame it runs every driver's step (writes: the styles that move things), then measures every shape
named (reads only), then paints them all (writes only). However many shapes animate, a frame costs
one layout and never reads after a write. A ResizeObserver firing for a shape the loop already
painted that frame skips its redraw.

```ts
const stop = animator.drive((now) => {
  item.style.marginTop = `${gap * spring.at(now)}px`; // write; the first step runs at once
  return !spring.settled(now);                          // false ends it after this frame
}, () => [shape]);                                       // redrawn after every step
```

- `RubyShape.animateTo({ '--neck': 0 }, { duration?, bounce? })` animates lengths in the shared loop.
  Each move starts at the current value and ends at the target. The legacy `bounce` option has no effect. `setVars()` sets them without motion.
- `RubyShape.measure()` returns the paint step, for anything batching shapes itself; `redraw()` still
  measures and paints at once.
- Durations scale with `--speed` (drivers use `RubyMotion.ms()`); at Instant each move finishes on
  its first step, so the end state paints at once.

## Inverted corners in use

| Where | How |
| --- | --- |
| Tabs | Active tab joins the panel with two concave corners (`tabs` kind). |
| Card | Notch cut around the corner button with an even 6px gap (`notch` kind). |
| Accordion | Closed items fuse into one card; where widths step, the joins are concave (`groupShape`). |
| Fused runs | Neighbouring "on" items share one shape with concave joins (`ruby-fuse`). |
| Menu | An open submenu grows out of the parent menu as one surface with a concave join. |
| Swap field, player | A round button sits in a notch in the middle of an edge (`edgeNotchShape`). |
| Bridge | Two cards joined by a concave waist that can pinch off (`bridgeShape`). |
| Select, combobox | The list well slides out from under the trigger; the trigger's half that lies on it is cut out, so the trigger stays on top (`cupShape`). |

## Interaction states

- **Buttons:** hover brightens (lighter top, stronger highlight) and pushes back a little with a
  tighter shadow; press pushes further and drops the shadow. Nothing moves up or down.
- **Toolbars, menus, tab bars:** nearest-item hover, so gaps never leave nothing hovered
  (`hoverZone` in `foundations/interactions/hover-zone.ts`).
- **States:** `rubyInteractive` uses ng-primitives interactions, which set `data-hover`, `data-press`
  and `data-focus-visible` (touch-safe). Hover zones set `data-hot`; styles treat it like hover.
- **Focus.** The caret shows focus in editable fields. Buttons and other controls show a 2px
  neutral outline with a 1px gap (`--focus`, `--focus-width`, `--focus-offset`). Simple controls use CSS outlines.
  On SVG surfaces a second path follows the outline, including notches. Use `--s-focus: 1` to show it.
  With increased contrast, fields also show this outline. Invalid fields keep their error color.
- **Touch targets:** on coarse pointers every control's hit area grows to 40px each way without
  changing its look. SCSS components include `interactions.touch-target` once (the element must
  be positioned and leave `::after` free); plain-CSS components add the `ruby-touch` class.
- **Scroll edges:** scrollers fade their edges where more content hides with `[rubyScrollFade]`
  (`layout/scroll-fade.ts`). Each fade grows with the distance left to scroll, up to 28px
  (`RUBY_SCROLL_FADE`). `ruby-scroll-area` uses the same directive.
- **Cut text:** a line that does not fit fades out at the cut edge, never ends in "…". Use
  `@include text.truncate` (`styles/_text.scss`) or the `ruby-truncate` class; the fade only shows
  while text is hidden. Text inputs get the same fade from `rubyScrollFade`. Browsers without scroll
  timelines fall back to the ellipsis.

## Stacking

`--z-raised` 1, `--z-sticky` 10, `--z-lift` 20, `--z-modal` 30, `--z-popover` 40, `--z-tooltip` 50,
`--z-toast` 60. Floating elements are positioned by ng-primitives (floating-ui) and portaled, so equal
values resolve by DOM order. Popups stay on top: a shaped surface that contains an open trigger
(`data-open` from ng-primitives, or `data-ruby-open`) rises to `--z-lift`.

## Color roles

Choose roles before raw palette steps. Use `--ruby-accent` for a brand fill,
`--ruby-accent-on` for text on it, `--ruby-accent-fg` for brand text on a neutral
surface and `--ruby-muted-fg` for secondary text. For feedback, choose
`--ruby-success`, `--ruby-warning`, `--ruby-info` or `--ruby-danger`.
Each has an `-on` foreground for its fill, `-fg` for text on a neutral surface,
`-bg` for a tint and `-line` for a boundary. Destructive buttons use
`--ruby-danger-solid`. Override the roles on the theme root for both modes.
