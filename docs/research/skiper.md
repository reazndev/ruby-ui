# Skiper UI study

Twelve Skiper UI pages the user picked as inspiration. For each one: what it is, how it moves, how
it is built, and how we make our own version in the ruby-ui style.

**License.** Skiper UI is inspiration only (see `components-v1.md`, License notes). Most of these
are Pro components, and the free ones still require attribution. Do not copy code, class names,
SVG paths, images or icon art (the glass icons in 103 are Nucleo's). Take the idea and the timing,
then build it from our foundations.

**How this was measured.** Each page was driven with Playwright (Chromium, DPR 2, dark and light).
Timings come from logging the inline styles that framer-motion writes on every animation frame, so
the curves below are measured, not guessed. All 12 pages loaded; none was paywalled for viewing
(Pro only gates the source). Frames are in `docs/research/skiper/<id>-<n>.png`. Each file is a
strip of frames taken left to right after the interaction.

Shared facts:

- Every demo is React + framer-motion (`motion.div` with springs and `AnimatePresence`), plus
  Tailwind. No canvas or WebGL in any of the 12, and no CSS `clip-path` or masks. Surfaces are
  plain `border-radius` (G1 corners).
- The site follows the system theme (`<html class="light|dark">`). 18, 52, 53 and 11 are fixed
  light demos; 8 is fixed dark.
- Skiper's springs are bouncier than ours: 10–12% overshoot in 103 and 99, about 1% in 3 and 106.
  Our `--ease-spring` (`springEasing` in `foundations/motion/spring.ts`) overshoots only 0.3%.
  With our formula, bounce 0.42 gives 10.7% overshoot peaking at 34% of the duration, which
  matches skiper103. Bounce 0.3 gives 4.6%.

---

## skiper103 · Bouncy accordion (the favourite)

**What it is.** An accordion whose open item splits away from the list, while the closed items
around it fuse into rounded groups.

![dark](skiper/skiper103-1.png)
![light](skiper/skiper103-2.png)

**Layout rule.** It is one `<ul>` of `<li>`s, each with inline `height`, `margin-block` and
`border-radius`:

- Open item: `margin-block: 10px`, all four corners 20px, height 45 → 93px.
- Closed item: margin 0. Top corners are 20px if it is first in the list or the item above is
  open, otherwise 0. The bottom corners follow the same rule with the item below.
- So the closed runs between open items read as single cards, and the open item stands alone
  with a 10px gap above and below. Opening the first item turns the other five into one group
  (light strip, frame 3).

**Motion, measured** (Buy Stuff opens while Schedule closes):

| Time after the spring starts | Opening item | Closing item |
| --- | --- | --- |
| 0 ms | h 45, margin 0, outer corners 20 / 0 | h 93, margin 10 |
| 70 ms | h 67, margin 4.5, corners 9 | h 71, margin 5.5 |
| 135 ms | h 90, margin 9.3 | h 48, margin 0.7 |
| 200 ms (peak) | **h 98, margin 11.0, corners 22.1** | **h 40, margin −1.0** |
| 330 ms | h 94, margin 10.2 | h 44 |
| 600 ms | settled | settled |

- One spring drives everything at once: height, margin and the four corner radii of the opening
  item, the closing item, and the neighbours whose corners round off or square up. Overshoot is
  about 10.4% of the travel, the peak is at about 200 ms, and it settles by about 600 ms. That is
  roughly framer `bounce ≈ 0.3, duration ≈ 0.45 s`.
- The overshoot shows up in the gap: the gap briefly opens to 11px and the closing item's margin
  dips to −1px, so the cards squash into each other and bounce back. That squash is most of the
  "bouncy" feel.
- Body text enters with `opacity 0 → 0.6` and `blur(2px) → 0`, and exits the same way reversed
  (exit takes about 270 ms, then the node is removed). The `<li>` has `overflow: hidden`, so the
  text is clipped by the growing height. It does not slide.
- The chevron rotates 180° on a CSS transition of about 150 ms, ease-in-out.
- Hover only lowers the background opacity (`bg-background/60`). There is no other hover motion.

**Icons.** Nucleo "glass" icons ([close-up](skiper/skiper103-3.png)). Each one has a dark back
shape with a gradient (#575757 → #151515), a frosted front shape (light gray at 60% opacity),
and a copy of the back shape blurred with `feGaussianBlur stdDeviation=2` and clipped to the
front shape, which fakes a backdrop blur inside the icon. A white-to-transparent gradient on the
front shape gives the top highlight. This is lowkey 3D at icon scale, close to our own rules.

**Technique.** framer `animate` on inline styles (not `layout`), with `AnimatePresence` for the
body text. There is no shape work: the groups are only corner radii that switch between 0 and 20.

### Our version

Upgrades **Accordion** (P1) and **Collapsible** (P0). Base: the ng-primitives accordion. It also
needs a new **`stack` shape kind**.

How to adapt it to our rules:

- **Shape engine, not `border-radius`.** Draw each group (a run of closed items, or one open item)
  as one G2 outline. Each item gets a progress value `p` (0 = fused into its group, 1 =
  separate). Corner radius = `--r-card × p`, and the gap = `gap × p`. A `stack` kind returns one
  outline per group from the item boxes, so the radius morph stays G2 the whole way. While the
  spring runs, redraw every frame. Today the engine redraws only on resize (design.md, Redraw),
  so this needs a per-frame redraw hook for the length of the animation, as already planned for
  layout transitions.
- **Layers.** Groups are +1 cards (`--s1-*`) on 0. The open item can stay at +1 with a stronger
  drop shadow while it is detached. Do not raise it to +2.
- **Spring.** Our 0.12 bounce gives 0.3% overshoot. The 10% squash is the whole point of this
  component, so it needs `springEasing(0.42)` (see Needs a decision). Duration = `--t-morph`, so it
  scales with `--speed`. At Instant, items snap and nothing breaks.
- **Body text.** Use the existing `rubyAnimateHeight` for the height, and blur-in text (≤1.2px blur
  per motion.md, rather than Skiper's 2px).
- **Icons.** Round line icons from our set. Optionally add a "glass" icon treatment (see Version C).
- **Copy.** Title only, with the body as one line. No subtitle row.

Version ideas:

- **A · Split stack.** The direct take: the open item detaches with a gap, and closed neighbours
  fuse into G2 groups. The bounce lives in the gap. This is the one to build first.
- **B · Melt bridge.** Instead of a hard gap, the open item stays joined to its neighbours by
  concave (inverted) fillets that pinch thinner as it separates. The neck width runs from full
  card width to 0 and then the join snaps apart, like a droplet leaving. It needs a `bridge` kind:
  two rects joined by a neck with concave corners. This is our signature inverted corner applied
  to motion, and the same kind serves skiper3 Version A.
- **C · Tray and glass.** The list sits in a −2 well. Closed rows are flat in the well, and the
  open row rises to a +1 card inside the well (down-then-up is allowed). Icons get a glass
  duotone: the stroke icon drawn twice, once as a blurred back layer in `--gray-700` and once as
  a crisp front with an `--s-hl` top highlight, all from tokens.

---

## skiper99 · Animated icons 002

**What it is.** Three icon tiles: an arrow that grows a shaft on hover, a menu that becomes a
close icon, and a volume icon that mutes.

![hover arrow](skiper/skiper99-1.png)
![menu to close](skiper/skiper99-2.png)
![mute](skiper/skiper99-3.png)

**Motion, measured.**

- **Arrow (hover).** The chevron moves 2px right (CSS, 500 ms ease-out). A 2px rounded bar with
  `transform-origin: right` scales `scaleX 0 → 1` (300 ms ease-out), so the chevron gains a
  shaft. Leaving the hover reverses it.
- **Menu → close (click).** The top bar goes from `translateY(-5px)` to `rotate(45°)` and the
  bottom bar mirrors it, both on one spring. At 70 ms it reads 30.6°, at 135 ms 49.3°, and it
  peaks at **50.4°** at about 165 ms (12% overshoot). It wobbles to 44.4° and settles at 45° by
  about 470 ms. The middle bar's opacity drops to 0 halfway through with no fade. Mid-flight the
  icon reads as `>`.
- **Volume → mute (click).** The sound-wave group wobbles like a damped shake: −15° at 200 ms,
  +5° at 400 ms, −2° at 600 ms, then 0. The mute slash (a 1.5px bar inside a 3.5px
  background-colored halo at −40°) draws with `scaleY 0 → 1` from the top, starting about 170 ms
  after the click and lasting about 130 ms.

**Technique.** None of these is a path morph. Each icon is built from separate primitives (a
Lucide chevron plus a `div` bar, three `div` bars, an SVG plus a `div` slash) that persist and
only transform. The smoothness the user noticed comes from that continuity: no part appears or
disappears mid-gesture, so every frame is a valid in-between of the same pieces. That is the same
principle as "same number of anchor points", applied to whole pieces instead of points.

### Our version

Upgrades **Icon** (P0), **Copy button** (P1) and **Content swap** (P1). We already have the
general form of this trick: `projects/ui/src/lib/icons` stores every icon as exactly
`RUBY_ICON_STROKES = 10` strokes × `RUBY_ICON_SEGMENTS = 16` cubic segments
(`icons/format.ts`), and `planMorph`/`morphFrame` in `icons/morph.ts` interpolate point for
point. So any icon can morph into any other, which Skiper's approach cannot do. What we take
from Skiper is the choreography, not the technique.

- Morph with the **spring** (overshoot), not `ease-io`, for toggles (menu ↔ close,
  play ↔ pause), so strokes slightly pass their target and settle. Keep `ease-io` for neutral
  swaps.
- **Stagger by stroke.** A secondary stroke (the mute slash, a check's short leg) starts about
  35% into the main motion. Skiper's 170 ms delay out of 470 ms is a good ratio.
- **Reaction wobble.** A damped rotation of ±15° → 5° → 2° on a toggle that means "the sound
  stopped" or "an error happened". It is an effect, so it does nothing at Instant.
- **Draw-on hover.** The hover arrow is a stroke trim (dash offset), not a morph: the shaft draws
  in from the head. It fits "hover sinks": the icon nudges 0.5px, never lifts.
- Round caps and joins are already the house style. All durations come from `ms(base)`.

Version ideas:

- **A · Spring morph.** The existing morph engine with a spring curve and per-stroke delay. Use
  it on menu ↔ close, play ↔ pause and copy ↔ check.
- **B · Piece choreography.** For icons whose pieces map naturally (bars → X, speaker + slash),
  move strokes with transforms (rotate and translate about the stroke centre) instead of point
  interpolation. This keeps lengths constant, so nothing shrinks mid-flight. It could be
  implemented as a `pivot` hint per stroke in the morph plan.
- **C · Trim and wobble.** Hover states built from stroke trimming (arrow shaft, external-link
  tail, search handle) plus the wobble reaction on toggles.

---

## skiper22 · Token swap (Aave)

**What it is.** A two-card swap form: a big amount entry, a USD conversion row, a "Use Max" chip,
a received amount, and a Clear button.

![type 7](skiper/skiper22-1.png)
![Use Max](skiper/skiper22-2.png)
![Clear](skiper/skiper22-3.png)

**Motion, measured.**

- **Big amount.** The real `<input>` has transparent text and caret. A `<span>` overlay renders
  the value. When the value changes, the old span moves `translateY 0 → 100%` (down) and the new
  span enters from `100% → 0` in a clipped (`overflow: hidden`) window. That takes about 330 ms,
  ease-out, with no visible overshoot (it ends at 100.3%).
- **USD row.** Each character is its own `inline-block` span that fades when it changes. The
  row's width is measured (`react-use-measure`) and animated, so the `= $… ⇅` group stays centred
  and slides smoothly as digits are added.
- **Over-balance.** When the amount exceeds the balance, the USD row is replaced by a red
  "Not Enough ETH" label with a blur and scale swap.
- **"Use Max" ↔ "Using Max".** Only the first word swaps, inside a span with an animated width,
  so the chip resizes smoothly.
- **Received amount.** NumberFlow (`@number-flow/react`): each digit column rolls to its new
  value, columns are staggered, and new columns appear with motion blur.
- **Clear.** Values blur out and drop, and the inputs reset to 0.
- **Swap button.** A small circle with a chevron overlaps the bottom edge of the top card (it sits
  at `-bottom-6`) and the top of the next card.

**Technique.** framer `AnimatePresence` keyed by value, a measured width, NumberFlow, and the
transparent-input-with-overlay trick.

### Our version

Upgrades **Number field** (P1), **Sliding number** (P0 effect, already in
`effects/sliding-number.ts` with `roll | slide | odometer`) and **Stat card** (P1). Adds a
**new row: Amount field** (Form controls, P1): a large amount entry with an auto-fitting size, a
conversion line and a max chip, which merges skiper22 and skiper105.

- **Direction rule.** A digit added at the end enters from below and pushes up. Deleting reverses
  it. Clear sends everything down. Skiper drops the old value down for every change, which
  ignores direction.
- **Swap button between cards.** This is a natural inverted-corner spot. Both cards get a concave
  notch around the round button, with an even 6px gap. That needs an **edge notch** variant of
  `notch` (a cut in the middle of an edge instead of at a corner). The button is a +1 round icon
  button and the cards are +1 surfaces. When pressed, the button rotates 180° on the spring and
  the cards swap content in the direction of travel.
- Use our sliding number for every number (one engine). Animate the conversion line's width with
  the content-swap width follow.
- **Error.** Swap the conversion line for a short danger-colored message (`content-swap`
  direction 0). Never add a red border.
- **Copy.** Token names with a 32px round icon. "Max" (verb-first, one word). Clear is secondary,
  so it goes into a ghost icon button or the overflow menu.

Version ideas:

- **A · Notched converter.** Two +1 cards joined by an edge-notch swap button. Typing rolls
  digits, the conversion follows, and the received value uses odometer.
- **B · Single well.** One −2 well holding a −1 amount field. The secondary currency sits under
  it as a small sliding number, and a ⇅ toggle swaps which value is primary: the big and small
  values trade places with a FLIP move and a vertical motion blur.
- **C · Keypad entry (mobile first).** The amount sits on its own, with a 3×4 round keypad (+1
  keys). Each key press makes the digit fly from the key to the amount (origin rule), and
  autoscale keeps it on one line at 390px.

---

## skiper105 · Auto-scale input

**What it is.** A huge, centred money input whose font shrinks as the number grows, so it never
overflows (the Uniswap/Wise pattern).

![autoscale](skiper/skiper105-1.png)

**Motion, measured.** There is none: the font size snaps on each keystroke, 99 → 92 → 79 → 68 →
61 → 55 → 49 → 46 → 43px as `1,234,567,890.55` is typed, with no transition in the computed
style. Thousands separators appear live. The `$` prefix is at 20% opacity while the input is
empty and full opacity once it has a value. The input uses `field-sizing: content`, so it is as
wide as its text, and the font size is the max size × (available width ÷ measured width),
clamped.

**Technique.** Measure, then set `font-size`. Format on input while keeping the caret position.
`inputmode="decimal"`.

### Our version

Part of the **Amount field** row above.

- Improve on Skiper by animating the size change: when the fitted size drops, scale the text
  FLIP-style from the old size to the new one with `--ease-out` over `--t-move`. The text glides
  smaller instead of jumping. At Instant, it snaps.
- The prefix and suffix use `--fg-3` when empty and `--fg` when filled, with a `--t-hover` fade.
- Locale formatting through `Intl.NumberFormat`. Keep the caret position across inserted
  separators (count digits before the caret, not characters).
- `field-sizing: content` is Chromium-only. Fall back to a hidden mirror span for measuring.

Version ideas: **A** smooth shrink (above); **B** shrink plus a per-digit roll from the sliding
number; **C** a two-line fallback that shrinks to a minimum size and then wraps the decimals to a
second, smaller line.

---

## skiper106 · Smooth caret input

**What it is.** A text input whose caret glides to its new position instead of jumping, shown
next to a normal input.

![caret glide on Home](skiper/skiper106-1.png)

**Motion, measured.** Typing moves the caret about 3–6px per character, smoothly. After pressing
Home on "smooth caret", the caret travels 116px → 0 in about 170 ms with a 1px overshoot
(−1px), settling by about 250 ms. That is a stiff spring with about 1% overshoot. The caret is 2px
wide, 0.9em tall and in the primary color (cyan on the site). Its opacity is 1 while it moves.

**Technique.** `caret-color: transparent` on the real input. A `div` overlay sits in the same
grid cell, with `translateX` set to the text width before `selectionStart`, measured with canvas
`measureText` in the input's font. Password fields measure bullets. The position is a framer
spring.

### Our version

Upgrades **Text input** (P0), **Textarea** (P1, harder because of line wrapping) and **Search
field** (P1). Make it an opt-in directive (`rubySmoothCaret`) so every field can use it.

- The caret is a 2px pill in `--accent` (ruby) with round ends.
- Glide = `--ease-spring` over `--t-move`. Blink only after about 500 ms without moving, never
  while moving.
- **Motion blur rule.** A long jump (Home/End, a click far away) gets an x-axis
  `feGaussianBlur` smear of ≤1.2px that peaks halfway (`motionBlur()` in
  `foundations/motion/effects.ts`).
- Handle `scrollLeft` (long values), `selectionchange`, IME composition, and focus loss (hide the
  caret). At Instant, fall back to the native caret: drop the overlay and restore `caret-color`.
- The native input stays the accessible element. The overlay is `aria-hidden`.

Version ideas:

- **A · Glide.** A spring caret, as above.
- **B · Smear.** The caret stretches into a short horizontal pill in the direction of travel and
  snaps back to 2px on arrival (squash and stretch plus blur). Fun for search fields.
- **C · Caret to selection.** When the user selects text, the caret widens into the selection
  highlight (one element morphing from 2px to the selection's width) instead of the highlight
  appearing on its own.

---

## skiper3 · Apple play button

**What it is.** A 60px circle that stretches into a 330px mini player (a track pill plus a
separate round play button).

![open (top), close (bottom)](skiper/skiper3-1.png)

**Motion, measured.**

- **Open.** The container width springs 60 → 330px. At 70 ms it is 111px, at 165 ms 225px, at
  265 ms 296px, and it peaks at **332px** at about 530 ms (1% overshoot, the code says
  `bounce: 0.16`). It settles by about 800 ms. The container is `overflow: hidden` with full
  pill radius. Inside are a 260px pill and a 60px circle, so as the container widens the circle
  is revealed sliver by sliver at the right edge (frames 3–4). It looks as if the circle squeezes
  out of the pill.
- **Content** (progress bar, dots, play triangle) enters at about 300 ms with
  `scale 0.5 → 1`, `blur(4px) → 0`, `opacity 0 → 1`.
- **Close.** The content disappears first, then the width springs back to 60px.
- **First mount.** `scale 0 → 1` plus `y 100% → 0`.

**Technique.** A framer spring on `width` with `layout` on the parent, and clipping that reveals
the second shape. It fakes two separate shapes with one clipped container.

### Our version

Upgrades **Dynamic island** (P2) and **Morphing popover** (P2). Could become a small
**Media control** row (Media, P2) for the portfolio's showcase recordings.

Version ideas:

- **A · Pinch-off.** The circle stretches into a pill, then the play button separates from it
  through a concave neck that thins and snaps, like a droplet leaving. This uses the same
  `bridge` kind as accordion Version B, and the clip trick becomes a real shape. Signature piece.
- **B · Notched player.** The play button stays joined, sitting in a notch at the pill's right
  end (`notch` kind, with an even gap). The pill grows out from the button, so the origin rule is
  met because the motion starts at the button the user pressed.
- **C · Grow from origin.** No split: one +2 pill grows from the circle, and the content blurs in
  (≤1.2px, not 4px) once the width passes about 80%. The simplest version, and a base for the
  dynamic island.

Rules: the pill is +1 (or +2 if it floats), and the play button is a primary ruby round button.
The width spring uses `--ease-spring` over `--t-morph`. On close, content leaves first, then the
shape shrinks (reverse order of opening). At Instant it snaps.

---

## skiper6 · Hover members

**What it is.** A row of 60px portrait thumbnails above a giant display word. Hovering a portrait
swaps the word for that person's name.

![move between members](skiper/skiper6-1.png)

**Motion, measured.**

- **Thumbnail.** Width and height grow 60 → 120px in about 230 ms, ease-out, with no overshoot.
  Neighbours are pushed aside (flex reflow).
- **Name.** Per-letter `inline-block` spans in an `overflow: hidden` line. Old letters slide out
  vertically and new letters slide in from `translateY(100%)`, each over about 450 ms ease-out,
  staggered about 30–40 ms per letter. Hovered text turns red.
- **Cursor follower.** A 120px red circle with an arrow icon, `transform-origin: left top`,
  scales 0 → 1 (about 400 ms) and follows the pointer with a lagging spring (a long tail of
  about 700 ms).

**Technique.** framer variants with `staggerChildren` on the letters, a `useSpring` follower,
and plain flex reflow for the thumbnails.

### Our version

Upgrades **Avatar group** (P2), **Text loop** (P1, which already has a `letters` variant in
`effects/text-loop.ts`) and **Cursor** (P2).

- **Direction rule.** Moving right along the row makes letters roll in left to right, and moving
  left reverses the stagger order. Skiper always staggers the same way.
- **No dead zones.** Use `hoverZone` on the avatar row so the nearest avatar is always hovered.
  The name never flickers back to the default between avatars.
- Avatars are G2 round squares through the shape engine (or circles). The hovered one grows and
  sinks 0.5px (it never lifts) and gets a ruby focus/hover ring drawn by the shape engine.
- Keep the follower optional (portfolio only, off on touch and at Instant).

Version ideas:

- **A · Roster.** An avatar row in a −2 well. The hovered avatar grows to 2×, and the name below
  rolls letter by letter in the direction of travel.
- **B · Overlap stack.** Overlapping avatars, each cut around its neighbour with an inverted ring
  (from the Avatar group notes). Hovering fans them apart with the spring and shows the name.
- **C · Display name.** A hero-sized name using the text loop `letters` variant, with a ruby
  follower dot (not a 120px circle) that snaps to the hovered avatar.

---

## skiper18 · Image cursor trail

**What it is.** Moving the mouse drops a trail of stickers at the cursor.

![trail](skiper/skiper18-1.png)

**Motion, measured.** A new image is placed each time the pointer travels about 88px (the
`distance` prop). Its `left`/`top` are set to the pointer, `z-index` increments, and
`data-status="active"` animates `scale 0 → 1` over 500 ms with an expo ease-out. Once more than
`maxNumberOfImages` (8) are visible, the oldest goes inactive and shrinks with `scale → 0` over
300 ms. The images are a fixed pool reused round robin.

**Technique.** A pointer listener, distance accumulation, a DOM pool, and CSS transitions keyed
on a data attribute. No framer.

### Our version

Upgrades **Cursor** (P2). It also suits the **Empty state** (P1) illustration slot. This is
decoration, so it is portfolio only, off on touch and off at Instant.

Version ideas:

- **A · Icon confetti trail.** Drop +1 round chips holding our icons. They pop with the spring
  from the pointer (origin rule) and shrink in order at the tail.
- **B · Dot-matrix trail.** Use the existing `RubyDotMatrix` (`lib/dot-matrix`). Cells light up
  behind the pointer and fade with a tail (`dot-loader.ts` already has a `trail()` helper). This
  fits the pixel-art dither style named for empty states.
- **C · Ripple stamps.** Each drop stamps a small G2 ring that expands and fades. It is quieter,
  and works for marketing sections.

---

## skiper52 · Hover expand (horizontal)

**What it is.** A row of nine 24rem-tall image strips. The hovered strip widens to a square and
the others stay narrow.

![hover moves the wide strip](skiper/skiper52-1.png)

**Motion, measured.** The strip that was wide shrinks 24 → 5rem while the hovered one grows
5 → 24rem at the same time, so the total width stays constant. The animation lasts about 300 ms
with an ease-in-out curve: slow for the first 70 ms, fast in the middle, and easing into the end,
with no overshoot. The wide strip shows a bottom gradient (`black/40 → transparent`) and a
small `# 23` label, which fade in. Strips have 24px (G1) corners and a 4px gap.

**Technique.** framer animates `width` on hover with one state value for the active index.

## skiper53 · Hover expand (vertical)

The same component rotated: horizontal bars stacked vertically, and the hovered bar grows tall.

![vertical](skiper/skiper53-1.png)

### Our version (52 + 53)

**New row: Expand gallery** (Media and showcase, P1). It serves the portfolio's project covers.

- This is an item-to-item move, so use `--ease-io` over `--t-move`. That matches Skiper's
  ease-in-out.
- Shape: each strip is clipped to a G2 path through the **Aspect frame** (P1). The wide strip
  can carry a corner **notch** with an "open" icon button. The notch radius animates with the
  strip, so this needs the per-frame redraw.
- **No dead zones** (`hoverZone`). Keyboard: roving focus with arrow keys moves the wide strip,
  and Enter opens the item. Touch: tap to expand, tap again to open.
- **Responsive.** Horizontal on desktop, vertical (the 53 layout) below about 640px. So both
  pages become one component with an `orientation` that follows the breakpoint signal. At 390px,
  the vertical form is the only one that works.
- **Minimal text.** The label is an index or one word. The gradient scrim uses tokens.

Version ideas: **A** horizontal strips with a notched action; **B** vertical list for mobile and
sidebars; **C** "focus and blur": instead of compressing neighbours, they keep their width and
get a progressive blur and dim, so only the wide one is sharp.

---

## skiper11 · Pixel preloader

**What it is.** A full-screen grid of square cells behind a three-line tagline with a hand-drawn
orange underline. The grid dissolves cell by cell to reveal the page.

![dissolve](skiper/skiper11-1.png)
![underline](skiper/skiper11-2.png)

**Motion, measured** (from load):

- 0.4–1.0 s: the grid and the text fade in. There is a soft white glow behind the text.
- About 1.0–1.9 s: the orange underline draws under "Professional" as a brush-like stroke.
- About 1.9–3.1 s: hold.
- About 3.1–3.45 s: cells vanish in random order, each one instantly (no fade per cell, only a
  random delay). The text fades out with them, and the underline retracts.

**Technique.** framer: a grid of `div`s with randomized `transition.delay`, plus an SVG path
drawn with `pathLength`.

### Our version

Upgrades **Motion grid** (P2) and **Skeleton** (P1). A page transition belongs to the portfolio,
not the library core. We already have the pieces in `lib/dot-matrix`.

- **Origin rule.** Do not dissolve randomly. Dissolve outward from where the user clicked (cell
  delay = distance from the click), with a little random jitter. On first load, start from the
  centre.
- Cells are layer-0 ground tiles. They do not use `border-radius` per cell: drawing the whole
  grid on one canvas is cheaper.
- Underline: a ruby stroke with round caps, drawn with dash offset over `--t-morph`.
- At Instant, there is no preloader at all.

Version ideas: **A** radial dissolve from the click point (page transition); **B** dot-matrix
loader showing a short word or the logo, then dissolving; **C** underline highlight only, as a
small text effect ("draw a ruby underline under a key word when it scrolls into view").

---

## skiper8 · Words preloader

**What it is.** A full-screen white panel that cycles "Hello" through other languages, then lifts
away with a curved bottom edge.

![words and curtain](skiper/skiper8-1.png)

**Motion, measured** (from load):

- 0.5–1.8 s: "Hello" fades in slowly (gray to near black).
- About 1.8–2.6 s: the words switch quickly (bonjour, Ciao, ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਜੀ…), about
  150–200 ms each, with no motion per word.
- About 2.6–3.0 s: the panel slides up. Its bottom edge is an SVG path with a convex curve (the
  centre hangs lower than the sides) that flattens as the panel leaves. The word rises with the
  panel.

**Technique.** framer `AnimatePresence` exit on the panel. The curve is an SVG `path` whose
quadratic control point animates from deep to flat.

### Our version

Upgrades **Text loop** (P1). There is no library row for preloaders, and there should not be one:
put it in the portfolio only.

- Words swap through the text loop's `blur` variant. Swaps happen in place, so the direction
  rule does not apply.
- **Curtain.** The panel's bottom edge is drawn by the shape engine as a G2 curve. The exit moves
  in the direction of travel (up), with a vertical motion blur on the text.
- At Instant, there is no preloader.

Version ideas: **A** curtain with a G2 convex edge; **B** a ruby panel that splits along an
inverted-corner seam (top and bottom halves part); **C** the words only, as a hero text loop with
no full-screen panel.

---

## What to build tonight

In priority order. "Upgrades" names the existing rows in `docs/components-v1.md`.

| # | Build | From | Upgrades / new row | Needs |
| --- | --- | --- | --- | --- |
| 1 | **Split stack accordion** (versions A, B, C) | 103 | Accordion (P1), Collapsible (P0) | `stack` shape kind, per-frame shape redraw while a spring runs, a bouncier spring (decision below) |
| 2 | **Spring icon morphs** (spring easing, per-stroke delay, wobble, trim hover) | 99 | Icon (P0), Copy button (P1), Content swap (P1) | Extends `icons/morph.ts`; no new foundation |
| 3 | **Smooth caret** (`rubySmoothCaret`, glide / smear / caret-to-selection) | 106 | Text input (P0), Search field (P1) | `motionBlur()` from foundations |
| 4 | **Amount field** (auto-fit with smooth shrink, digit roll, conversion line, notched swap) | 22 + 105 | New row "Amount field" (Form controls, P1); Number field (P1), Sliding number (P0) | Edge-notch variant of the `notch` kind |
| 5 | **Pinch-off player** (pinch-off / notched / grow) | 3 | Dynamic island (P2), Morphing popover (P2) | `bridge` shape kind (shared with accordion B) |
| 6 | **Expand gallery** (horizontal / vertical / focus-blur) | 52 + 53 | New row "Expand gallery" (Media, P1); Aspect frame, Bento grid | `hoverZone`, breakpoint signal |
| 7 | **Hover roster** | 6 | Avatar group (P2), Text loop `letters` (P1) | `hoverZone`; direction-aware stagger |
| 8 | Later, portfolio only: radial pixel dissolve (11), dot-matrix cursor trail (18), words curtain (8) | 11, 18, 8 | Motion grid, Cursor, Text loop | `lib/dot-matrix` |

Two foundation pieces unlock most of the list. Build them first:

1. **Per-frame shape redraw** during a spring (accordion, gallery notch, player). Today the
   engine redraws only on resize and tab change.
2. **New kinds:** `stack` (groups of rects with per-corner progress), `bridge` (two shapes joined
   by a concave neck of variable width), and an edge-notch option on `notch`.

### Needs a decision

- **Bounce.** Skiper's favourite feel comes from 10–12% overshoot. Our only spring is bounce
  0.12 (0.3% overshoot, nearly critically damped). Options: add one `--ease-spring-bouncy` token
  (`springEasing(0.42)`, 10.7%) for toggles and the accordion, or raise the global bounce knob.
  The first keeps the base calm. Either way it is one curve, and durations still scale with
  `--speed`.
