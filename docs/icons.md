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

When `icon` changes, `planMorph` in `projects/ui/src/lib/icons/morph.ts`:

1. **Matches strokes** with the Hungarian algorithm over a 10 × 10 cost table. The cost of a pair
   is the mean distance its anchors travel; the cost of a stroke appearing or vanishing is a flat 2
   plus the distance from its middle to the nearest anchor of the other icon. So a menu's middle
   bar, which sits on the X's crossing, vanishes and the outer bars become the diagonals.
2. **Aligns each pair.** Open strokes may reverse; closed strokes may also start at any of their
   16 anchors. The variant with the least travel wins, which prevents flips and crossing strokes.
3. **Interpolates** every point on the eased progress (`ease-io`, or the spring, which overshoots
   a little) over `ms(RU_DURATION.morph)`. Opacity follows the linear progress.

A morph that is interrupted starts again from the frame on screen. At Instant (speed 0, and the
default under `prefers-reduced-motion`) the icon swaps at once.

## API

```ts
import { RuIcon, ruCheck, ruCopy } from '@ruby/ui';
```

```html
<ru-icon [icon]="ruCheck" />
<ru-icon [icon]="copied() ? ruCheck : ruCopy" morph="spring" />
<ru-icon [icon]="ruBell" badge />
```

| Input | Type | Default | What it does |
| --- | --- | --- | --- |
| `icon` | `RuIconData` | required | The icon. Changing it morphs. |
| `morph` | `'ease' \| 'spring'` | `'ease'` | The morph curve. |
| `badge` | boolean | `false` | Draws the icon inside a raised (+1) circle, 2em across. |

| CSS | Default | What it does |
| --- | --- | --- |
| `font-size` | inherited | Icon size (1em). |
| `color` | inherited | Stroke color. |
| `--icon-stroke` | 1.5 | Stroke width in the 24-unit box (1.5 draws 1px at 16px). |

The icon is decorative (`aria-hidden`); the control around it carries the accessible name.

Exports: `RuIcon` (the component), one `ru<Name>` constant per icon (`ruChevronDown` for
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
