# Icons

ruby-ui has its own icon set: Lucide (ISC) and the free Hugeicons set (MIT), redrawn so that every
drawing has the same structure. Because every drawing has the same number of points, any icon can
morph into any other, point by point, across sets too. The morph is the point of the set; there is
no blur or scale on top of it.

## Two sets, paired

Each icon (`rubyHouse`) is a concept with up to one drawing per set: `lucide` and `hugeicons`. Every
drawing records where it is from: `source` (`'lucide'` or `'hugeicons'`) and `ref`, its name in
that set (`house-05`). Lucide is the default set; Hugeicons fills in the concepts Lucide lacks.

| | Count (lucide-static 1.85.0, @hugeicons/core-free-icons 4.4.0) |
| --- | --- |
| Icons | 4,901 |
| In both sets | 1,582 |
| Lucide only | 537 |
| Hugeicons only | 2,782 |

`ruby-icon` draws the active set's drawing (`RubyIconSet`, or its own `set` input) and falls back to
the other set when the icon has none there. Changing the set morphs every icon on screen into its
other drawing.

**Pairing** (`tools/icons/build.mjs`):

1. **Lucide icons** are the canonical names in `tags.json`. Other Lucide files with the same SVG
   are aliases (`more-horizontal` for `ellipsis`) and are exported as the same object.
2. **Hugeicons variants collapse to one.** Hugeicons numbers style variants (`home-01` …
   `home-13`); the base name is the concept.
3. **A Lucide icon pairs with a Hugeicons concept** from `tools/icons/pairs.txt` first, then by
   the same name or one of its aliases (compared without dashes, so `grid-2x-2-check` is
   `grid-2x2-check`), then by the name without Lucide's number (`trash-2` to `trash`). Hugeicons
   uses many Lucide names, so most pairs match by name.
4. **The closest variant wins.** Of a paired concept's variants, the one whose anchors lie
   closest to the Lucide drawing is used, so the two sets look alike and switching morphs little.
   A Hugeicons-only concept uses variant 01, else the unnumbered one, else the lowest number.
5. **One drawing per set.** A Hugeicons concept named like a Lucide icon or alias belongs to that
   icon and never becomes a second concept.

Names that differ between the sets (`columns-2` and `layout-two-column`) go in `pairs.txt`, as
`lucide-name hugeicons-name`. The Hugeicons name may be a base (closest variant) or an exact
variant; `-` means no partner.

**Skipped:** drawings with more than 10 strokes (50 Lucide icons, such as `virus` and `cog`;
Hugeicons has some of them) and Hugeicons drawings with filled shapes. Hugeicons fills its dots
with a short line inside a small ring; the line is dropped, since the ring alone reads as the dot
at our stroke width.

Brand logos are not part of the set: they are filled, and a logo never morphs. Draw them from
Simple Icons as the [icon guide](components/icon.md#brand-logos) shows.

## Format

| Rule | Value |
| --- | --- |
| Box | 24 × 24, like Lucide |
| Strokes per icon | `RUBY_ICON_STROKES` = 10 |
| Cubic segments per stroke | `RUBY_ICON_SEGMENTS` = 16, so 49 points per stroke |
| Stroke | `currentColor`, round caps and joins, width `--icon-stroke` (default 1.5) |
| Size | 1em square, so `font-size` sizes it |

Why 10 × 16: it was chosen on the first 199 curated Lucide icons (the most was 9 strokes, and 16
segments kept every icon within 0.25 units). On the full sets, 10 strokes fit 98% of Lucide and
94% of Hugeicons. 16 segments keep 99% of Lucide and 94% of Hugeicons within 0.25 units; the worst
(piggy-bank, new-releases) move up to 0.9 units where many rounded corners merge.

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

A drawing's `data` holds only the used strokes, each as 49 points × 2 coordinates. A coordinate
is stored in 12 bits as two URL-safe base64 characters: `round((v + 4) × 100)`, so values from −4
to 36.95 at 0.01 precision. One stroke is 196 characters; drawings range from 196 (a single line)
to 1960 characters.

Each icon is its own file (`projects/ui/src/lib/icons/set/<name>.ts`) and its own export, so apps
only bundle the icons they import, with both drawings. `RUBY_ICONS` (`all.ts`) lists them all and
pulls in the whole set, about 6 MB. Bundlers put a file in the main chunk when the main entry
can reach it, and every icon file is reachable through the library's barrel. So `RUBY_ICONS` used on
a lazy page still lands in the main bundle. The showcase's Icons page fetches
`projects/showcase/public/icons.json` (written by the build) for that reason.

The showcase's **Icons** page (`/icons`) shows the morph and state demos, then every icon with its
Lucide (L) and Hugeicons (H) drawings side by side, searchable by name and filterable to icons in
both sets. Picking one shows its export and both source names; the URL keeps it
(`/icons?icon=bell`). The panel's set switch is the page's only one, so the preview and the demos
morph together. Its stroke slider sets `--icon-stroke` and its morph style applies to every icon
on the page. The usage
snippet, a `ruby-code-block`, names the morph style, set and stroke when they differ from
`ruby-icon`'s defaults. `/icon-library` redirects there.

## Normalization (build time)

`tools/icons/build.mjs` reads Lucide's SVGs and Hugeicons' icon arrays and writes
`projects/ui/src/lib/icons/set/`, `icons.ts` (the exports), `all.ts` (`RUBY_ICONS`) and the
showcase's `icons.json`.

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
stroke on screen, and `morphFrame` draws each frame over `ms(RUBY_DURATION.morph)`.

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

All strokes stop at their targets. Appearing and vanishing strokes use ease-in-out (ease-out
for drawing on) in every style, since a stroke that shrank past nothing would turn inside out.
Growing strokes fade by size and drawn strokes fade over the last quarter of their length, so
neither lingers as a dot. A drawn stroke starts appearing at 35% of the morph and a vanishing
one is gone by 65%, so the old strokes are still leaving when the new ones arrive and the icon
is never empty. A morph can split a stroke in two (eye to eye-off), so `ruby-icon` keeps 20 path
elements, twice the strokes of an icon.

### Styles

| `morph` | Curve | Strokes left over | Timing |
| --- | --- | --- | --- |
| `ease` | ease-in-out | grow and shrink | all at once |
| `spring` | ease-out | grow and shrink | all at once |
| `stagger` | ease-out | draw on and off | each stroke 12% of the morph after the one before (at most 24%); 1.25 × the duration |

`stagger` is the Skiper99 look: strokes pass their target and settle, the second stroke starts a
beat later, and new strokes draw on.

### Morph hints

Least travel is right for most pairs, but not for pairs whose strokes mean something. Hints name
strokes of the Lucide drawings, so they apply only when both drawings are Lucide's; Hugeicons
morphs use least travel.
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
its hints on a frame sheet. (Lucide 1.76 to 1.85 changed only link, unlink and smartphone among
the first 199 icons; none has a hint.)

### Frame sheets

A frame sheet renders `morphFrame` directly, the way `ruby-icon` draws it: a page that bundles
`morph.ts` and `hints.ts` with esbuild draws each pair in both directions at ten points of the
timeline, and Playwright saves it at DPR 2. The night-run sheets are
`~/Pictures/agent-screenshots/ruby-ui/2026-11-19-night-run-icons-hints-{ease,stagger,draw}.png`
(the `draw` sheet shows a style that was cut on 2026-11-20).

## State icons

`ruby-icon-state` shows what an action is doing, for buttons and toasts. It wraps `ruby-icon`, so
every change morphs (in the `stagger` style by default).

| `state` | Icon | Reaction |
| --- | --- | --- |
| `idle` | `icon` | none |
| `busy` | loader-circle, spinning one turn per `ms(800)` | When it ends, the spinner keeps turning to the next full turn at least half a turn away, starting at the speed it spun at, so it lands upright without a jerk. |
| `done` | check | pops as it lands |
| `error` | x | tilts once and eases upright |

`play()` runs a one-off reaction: `ring` (a single tilt about the top), `fly` (out to the top
right, back in from the bottom left), `spin` (one turn), `pop` (grow to full size) or `shake`.
By default it follows the icon: bell rings, send flies, refresh-cw and rotate-cw spin, and
anything else pops. Reactions animate the host and the spinner animates the inner icon, so they
combine. All of it scales with the motion speed and does nothing at Instant.

## API

```ts
import { inject, signal } from '@angular/core';
import { provideRuby } from '@reazndev/ruby-ui';
import {
  RubyIcon, RubyIconSet, RubyIconState, provideRubyIconSet,
  rubyBell, rubyCheck, rubyCopy, rubyHouse, rubyMenu, rubyX,
} from '@reazndev/ruby-ui/icons';
// imports: [RubyIcon, RubyIconState]

// app.config.ts: start on Hugeicons (Lucide by default)
const providers = [provideRuby({ iconSet: 'hugeicons' })];
// or on its own; it wins over provideRuby({ iconSet }). Root only: a subtree provider has no effect
const iconProviders = [provideRubyIconSet('hugeicons')];

// In the component
readonly rubyCheck = rubyCheck;
readonly rubyX = rubyX;
readonly rubyMenu = rubyMenu;
readonly rubyBell = rubyBell;
readonly rubyHouse = rubyHouse;
readonly rubyCopy = rubyCopy;
readonly open = signal(false);
readonly copied = signal(false);
readonly icons = inject(RubyIconSet);

switchToLucide() {
  this.icons.set.set('lucide');
}
```

```html
<ruby-icon [icon]="rubyCheck" />
<ruby-icon [icon]="open() ? rubyX : rubyMenu" morph="stagger" />
<ruby-icon [icon]="rubyBell" badge />
<ruby-icon [icon]="rubyHouse" set="hugeicons" />

<ruby-icon-state [icon]="rubyCopy" [state]="copied() ? 'done' : 'idle'" />
<button aria-label="Notify" (click)="bell.play()"><ruby-icon-state #bell [icon]="rubyBell" /></button>
```

`ruby-icon`:

| Input | Type | Default | What it does |
| --- | --- | --- | --- |
| `icon` | `RubyIconData` | required | The icon. Changing it morphs. |
| `morph` | `RubyIconMorph`: `'ease' \| 'spring' \| 'stagger'` | `'ease'` | The morph style (see Styles). |
| `badge` | boolean | `false` | Draws the icon inside a raised (+1) circle, 2em across. |
| `set` | `RubyIconSource`: `'lucide' \| 'hugeicons'` | `RubyIconSet` | The set to draw from; falls back to the other set. |

The host carries `data-source="lucide"` or `"hugeicons"`: the set of the drawing on screen.

| CSS | Default | What it does |
| --- | --- | --- |
| `font-size` | inherited | Icon size (1em). |
| `color` | inherited | Stroke color. |
| `--icon-stroke` | 1.5 | Stroke width in the 24-unit box (1.5 draws 1px at 16px). |

`ruby-icon-state`:

| Input or method | Type | Default | What it does |
| --- | --- | --- | --- |
| `icon` | `RubyIconData` | required | The idle icon. |
| `state` | `RubyIconStatus`: `'idle' \| 'busy' \| 'done' \| 'error'` | `'idle'` | What the action is doing. |
| `morph` | `RubyIconMorph` | `'stagger'` | How it morphs between states. |
| `reaction` | `RubyIconReaction`: `'spin' \| 'ring' \| 'pop' \| 'fly' \| 'shake'` | by icon | What `play()` runs. |
| `play(reaction?)` | method | | Runs the reaction once. |

Both are decorative (`aria-hidden`). The control around them carries the accessible name, and
should name the state too (for example "Copied").

Exports: `RubyIcon` and `RubyIconState` (the components), the types `RubyIconMorph`, `RubyIconStatus` and
`RubyIconReaction`, one `ruby<Name>` constant per icon (`rubyChevronDown` for `chevron-down`, plus
Lucide's aliases), `RUBY_ICONS` (every icon, for pickers and docs; it pulls in the whole set, see
Packing), `RubyIconData`, `RubyIconDrawing` and `RubyIconSource`, the set (`RubyIconSet`,
`provideRubyIconSet`, `RUBY_ICON_SET`, and `iconDrawing(icon, set)` for the drawing an icon shows),
and the format constants `RUBY_ICON_STROKES`, `RUBY_ICON_SEGMENTS`, `RUBY_ICON_POINTS`.

## Updating the set

1. Fetch both packages and build:

   ```bash
   mkdir -p /tmp/icons && cd /tmp/icons
   npm pack lucide-static @hugeicons/core-free-icons
   mkdir lucide hugeicons
   tar xzf lucide-static-*.tgz -C lucide && tar xzf hugeicons-core-free-icons-*.tgz -C hugeicons
   cd -
   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tools/icons/build.mjs /tmp/icons/lucide/package /tmp/icons/hugeicons/package
   ```

   The build prints the counts and every skipped icon with its reason.
2. Fix pairs whose names differ in `tools/icons/pairs.txt` and build again.
3. Check the hinted pairs on a frame sheet, and a few morphs in both sets on the Icons page of the
   showcase (the set switch at the top morphs every icon).

The set was built from lucide-static 1.85.0 and @hugeicons/core-free-icons 4.4.0. Both licenses
(Lucide's ISC, with MIT for the icons derived from Feather, and Hugeicons' MIT) are kept in
`projects/ui/src/lib/icons/LICENSE`.

Import named icons such as `rubyCheck` from `@reazndev/ruby-ui/icons`.
Production builds tree-shake unused icons. The size of the installed icon
module includes every glyph and differs from the code sent to a browser.

You can also import from the first letter of the icon name. For example,
`import { rubyCheck } from '@reazndev/ruby-ui/icons/c'` uses the same drawing
as the category import. These groups keep development tools from having to
parse the whole set when you only need a few letters.
