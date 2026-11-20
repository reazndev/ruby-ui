# Sketch parity review

> Record from the night run, before the picks were applied. Some files, pages and components named
> here were cut or changed since; check `components-v1.md` and `api.md` for the current state.

Date: 2026-11-20, branch `night-run`. Each sketch component (`sketch/`, built with
`node sketch/build.js`) was compared with version A of its library port on the matching showcase
page. Both themes were captured at DPR 2. Hover, press and keyboard focus were simulated with
Playwright, and motion was recorded as frame bursts plus per-frame samples at Default (×1) and
Slow (×1.8).

**Verdict:** the port is close. Paint values for primary and secondary buttons, the segmented
thumb, the switch track, fields, the notched card and the menu surface are identical to the
sketch. The segmented thumb, the action-bar tooltip slide and the sliding number match the sketch's
timing to within 10 ms at both speeds. The regressions below are small, but a few of them are
visible at a glance: square icon buttons in the round action bar, the inner tile on the split
toggle, and the weaker tooltip.

## Screenshots

In every image the sketch is on the left and the library on the right. All files are in
`~/Pictures/agent-screenshots/ruby-ui/`.

| Component | Static states (rest, hover, press, focus) | Motion strip |
| --- | --- | --- |
| Button | `2026-11-20-night-run-parity-button-{light,dark}.png` | none |
| Split button | `2026-11-20-night-run-parity-split-button-{light,dark}.png` | none |
| Action bar | `2026-11-20-night-run-parity-action-bar-{light,dark}.png` | `…-action-bar-motion-{default,slow}.png` |
| Segmented control | `2026-11-20-night-run-parity-segmented-{light,dark}.png` | `…-segmented-motion-{default,slow}.png` |
| Switch | `2026-11-20-night-run-parity-switch-{light,dark}.png` | none |
| Tabs | `2026-11-20-night-run-parity-tabs-{light,dark}.png` | `…-tabs-motion-{default,slow}.png` |
| Field | `2026-11-20-night-run-parity-field-{light,dark}.png` | none |
| Notched card | `2026-11-20-night-run-parity-notch-card-{light,dark}.png` | `…-notch-card-motion-{default,slow}.png` (sliding number) |
| Toast | `2026-11-20-night-run-parity-toast-{light,dark}.png` (a fired toast on each side) | `…-toast-motion-{default,slow}.png` |

Motion strips are light theme only. Each strip shows 8 frames sampled evenly from a burst, with the
time since the trigger under each frame.

## Regressions, by priority

### P1: visible at a glance

1. **Action bar: icon buttons are rounded squares, not circles.** The sketch's `.ibtn` uses
   `border-radius: var(--r)` (`sketch/src/base.css:270`), and `--r` is 999px in the Linear
   preset, so the hover fill and the focus ring are circles inside the pill tray. The library's
   icon button uses `--r-btn: min(var(--r), 10px)` (`projects/ui/src/lib/actions/button.scss:100`),
   which gives a 10px G2 square. In the round tray this reads as a different family. Restore:
   in `action-bar.scss`, add `.ru-action-bar .ru-btn-only-icon { --r-btn: var(--r); }`, or render
   the items with `round`. The 10px icon button elsewhere is an open decision
   (`docs/consistency-review.md` L9), but the tray in the sketch is round.

2. **Split button: the toggle's hover and open state is a flat tile with rounded inner corners.**
   The library paints the hovered segment with a flat 12% white fill
   (`projects/ui/src/lib/actions/button-group.scss:12`) and gives the seam side a 6px radius
   (`button-group.scss:33`, `--seg-r: 6px`). The result is a lighter rounded rectangle sitting
   inside the pill. In the sketch the whole toggle half takes the primary hover paint, with a square
   seam: radius 0 (`sketch/src/base.css:229-230`), top +16% white, bottom +4%, highlight
   `rgb(255 255 255 / calc(.5 * var(--hl)))` (`sketch/src/shape.css:97-103`). Restore: use
   `--seg-r: 0` for the `line` seam (keep 12px for `pinch`), and for primary groups paint a
   gradient overlay, for example `--s-top: rgb(255 255 255 / .16); --s-bot: rgb(255 255 255 / .04);
   --s-hl: rgb(255 255 255 / calc(.5 * var(--hl)))`.

3. **Action-bar tooltip: weaker shadow, gradient fill, tighter box.**
   `projects/ui/src/lib/actions/action-bar.scss` against `sketch/src/shape.css:107-110` and
   `sketch/src/base.css:277-287`:

   | Property | Library | Sketch |
   | --- | --- | --- |
   | Drop shadow | `0 4px 8px rgb(0 0 0 / calc(.22 * var(--depth)))`, which resolves to .13 (`:9`) | `0 4px 8px rgb(0 0 0 / .3)` |
   | Fill bottom | `color-mix(gray-1000, gray-800 30%)` (`:7`) | `var(--gray-1000)`, a flat fill |
   | Gap above the tray | 8px (`:12`) | 10px |
   | Height | 26px fixed, padding `0 6px 0 10px` (`:16-17`) | 28px from padding `5px 6px 5px 10px` |
   | Radius | 9px (`:18`) | `min(calc(var(--r) + 2px), 10px)`, which is 10px |

   In dark mode the gradient makes the light tip read as a pill with a gray bottom edge. Restore all
   five values from the sketch.

### P2: noticeable side by side

4. **Tabs: hover only reaches `--fg-2`.** `projects/ui/src/lib/navigation/tabs/tabs.scss:42`
   sets the hovered tab to `--fg-2` (measured rgb 93 99 111). The sketch goes to `--fg`
   (`sketch/src/base.css:374`). With `--fg-3` at rest the hover barely shows. Restore
   `color: var(--fg)` on the joined variant. The ghost and underline variants already do this, at
   `tabs.scss:115` and `:146`.

5. **Split menu: placement, width and content.** The menu opens `bottom-end`, right-aligned under
   the toggle (`projects/ui/src/lib/actions/split-button.ts:30`). The sketch opens it under the whole
   split from its left edge (`left: 0`, `sketch/src/base.css:241`), with the origin pointed at the
   toggle. The library menu is also 208px wide, against `min-width: 224px` in the sketch, and the
   showcase items drop the shortcut hints and the separator
   (`projects/showcase/src/app/pages/act-split-button/act-split-button-page.ts:34`). Restore
   `bottom-start` if the left alignment matters, and add `ru-kbd` hints and a separator to the demo.
   The motion origin is already correct either way.

6. **Notched card: the corner button's icon is `--fg-2`.** Secondary icon buttons are tinted
   (`projects/ui/src/lib/actions/button.scss:110`). The sketch's corner button is a plain
   secondary button in `--fg` (`sketch/src/base.css:219`). Against the white card the bell or plus
   icon looks disabled. Restore `--fg` for secondary icon buttons, or at least for `[ruCardAction]`.

7. **Switch: the label is heavier and larger.** The library uses `500 14px/1.3`
   (`projects/ui/src/lib/choice/_choice.scss:65`). The sketch's `.sw-row` uses `400 13px/1.5`
   (`sketch/src/base.css:316`, with the weight inherited from the body). Next to a field label
   (500 13px) the switch label now outweighs it. Restore `400 13px` for switch and checkbox labels,
   or record the change as a decision.

### P3: minor

8. **Toast badge glyph.** The library draws the check in `--green-on`, which is `#111111`
   (`projects/ui/styles/_palette.scss:168`), on a green disc. The sketch draws a white glyph on the
   primary cap (`sketch/variants/toast.css`, `color: var(--pri-fg)`). Status colors are a good
   addition, but the near-black check on green looks heavy in both themes. Try a white `-on` for
   the green and red discs.
9. **Toast text rhythm.** `line-height: 1.35` (`projects/ui/src/lib/feedback/toast/toast-card.scss:8`)
   makes the toast 62px tall, against the sketch's 69.5px at 1.5. The text sits a little cramped
   against the 35px badge. Restore 1.5, or use `padding: 13px 16px 14px` as in the sketch.
10. **Toast enter: no grow.** The sketch enters from `translateY(110%) scale(.96)` on the spring,
    over the morph duration (`sketch/src/shared.js:223`, `sketch/src/base.css:431`). It settles in
    502 ms at Default. The library slides with no scale and settles in 354 ms (enter duration).
    Adding `scale(.96)` to the start frame would bring back the grow.
11. **Press has no scale.** The sketch presses with `translateY(1px) scale(.985)`
    (`sketch/src/shape.css:65`). The library only moves 1px down
    (`projects/ui/styles/_interactions.scss:18`). AGENTS.md motion rule 6 only asks for "1px
    down", so this is a judgment call. The scale is what makes a press feel squeezed rather than
    shifted.
12. **Showcase only: the field gaps are 16px.** The demo's `.col` class
    (`projects/showcase/src/app/pages/field-shared/field.ts:10`, `gap: 16px`) overrides the library's
    correct 6px form-field gap (`projects/ui/src/lib/fields/form-field.scss:4`). Measured gaps were
    16px from label to field and 16px from field to help text, against 6px in the sketch. Wrap
    the field in a container instead of putting `.col` on `ru-form-field`.

### Intentional differences (not regressions)

- **Field height** is 32.3px (`--h-md`) against the sketch's 34.2px. One control scale was
  decided in `docs/decisions.md:23`.
- **Action-bar icons** differ: corner-down-left and share against the sketch's reply and forward.
  The library uses its own round icon set.
- **Notched card content** differs: a "+" corner action and no button row against the sketch's
  bell and Add/Shuffle row. The geometry is the same.

## Where the library improved on the sketch

- **Switch.** The knob stretches while pressed (press-off rows). The on track gets the primary
  gradient cap, highlight and darker ring instead of a flat `--accent` fill
  (`sketch/src/shape.css:73`), which matches the lowkey-3D rule better.
- **Field.** There is a hover state (the ring darkens in light and lightens in dark; the sketch has
  none), an icon slot, and a focus ring drawn by the shape engine that follows the G2 outline.
- **Tabs.** The outgoing panel also slides out in the direction of travel, and the panel height
  animates between tabs (`projects/ui/src/lib/navigation/tabs/tabs.ts:187`). The sketch snaps the
  height and only animates the incoming content.
- **Sliding number.** Digits roll the same way as the change, so an increase always rolls up and
  wraps the digit strip (8 to 3 rolls up through 9 and 0). The library also adds a short vertical
  motion blur (`projects/ui/src/lib/effects/sliding-number.ts:235`), which the sketch lacks. The
  timing is the same: 491 ms against 492 ms at Default and 875 ms against 878 ms at Slow.
- **Toast.** The enter has a vertical motion blur peaking at 1.6 (`toast/toast.ts:56`; the sketch
  has none), there are status colors, swipe to dismiss, and promise and loading states.
- **Keyboard focus.** Focus uses CDK and ng-primitives modality, so mouse clicks never show a ring.
  The sketch relies on plain `:focus-visible`.
- **Split button.** It comes in sizes and a disabled state, and the chevron rotates while open, as
  in the sketch.

## Exact matches (measured)

| Area | Sketch | Library |
| --- | --- | --- |
| Primary button paint (top, bottom, highlight, shade, ring, drop) | `oklab(.494 .151 .074)` → `#a50f18`, hl .196, drop .18 and .17 | identical |
| Button hover sink and press | `translateY(.5px)` and `translateY(1px)` | identical (scale aside, see 11) |
| Segmented thumb settle, Default / Slow | 268 / 488 ms | 276 / 491 ms |
| Segmented thumb blur peak | 1.6 | 1.59 / 1.6 |
| Action-bar tooltip settle, Default / Slow | 316 / 529 ms | 320 / 538 ms |
| Action-bar tooltip blur peak | .85 | .85 |
| Sliding number font | 650 40px/46px, −1.2px | identical |
| Menu surface paint and padding | p2 bundle, 4px | identical |
| Notch geometry (gap, shoulder, corner button 38px) | — | identical by eye at DPR 2 |

## Method and caveats

- The scripts live in `.scratch/sketch-parity/`, which is git-ignored: `capture.js` for static
  states and metrics, `motion.js` for bursts and samples, `extra.js` for the tooltip, field,
  number and toast measurements. Run them against `npx ng serve showcase --port 4233`.
- Static shots were taken at Instant speed so that states are final. Focus was simulated with a
  keydown followed by `focus()`. A bare `focus()` call gets a "program" origin from CDK and shows no
  ring, which is correct behaviour and not a bug.
- In the tabs strip the library's Diff tab shows a focus ring because the burst triggers a
  programmatic `click()`. A real mouse click shows no ring (checked).
- Other agents were editing library SCSS during the run, and the dev build broke several times.
  The capture waited for a clean build before each shot. The library side reflects the tree at
  about 00:50 on 2026-11-20.
- Toast motion is captured in the corner where toasts appear. The library frames look dimmed in
  the strip because the showcase leaves the page canvas transparent there; the raw frames are
  fine.
