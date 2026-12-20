# Mobile review

> Record from the night run, before the picks were applied. Some files, pages and components named
> here were cut or changed since; check `components-v1.md` and `api.md` for the current state.

A pass over every showcase page at phone size, on 2026-11-20 (branch `night-run`). Desktop stays
the primary target; this review covers what breaks or feels wrong on a phone.

## How it was checked

- Viewport 390 × 844, `isMobile: true`, `hasTouch: true`, DPR 2, light and dark. Every page in
  `projects/showcase/src/app/pages/registry.ts` (180 entries).
- Per page: document width, elements past the right edge, sideways scrollers, `sc-version` stages
  whose demo spills out, clipped text, fixed and sticky elements, and every interactive element
  under 44 px tall.
- Taps on every popup trigger (`aria-haspopup`, `aria-expanded`), with the opened surface measured
  against the viewport. Real CDP touch events for long-press, slider drag, compare drag, split-pane
  drag, sortable grip drag, dock and pointer effects.
- Scripts and raw output: `.scratch/mobile/` (`sweep.js`, `recheck.js`, `taps.js`, `touch.js`,
  `final.js`, `crops.js`). Full-page shots: `.scratch/mobile/shots/`, contact sheets:
  `.scratch/mobile/sheets/`.

## What already works

No page scrolls sideways in either theme, and no page throws. No `sc-versions` stage squashes its
demo: the grid drops to one column and every demo fits in 326 px. Wide content scrolls inside its
own box (code blocks, diff, table A, carousel track, tag input, listbox). These patterns are right
and are the model for the fixes below:

- Dialogs inset 16 px; `Sheet on mobile` dialog, date picker and date range picker turn into
  bottom sheets; the command menu becomes a full-height sheet.
- Table B turns rows into stacked cards.
- `ai/message.ts:80` shows message actions under `@media (hover: none)`. Copy this for other
  hover-revealed controls.
- Pointer effects are off on touch: tilt, spotlight and magnetic (`effects/pointer.ts:43,71,119`),
  hover zones (`foundations/interactions/hover-zone.ts:28`), dock magnify (`showpiece/dock/dock.ts:161`,
  verified: icons stay 41 px while a finger drags across), cursor and trail
  (`showpiece/cursor/cursor.ts:126`, `cursor-trail.ts:107`), motion grid, deck fan, marquee hold.
- Touch drags work: slider (60 → 90), compare slider (50 → 25), split pane (38 → 31), sortable
  list by its grip, switch toggles on tap. Charts take `pointerdown` and set `touch-action: pan-y`.
- Tooltips show on tap and close on a tap elsewhere. The hover roster's `stack` tip shows on tap
  (the button takes focus).

## High

### H1 · Popover and context menu: no `shift`, side placements run off-screen

- **Pages:** `ovl-popover` (B "Bump arrow", trigger `Invite`), `ovl-context-menu` (A), `pick-color` (A).
- **Where:** `projects/ui/src/lib/overlays/popover.ts:34` sets only
  `providePopoverConfig({ offset: 8 })`. `projects/ui/src/lib/overlays/menu.ts:81` sets only
  `provideContextMenuConfig({ offset: 2 })`. ng-primitives defaults `shift` to `undefined` (off),
  and `flip` only tries the opposite side.
- **Effect:** `Invite` asks for `right`, flips to `left`, and lands at x = −46 to 164: a quarter of
  the panel, title included, is off-screen. The context menu opens at the finger and runs past the
  right edge (its shortcut column is cut). The color popover sits flush at x = 390 with no margin.
- **Fix:** give both configs a shift with padding and a vertical fallback, so side placements drop
  below or above the trigger when the side has no room:

  ```ts
  providePopoverConfig({ offset: 8, shift: { padding: 8 }, flip: { padding: 8, fallbackPlacements: ['bottom', 'top'] } })
  provideContextMenuConfig({ offset: 2, shift: { padding: 8 }, flip: { padding: 8 } })
  ```

  Check `provideMenuConfig` (`menu.ts:49`), `providePreviewCardConfig` (`hover-card.ts:25`),
  `provideTooltipConfig` (`tooltip.ts:49`) and `provideSelectConfig` (`select.ts:72`) and give them
  the same `shift`. Menus measured fine today only because their triggers sat mid-screen.
- **Screens:** `~/Pictures/agent-screenshots/ruby-ui/2026-11-20-night-run-mobile-ovl-popover.png`
  (and `-dark`), `…-mobile-ovl-context-menu-press.png`, `…-mobile-pick-color.png` (and `-dark`).

### H2 · Context menu closes when the finger lifts

- **Page:** `ovl-context-menu`, both versions.
- **Where:** `projects/ui/src/lib/overlays/menu.ts:79-92` (`RubyContextMenuTrigger`) wraps
  `NgpContextMenuTrigger`. Its long-press timer (700 ms) opens the menu while the finger is down;
  the `pointerup` and `click` from lifting then land outside the menu and dismiss it.
- **Effect:** with synthetic touch the menu is open at 1000 ms (`…-ovl-context-menu-press.png`)
  and gone 700 ms after lift (`…-ovl-context-menu-lift.png`). Long-press is the only way to open a
  context menu on a phone, so this blocks the feature. Chrome on Android also fires `contextmenu`
  during a long-press, which ng-primitives swallows; confirm on a real phone before and after
  the fix.
- **Fix:** in `RubyContextMenuTrigger`, after a touch-opened menu (`openOrigin === 'touch'`, or a
  `pointerdown` with `pointerType === 'touch'` that lasted ≥ 700 ms), swallow the next `click` on
  the document in the capture phase and ignore outside-dismiss for that one gesture. Pair it with
  H1 so the menu opens fully on screen next to the finger.

### H3 · Controls stay 27–38 px tall on touch

- **Pages:** all. The probe counted 600+ interactive elements under 44 px. Most common: `rubyButton`
  32 × 32 (md icon) and 27 × 27 (sm), text buttons 32 px, checkbox and switch rows 24 px, toggle
  group items 26 px, tabs 32 px, breadcrumb links 27 px, segmented items, option and menu rows
  (`--h-row`, about 30 px).
- **Where:** `projects/ui/styles/_tokens.scss:102-104` (`--h-sm` 28, `--h-md` 34, `--h-lg` 40,
  each × `--density` 0.95) and `:112` (`--h-row` 32 × density). Buttons read them at
  `projects/ui/src/lib/actions/button.scss:10,35,36`; options at
  `pickers/option-list.scss:12`; menus at `overlays/menu.scss:23`; toggle items at
  `choice/toggles.scss:7`.
- **Fix:** one rule, not per component. Keep the look, grow the target on coarse pointers:
  1. In `_tokens.scss`, add `@media (pointer: coarse) { :root { --h-row: 44px; } }` so menu,
     option, command and list rows reach 44 px (Linear and Raycast do this on mobile; rows have
     room).
  2. In `_interactions.scss`, give `[rubyInteractive]` / `.ruby-interactive` a coarse-pointer hit area:
     `@media (pointer: coarse) { @include hit-area(44px, after); }` on positioned controls, so
     27–38 px pills keep their size and get a 44 px target. Elements that already use `::after`
     need `before` instead.
  3. Checkbox, radio and switch rows: make the whole `<label>` row at least 44 px on coarse
     pointers (padding, not a bigger box).
  4. Leave dense desktop surfaces (table row checkboxes, code-block copy, toolbar in a desktop
     editor) to their own `pointer: coarse` padding where they appear in phone layouts.
- **Overlap:** `docs/research/night-2026-11-20/a11y-audit.md` Mo1, Mo5, Mi8 and Mi10 list the 24 px (WCAG 2.5.8) floor for
  the smallest of these. This finding is the 44 px touch goal on top.
- **Screens:** `…-mobile-act-button-sizes.png`, `…-mobile-choice-toggle-group.png`.

## Medium

### M1 · Keyboard hints show on touch

- **Pages:** `pat-command-menu` (sheet shows `Esc`, `Ctrl Shift O`, `Ctrl ,` and an
  `Actions Ctrl K` footer), `field-search` (`Ctrl K` inside the field), `ex-dashboard` (top bar
  search shows `Ctrl K`), `ovl-context-menu` and `ovl-menu` (shortcut column), the showcase shell
  filter (`/`).
- **Where:** `projects/ui/src/lib/fields/kbd.scss:2` (`.ruby-kbd` always shows),
  `projects/ui/src/lib/fields/field.scss:191-192`, `patterns/command-menu/command-menu.html:51,86,124`,
  `overlays/menu.ts:203` (menu rows end in `ruby-kbd`).
- **Effect:** noise that takes width; in the context menu it pushes the menu past the edge.
- **Fix:** in `kbd.scss`, hide hints on touch-only devices:
  `@media (hover: none) and (pointer: coarse) { .ruby-kbd:not([data-always]) { display: none; } }`,
  with `data-always` for the `field-kbd` demo page. In the command menu sheet, replace the `Esc`
  chip with a `Cancel` text button (`command-menu.html:51`) and keep the footer `Actions` button
  but drop its chip.
- **Screens:** `…-mobile-pat-command-menu.png` (and `-dark`), `…-mobile-field-search.png`,
  `…-mobile-ex-dashboard.png`.

### M2 · Hover card has no touch path

- **Page:** `ovl-hover-card`. Tapping the `MH` avatar (version B) or the `@mira` link opens
  nothing; the avatar button's only job is the card.
- **Where:** `projects/ui/src/lib/overlays/hover-card.ts:24-33` (`NgpPreviewCardTrigger`, hover and
  focus only). Showcase: `pages/ovl-hover-card/ovl-hover-card-page.ts:17` also asks for
  `placement="right"`, which has no room at 390 px.
- **Fix:** on `hover: none`, open the card on tap for triggers that are not links (the avatar),
  and close it on a tap outside. Keep links navigating on tap; a preview is extra there. With H1's
  `shift` and fallback the side placement then drops below.
- **Screen:** `…-mobile-ovl-hover-card.png`.

### M3 · Color picker should be a sheet on phones

- **Page:** `pick-color` A. The 260 px popover covers the next demo and touches the right edge.
- **Where:** `projects/ui/src/lib/pickers/color-picker.ts:119` uses `rubyPopoverTrigger` always.
- **Fix:** follow `pickers/date-picker.ts:34` (sheet under 640 px): open the same panel in
  `ruby-drawer` on `RubyBreakpoints.isMobile()`. A sheet gives the area and hue tracks full width,
  which also makes the 14 px hue thumb easier to drag.
- **Screen:** `…-mobile-pick-color.png`.

### M4 · Calendar day cells are 32 px

- **Pages:** `pick-calendar`, date picker and range picker sheets.
- **Where:** `projects/ui/src/lib/pickers/calendar.scss:21` (`--day: calc(34px * var(--density))`)
  and `:24` (width = 7 days).
- **Fix:** on coarse pointers set `--day: 44px` (7 × 44 + 12 = 320 px fits a 358 px sheet). In the
  sheet, let the calendar take the sheet width.
- **Screen:** `…-mobile-pick-calendar.png`.

### M5 · Table of contents keeps its side rail at 390 px

- **Page:** `nav-toc`. The rail gets 110 px, so `Inverted corners` truncates and the body column
  wraps every four words.
- **Where:** `projects/showcase/src/app/pages/nav-toc/nav-toc-page.ts:32,39` (the demo grid) and
  `projects/ui/src/lib/navigation/toc/toc.scss:8`.
- **Fix:** below 640 px, show the TOC as a horizontal scrolling chip row above the content (the
  `Horizontal` scroll-area pattern), or as an `On this page` disclosure. Keep the sliding thumb.
- **Screen:** `…-mobile-nav-toc.png`.

### M6 · Small single targets worth fixing now

Each is under 24 px and also listed in `docs/research/night-2026-11-20/a11y-audit.md`; they matter more on touch:

| Component | Size | Where | Fix |
| --- | --- | --- | --- |
| Chip remove `×` | 19 × 19 | `display/chip.ts:86-91` | Already has a 24 px `::before`; raise it to 44 px on coarse pointers. |
| Number field steppers | 30 × 22 | `fields/number-field.scss:84,120` (`.ruby-nf-btn`) | 44 px hit area on coarse pointers. |
| Carousel dots | 16 × 16 | `media/carousel.scss:82` (`.ruby-carousel-dot`) | Hit area; swipe already works, so dots are secondary. |
| Collapsible card header | 290 × 18 | `pages/disp-collapsible/disp-collapsible-page.ts:26,57` | Pad the header button to fill the card head. |
| Reasoning trigger | 28 px tall | `ai/reasoning.ts` (`.ruby-reasoning-trigger`) | Covered by H3's hit area. |
| Color hue / area thumbs | 14 px | `pickers/color-picker.scss:35,43` | Hit area; M3 widens the tracks. |

## Low

### L1 · Hover-only reveals with a usable fallback

These hide something until hover, but the touch path still works. Show them under
`@media (hover: none)` like `ai/message.ts:80`:

- Table sort arrow: `projects/ui/src/lib/data/table.scss:92-99` (icon `opacity: 0` until hover or
  focus; only the active column shows one). Touch users can't tell other columns sort.
- Suggestion `→`: `projects/ui/src/lib/ai/suggestions.ts:79-80` (decorative, the chip itself is
  the target).
- Chip `×` sits at `opacity: 0.6` and brightens on hover (`display/chip.ts:97,106`). Fine, but make
  it 1 on `hover: none` so the action reads clearly.

### L2 · Copy that talks about the pointer

Ledes say "Hover…" on pages where tap now does the job: `chart-donut` ("Hover a slice"),
`chart-line` ("Hover or arrow"), `choice-rating` ("Hover to preview"), `ovl-hover-card`,
`sig-roster` ("Avatars that answer the pointer"). Use neutral verbs ("Point at", "Tap or hover")
or leave as is if the showcase stays desktop-first.

### L3 · Showcase-only layout nits

- `motion`: the durations table wraps `50 ms` onto two lines in every cell
  (`pages/motion/motion-page.ts:23,32`). Drop the `ms` unit into the column header or set
  `white-space: nowrap` and let the table scroll.
- `ext-split-pane` C: file names cut to `butt`, `chip.` with no ellipsis at the snap stop. Add
  `text-overflow: ellipsis` to the demo list items.
- `fx-in-view`, `nav-menu` B, `nav-sidebar`, `show-morph-popover`, `ai-suggestions` A: stages
  reserve 300–500 px of empty height for content that appears on scroll or open. Fine for the
  showcase; consider a smaller `min-height` under 640 px.
- `blk-landing`: the page's own `ruby-top-bar` is sticky inside the showcase shell's sticky header
  (`top: 64`). It hides on scroll, so nothing is covered, but on a short screen two bars stack
  briefly at the top. Showcase only.

## Grouped by component (for the fixer)

| Component / file | Findings |
| --- | --- |
| `overlays/popover.ts`, `overlays/menu.ts`, `overlays/hover-card.ts`, `overlays/tooltip.ts`, `pickers/select.ts` | H1 (shift + fallback), H2 (context menu lift), M2 (hover card tap) |
| `styles/_tokens.scss`, `styles/_interactions.scss` | H3 (coarse-pointer `--h-row`, 44 px hit area) |
| `actions/button.scss`, `choice/toggles.scss`, `choice/*` rows, `navigation/tabs`, `navigation/breadcrumbs` | H3 (pick up the shared rule) |
| `fields/kbd.scss`, `fields/field.scss`, `patterns/command-menu/command-menu.html` | M1 |
| `pickers/color-picker.ts` | M3, M6 thumbs |
| `pickers/calendar.scss` | M4 |
| `navigation/toc` and `pages/nav-toc` | M5 |
| `display/chip.ts`, `fields/number-field.scss`, `media/carousel.ts` | M6, L1 |
| `data/table.scss`, `ai/suggestions.ts` | L1 |
| Showcase pages (`motion`, `ext-split-pane`, ledes) | L2, L3 |

## Not checked

- A real phone. Every result comes from Chromium device emulation; H2 especially needs a device.
- iOS Safari specifics (no `:focus` on tap, 300 ms behaviours, safe-area insets).
- Landscape and widths between 390 and 760.
