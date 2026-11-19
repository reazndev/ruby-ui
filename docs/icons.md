# Icons

ruby-ui has its own icon set: Lucide (ISC) redrawn so that every icon has the same structure.
Because every icon has the same number of points, any icon can morph into any other, point by
point. The morph is the point of the set; there is no blur or scale on top of it.

## Format

| Rule | Value |
| --- | --- |
| Box | 24 × 24, like Lucide |
| Strokes per icon | `RU_ICON_STROKES` = 10 |
| Cubic segments per stroke | `RU_ICON_SEGMENTS` = 16, so 49 points per stroke |
| Stroke | `currentColor`, round caps and joins, width `--icon-stroke` (default 1.5) |
| Size | 1em square, so `font-size` sizes it |

Why 10 × 16: across the 199 curated icons, 191 have six strokes or fewer and the most is 9 (sun,
sliders, grip), so 10 leaves one spare. Most strokes have 1 to 8 native segments; 16 keeps every
icon within 0.25 units of Lucide (the star, the worst case, after merging its rounded points),
while 12 would bend the gear, receipt and star by up to 0.5 units.

- **Unused strokes** are not stored. At rest they are not drawn. In a morph, a stroke with no
  partner shrinks into its own middle (the middle anchor of an open stroke, the centre of a closed
  one) and fades out late; a new stroke grows from its own middle and fades in early. That is
  where a shape would naturally grow from: the bar of a plus folds into the minus, the slash of
  eye-off draws out from the eye.
- **Closed strokes** have no `Z`; their last point equals the first. Round caps on the meeting
  ends look like a round join, and a closed stroke can morph into an open one without a jump.
- **Dots** (the dot of `info`, the beads of `ellipsis`) are tiny strokes or small circles, drawn
  with round caps.

### Packing

`data` holds only the used strokes, each as 49 points × 2 coordinates. A coordinate is stored in
12 bits as two URL-safe base64 characters: `round((v + 4) × 100)`, so values from −4 to 36.95 at
0.01 precision. One stroke is 196 characters; icons range from 196 (a single line) to 1764
characters. Each icon is its own export, so apps only bundle the icons they import.

## Normalization (build time)

`tools/icons/build.mjs` reads Lucide's SVGs and writes `projects/ui/src/lib/icons/icons.ts`.

1. **To cubics.** `path`, `circle`, `ellipse`, `line`, `rect` (with rounded corners), `polyline`
   and `polygon` become subpaths of cubic segments. Arcs split into pieces of at most 90°.
   Zero-length segments inside a stroke are dropped.
2. **To 16 segments.** Every native anchor is kept, so sharp corners stay on anchors. The extra
   anchors are spread by arc length (each native segment gets pieces in proportion to its length,
   split at equal arc-length steps with de Casteljau, which is exact). A stroke with more than 16
   native segments first merges the neighbouring pair whose fitted cubic deviates least, avoiding
   sharp joints, until it fits.
3. **Canonical orientation.** Closed strokes run clockwise and start at the anchor nearest
   12 o'clock around their centre. Open strokes start at the end nearest the top left.
4. **Canonical order.** Strokes are sorted in reading order by centre: top band first, then left
   to right.

## Morph (run time)

When `icon` changes, `planMorph` in `projects/ui/src/lib/icons/morph.ts` plans one track per
stroke on screen, and `morphFrame` draws each frame over `ms(RU_DURATION.morph)`.

1. **Hints first.** If the morph starts from a resting icon and the pair has a hint (see below),
   the strokes the hint names move the way it says.
2. **Matches the rest** with the Hungarian algorithm. The cost of a pair is the mean distance its
   anchors travel; the cost of a stroke appearing or vanishing is a flat 1 plus its anchors'
   travel to its own middle.
3. **Aligns each pair.** Open strokes may reverse; closed strokes may also start at any of their
   16 anchors. The variant with the least travel wins, which prevents flips and crossing strokes.
4. **Times each track** in its own part of the timeline and eases it with the style's curve.

A morph that is interrupted starts again from the frame on screen (hints don't apply then). At
Instant (speed 0, and the default under `prefers-reduced-motion`) the icon swaps at once.

### How a stroke moves

| Move | What it does |
| --- | --- |
| `move` | Every point travels in a straight line to its partner. The default for matched strokes. |
| `turn` | The stroke rotates and scales about its centre while the centre travels, so a bar keeps its length as it turns. What a rigid move misses is blended in, so the last frame is exact. |
| `trim` | One stroke lies on the other. The longer one keeps its shape and its drawn part (an SVG dash on `pathLength="1"`) opens or closes to the shorter one. A closed stroke restarts at the anchor that keeps the range off its seam. |
| `draw` | Appearing, it draws on from its start. Vanishing, it draws off back into its start. Uses ease-out on and ease-in-out off in every style. |
| `grow` | Appearing, it grows from its middle (the middle anchor of an open stroke, the centre of a closed one). Vanishing, it shrinks into it. |

Only strokes that stay may overshoot: appearing and vanishing strokes use ease-in-out (ease-out
for drawing on) in every style, since a stroke that shrank past nothing would turn inside out.
Growing strokes fade by size and drawn strokes fade over the last quarter of their length, so
neither lingers as a dot. A drawn stroke starts appearing at 35% of the morph and a vanishing
one is gone by 65%, so the old strokes are still leaving when the new ones arrive and the icon
is never empty. A morph can split a stroke in two (eye to eye-off), so `ru-icon` keeps 20 path
elements, twice the strokes of an icon.

### Styles

| `morph` | Curve | Strokes left over | Timing |
| --- | --- | --- | --- |
| `ease` | ease-in-out | grow and shrink | all at once |
| `spring` | the calm spring (`RuMotion.spring`) | grow and shrink | all at once |
| `stagger` | the bouncy spring (`RuMotion.bouncy`, about 10% overshoot) | draw on and off | each stroke 12% of the morph after the one before (at most 24%); 1.25 × the duration |
| `draw` | ease-in-out | draw on and off | old strokes leave, then new ones draw on |

`stagger` is the Skiper99 look: strokes pass their target and settle, the second stroke starts a
beat later, and new strokes draw on.

### Morph hints

Least travel is right for most pairs, but not for pairs whose strokes mean something.
`projects/ui/src/lib/icons/hints.ts` is a small table of those pairs. Each entry names strokes by
their index in the icon's canonical order (−1 for none) and how they move. A hint also serves the
reverse morph, and `'*'` matches any icon. Strokes the entry doesn't name are matched as usual,
or all drawn off and on with `rest: 'draw'`.

| Pair | What the hint does |
| --- | --- |
| eye ↔ eye-off, bell ↔ bell-off, mic ↔ mic-off | Outline maps to outline and pupil to pupil. Each opens (`trim`) where the slash crosses it, and the slash draws on along its own line. |
| menu ↔ x | The top and bottom bars `turn` about their centres into the X, mirrored. The middle bar shrinks into its centre. |
| plus ↔ x | Both bars `turn` 45° the same way. |
| play ↔ pause | The triangle splits into both bars, instead of one bar growing from a point. |
| volume-1 or volume-2 ↔ volume-x | The speaker stays; the waves draw off and the cross draws on. |
| copy ↔ check | The squares draw off and the check draws on, instead of folding into it. |
| loader-circle ↔ any | The spinner's arc draws off into its leading end, then the next icon draws on. |

Checked and left to the general algorithm: chevrons (they flatten and flip, which reads right),
arrow-right ↔ check, lock ↔ lock-open, sun ↔ moon, and volume ↔ volume-1 ↔ volume-2.

Stroke indices come from the generated data. If a Lucide update changes an icon's strokes, check
its hints on a frame sheet.

### Frame sheets

A frame sheet renders `morphFrame` directly, the way `ru-icon` draws it: a page that bundles
`morph.ts` and `hints.ts` with esbuild draws each pair in both directions at ten points of the
timeline, and Playwright saves it at DPR 2. The night-run sheets are
`~/Pictures/agent-screenshots/ruby-ui/2026-11-19-night-run-icons-hints-{ease,stagger,draw}.png`.

## State icons

`ru-icon-state` shows what an action is doing, for buttons and toasts. It wraps `ru-icon`, so
every change morphs (in the `stagger` style by default).

| `state` | Icon | Reaction |
| --- | --- | --- |
| `idle` | `icon` | none |
| `busy` | loader-circle, spinning one turn per `ms(800)` | When it ends, the spinner keeps turning to the next full turn at least half a turn away, starting at the speed it spun at, so it lands upright without a jerk. |
| `done` | check | pops as it lands |
| `error` | x | shakes (−15°, +5°, −2°, rest) |

`play()` runs a one-off reaction: `ring` (a damped swing about the top), `fly` (out to the top
right, back in from the bottom left), `spin` (one turn), `pop` (squash and overshoot) or `shake`.
By default it follows the icon: bell rings, send flies, refresh-cw and rotate-cw spin, and
anything else pops. Reactions animate the host and the spinner animates the inner icon, so they
combine. All of it scales with the motion speed and does nothing at Instant.

## API

```ts
import { RuIcon, ruCheck, ruCopy } from '@ruby/ui';
```

```html
<ru-icon [icon]="ruCheck" />
<ru-icon [icon]="open() ? ruX : ruMenu" morph="stagger" />
<ru-icon [icon]="ruBell" badge />

<ru-icon-state [icon]="ruCopy" [state]="copied() ? 'done' : 'idle'" />
<button aria-label="Notify" (click)="bell.play()"><ru-icon-state #bell [icon]="ruBell" /></button>
```

`ru-icon`:

| Input | Type | Default | What it does |
| --- | --- | --- | --- |
| `icon` | `RuIconData` | required | The icon. Changing it morphs. |
| `morph` | `RuIconMorph`: `'ease' \| 'spring' \| 'stagger' \| 'draw'` | `'ease'` | The morph style (see Styles). |
| `badge` | boolean | `false` | Draws the icon inside a raised (+1) circle, 2em across. |

| CSS | Default | What it does |
| --- | --- | --- |
| `font-size` | inherited | Icon size (1em). |
| `color` | inherited | Stroke color. |
| `--icon-stroke` | 1.5 | Stroke width in the 24-unit box (1.5 draws 1px at 16px). |

`ru-icon-state`:

| Input or method | Type | Default | What it does |
| --- | --- | --- | --- |
| `icon` | `RuIconData` | required | The idle icon. |
| `state` | `RuIconStatus`: `'idle' \| 'busy' \| 'done' \| 'error'` | `'idle'` | What the action is doing. |
| `morph` | `RuIconMorph` | `'stagger'` | How it morphs between states. |
| `reaction` | `RuIconReaction`: `'spin' \| 'ring' \| 'pop' \| 'fly' \| 'shake'` | by icon | What `play()` runs. |
| `play(reaction?)` | method | | Runs the reaction once. |

Both are decorative (`aria-hidden`). The control around them carries the accessible name, and
should name the state too (for example "Copied").

Exports: `RuIcon` and `RuIconState` (the components), the types `RuIconMorph`, `RuIconStatus` and
`RuIconReaction`, one `ru<Name>` constant per icon (`ruChevronDown` for
`chevron-down`), `RU_ICONS` (every icon, for pickers and docs; it pulls in the whole set),
`RuIconData`, and the format constants `RU_ICON_STROKES`, `RU_ICON_SEGMENTS`, `RU_ICON_POINTS`.

## Adding icons

1. Add Lucide names to `tools/icons/icons.txt`. The build fails if an icon has more than 10 strokes.
2. Fetch Lucide and build:

   ```bash
   mkdir -p /tmp/lucide && npm pack lucide-static --pack-destination /tmp/lucide
   tar xzf /tmp/lucide/lucide-static-*.tgz -C /tmp/lucide
   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tools/icons/build.mjs /tmp/lucide/package
   ```

3. Check the icon and a few morphs on the Icons page of the showcase.

The set was built from lucide-static 1.76.0. Lucide's license (ISC, and MIT for the icons derived
from Feather) is kept in `projects/ui/src/lib/icons/LICENSE`.
