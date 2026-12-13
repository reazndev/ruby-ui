# Consistency review (night run, 2026-11-20)

> Record from the night run, before the picks were applied. Some files, pages and components named
> here were cut or changed since; check `components-v1.md` and `api.md` for the current state.

About 20 agents built the library in parallel. This review compares their groups against each other
and against the sketch. Each item names the files, the screenshot that shows the problem, and one
standard to fix it to. A fixer agent can work through the list from the top.

Method: all 153 showcase pages screenshotted in light and dark at 1280
(`.scratch/consistency/shots/`, no console errors on any page). Computed styles were measured with
Playwright (`.scratch/consistency/measure*.js`), and comparison sheets crop the same role from
different pages at DPR 2. Sheets (light and dark of each) are in
`~/Pictures/agent-screenshots/ruby-ui/`:

| Sheet | Shows |
| --- | --- |
| `2026-11-20-night-run-consistency-controls-{light,dark}.png` | md control heights, font and layer |
| `2026-11-20-night-run-consistency-floats-{light,dark}.png` | menu, select, combobox, popover, date popover, command menu, tooltip |
| `2026-11-20-night-run-consistency-focus-{light,dark}.png` | keyboard focus on 12 controls |
| `2026-11-20-night-run-consistency-marks-{light,dark}.png` | ruby marks on neutral (checks, active items) |
| `2026-11-20-night-run-consistency-disabled-{light,dark}.png` | disabled looks |
| `2026-11-20-night-run-consistency-stepper-done-dark.png` | stepper "done" check in dark mode |

Clean already: no `@Input(`/`@Output(`, every `@Component` is `OnPush`, focus rings are the shaped
ruby ring on every shaped control (focus sheet), hover rows use `--hover-fill` almost everywhere,
sliding thumbs all go through `rubyIndicator`, and floats all open through `floatMotion()`.

---

## High

### H1. Ruby on neutral uses four different tokens; dark mode loses contrast

`docs/design.md` says ruby marks, icons and text on gray use `--accent-fg` (lifted in dark mode),
and `--accent` is for fills only. Today:

- `--accent` as text or icon color (2.4:1 on dark layers):
  `fields/dropzone.scss:45`, `overlays/menu.scss:72` (menu check), `navigation/nav-menu/nav-menu.scss:136`,
  `navigation/stepper/stepper.scss:61`, `data/sparkline.scss:9`, `fields/file-item.scss:139`,
  `signature/slide-out-player/slide-out-player.scss:102`, `ai/suggestions.ts:53`,
  `patterns/state/state-view.scss:74`, `patterns/onboarding/onboarding.scss:101`,
  `patterns/auth/auth-form.scss:84`, `data/tree.scss:46`, `ai/streaming-text.ts:113`.
- `--ruby-bright`: `choice/checkbox.scss:78`, `choice/switch.scss:87`, `choice/toggles.scss:135`
  (design.md already says choice should move off it).
- `--ruby-900`: `navigation/sidebar/sidebar.scss:221`, `actions/toggle-button.scss:20`,
  `pickers/option-list.scss:77`, `pickers/calendar.scss:162,242`, `choice/rating.scss:119`,
  `data/code.scss:134`.
- `--accent-fg` (correct): `pickers/segments.scss`, `pickers/calendar.scss:275-289`, showpiece.

Screenshots: `marks-dark.png` (sunk toggle is `rgb(220 24 38)`, tree icon and stepper are deep
ruby) and `stepper-done-dark.png` (the done check almost disappears).

**Standard:** `color`/`stroke`/`fill` of a ruby mark on any neutral layer = `var(--accent-fg)`.
Keep `--accent` for ruby fills (primary caps, calendar selected day, progress fill). Leave
`code.scss` keyword color alone if it is meant as syntax color, but then name it as a syntax token.

### H2. Control heights: three md heights side by side

Measured at density 0.95 (`controls-light.png`):

| Control | md height | Source |
| --- | --- | --- |
| Button, icon button, copy, toolbar | 32.3 (34) | `actions/button.scss:9` |
| Segmented / toggle tray | 32.6 (28 + 2×3) | `choice/toggles.scss:6` |
| Tabs list | 34.5 | `navigation/tabs/tabs.scss:7` |
| Text input, search, password, select, date field, multi-select, tag input, color trigger | 34.2 (36) | `fields/field.scss:14`, `pickers/select.scss:10`, `pickers/inline-select.scss:19`, `pickers/date-picker.scss:21`, `pickers/multi-select.scss:10`, `pickers/color-picker.scss:213`, `extras/tag-input.scss:35` |
| Number field | 36.1 (38) / 39.9 (42) | `fields/number-field.scss:16,111,133` |
| Pagination | 30.4 pages, 36.1 step buttons | `navigation/pagination/pagination.scss:4,86` |
| Toggle group "sunk" | 30.4 (32) | `choice/toggles.scss:129` |
| Sidebar item | 32.3 (34), but section rows are raw `30px`/`26px` without density | `navigation/sidebar/sidebar.scss:7,54,84` |

A button next to an input in one row is off by 2px, and the number field is 6px taller than every
other field.

**Standard:** add size tokens in `styles/_tokens.scss`: `--h-sm: calc(28px * var(--density))`,
`--h-md: calc(34px * var(--density))`, `--h-lg: calc(40px * var(--density))` (the button scale,
which tabs and the segmented tray already match). Fields, select, date field, multi-select, tag
input, color trigger and number field (all variants) use `--h-md`. The floating-label field
(`field.scss:103`, 48px) stays its own size. Pagination pages and steps both use `--h-md`.
Sidebar rows use the density tokens. **Needs the user's call:** the sketch has fields at 36
(`sketch/src/base.css:336`) and buttons at 34. The other choice is `--h-md: 36` for everything.

### H3. Disabled segmented option is not dimmed

`choice/toggles.scss:47-49` sets only `cursor` on `.ruby-toggle[data-disabled]`. The item keeps opacity 1
and the same `--fg-2` as every unselected option, so "Week" on the segmented page looks enabled
(`disabled-light.png`, "segmented: opacity 1").

**Standard:** see M4; give the item `opacity: var(--disabled-opacity)`.

### H4. `:not(:first-child)` on items inside a shaped parent

`signature/split-accordion/split-accordion.scss:49`: `.ruby-split-item` sits in the shaped
`.ruby-split-stack` (`split-accordion.ts:85-94`), whose first child is the engine's `<svg>`. Verified:
opening the first item gives it `margin-top: 10px` (first child is `svg`).

**Standard:** `:not(:first-of-type)` (or `* + .ruby-split-item:is(...)` written so the svg can't
match). Also check `data/timeline.scss:26,29,55,99,125` and `data/table.scss:137-148` if their
parents ever become shaped (they are not today).

---

## Medium

### M1. Floating panel radius: 14, 16 and 18

Menu, select panel, combobox panel and listbox use 14px (`overlays/menu.scss:14`,
`pickers/pick-panel.scss:17`, `pickers/listbox.scss:7`), matching the sketch
(`base.css:243`, `min(r + 4px, 14px)`). Popover and the date popover use 16px
(`overlays/popover.scss:10`, also `pick-panel.scss:31`), hover card 18px (`overlays/hover-card.scss:9`),
toast `min(var(--r-card), 18px)` (`feedback/toast/toast-card.scss:65`). See `floats-light.png`.

**Standard:** new token `--r-float: 14px` for every +2 float that is not modal (menu, select,
combobox, listbox, popover, date popover, hover card). Modal surfaces (dialog, drawer, command
menu) keep `--r-card`. Tooltip keeps its own small radius (10px) but as a token.

### M2. List rows in floats: three specs

| Row | Height | Pad | Font | Color | Radius |
| --- | --- | --- | --- | --- | --- |
| Menu item `overlays/menu.scss:18-32` | 32 | 8 | 13px `--weight` | `--fg` | 10 |
| Option `pickers/option-list.scss:12-34` | 32 | 10 | 13.5px 400 | `--fg` | 10 |
| Command item `patterns/command-menu/command-menu.scss:167-178` | 40 | 10 | inherits | `--fg-2` | 12 |

Visible in `floats-light.png`: the select, combobox and menu rows read as three different families.

**Standard:** the sketch's menu row (`base.css:251-253`): 32 × density, padding `0 8px`, 13px
`var(--weight)`, `--fg`, radius 10. Command menu may keep its taller row (it's a modal launcher)
but should take font, color and radius from the same row tokens (`--row-r: 10px`).

### M3. Picker triggers sit on different layers

Select and color trigger are raised controls (`pickers/select.ts:86` `data-layer: 1`,
`pickers/inline-select.ts:37`, `pickers/color-picker.ts:117`). The date field, which also opens a
popover on click, is a −1 field (`pickers/date-picker.ts:106,108,246,248`). The select value is also
13.5px/500 against 14px/400 in fields (`pickers/select.scss:14`). See `controls-light.png`.

**Standard:** click-to-pick triggers are +1 `control` paint with button type (14px `var(--weight)`
at md): select, inline select, color trigger, date field. Fields you type into stay −1: input,
combobox, multi-select, tag input, time field. Needs a one-line note in `docs/decisions.md`.

### M4. Disabled look: two opacities, two cursors, some none

`0.5`: fields, choice, segmented tray, select, date picker, dropzone, otp, form field
(`fields/field.scss:38`, `choice/_choice.scss:62`, `pickers/select.scss:24` …). `0.45`: button
(`actions/button.scss:68`), menu item (`overlays/menu.scss:56`), tabs (`navigation/tabs/tabs.scss:44`),
option (`pickers/option-list.scss:41`), selectable list (`data/selectable-list.scss:37`), command
item (`command-menu.scss:294`), number field step (`fields/number-field.scss:105`). Only a color
change: accordion (`display/accordion.scss:33`), split accordion (`split-accordion.scss:90`).
Cursor is `not-allowed` in 11 places and `default` in tabs, lists, command menu.

**Standard:** token `--disabled-opacity: 0.5` (most components), applied to every disabled
control and row, plus `cursor: not-allowed`. Accordion and split accordion get the opacity too.

### M5. Selected-row tint ranges from 6% to 13%

`color-mix(in oklab, var(--accent) N%, transparent)`: 6/11% selectable list
(`data/selectable-list.scss:101,106`), 7/11% table (`data/table.scss:106,107,168`), 9% option list
(`pickers/option-list.scss:136`), 10% tree and command (`data/tree.scss:44`, `command-menu.scss:377`),
11% menu (`overlays/menu.scss:149`), 13/18/22% toggle button (`actions/toggle-button.scss:14-23`).
Dark mode mixes the dark `--accent`, so tints go muddy brown (`data-selectable-list-dark.png`).

**Standard:** role tokens in `_theme.scss`: `--selected-fill` = `--fg` at 8%, and
`--selected-fill-hot` = 11% (neutral since 2026-12-10). Every selected row and pressed toggle uses them.

### M6. Modal scrims are hard-coded and differ

`rgb(0 0 0 / 0.45)` in `overlays/dialog.scss:21,25`, `overlays/drawer.scss:28,32`,
`showpiece/morph/morph-dialog.scss:83,87`. Command menu: 0.4 and 0.2 in dark only, gray 6% in light
(`patterns/command-menu/command-menu.scss:31,37-41`).

**Standard:** token `--scrim` (0.45 black dark, same or lighter in light: pick one value per theme
in `_theme.scss`) and `--scrim-soft` for the spotlight variant.

### M7. Hard-coded easing keywords and colors in TS/SCSS

- Easing keywords bypass `RUBY_EASE`: `overlays/dialog.ts:176` (`'ease-out'`), `extras/tag-input.ts:277`
  (`'ease-in-out'`), `effects/pointer.ts:20` (`ease-out`). **Standard:** `RUBY_EASE.out` / `RUBY_EASE.io`.
- Plain white/black: `pickers/color-picker.scss:26-27,61,65-66,75,104-105,123-124` (thumb ring and
  shadows, not scaled by `--depth`/`--hl` in two spots), `showpiece/cursor/cursor.scss:138`,
  `actions/button-group.scss:12-14` (primary seams), dead fallbacks `var(--pri-fg, #fff)` in
  `patterns/onboarding/onboarding.scss:194` and `patterns/auth/auth-form.scss:120` (`--pri-fg` always
  exists). **Standard:** `--pri-fg`, `--ink`-based shadows scaled by `--depth`, `--hl`-scaled highlights.
- The "tint a solid into a cap" mix (`color-mix(... #fff calc(var(--grad) * N%))` / `#000 N%`) is
  written by hand in `actions/button.scss:46-56`, `actions/looks.scss:9-31`, `feedback/banner.scss:80-85`,
  `display/badge.ts:70-76`, `display/_track.scss:8-12`, `display/avatar.scss:50`,
  `showpiece/island/island.scss:18-22`, `actions/hold-button.scss:4`, each with different
  percentages. **Standard:** one SCSS mixin in `styles/_shape.scss` (e.g. `shape.solid-cap($color)`)
  that emits `--s-top/--s-bot/--s-ring/--s-hl/--s-shade` from one color. Masks (`#000` in
  `mask-image`) are fine as they are.

### M8. Ruby marks: check stroke widths

Small check and status icons use 2, 2.2, 2.25 and 2.4: `overlays/menu.scss:74` (2),
`pickers/option-list.scss:78,101` (2, 2.4), `choice/checkbox.scss:79,91` (2.25, 2),
`choice/switch.scss:81` (2.25), `navigation/stepper/stepper.scss:59` (2.2),
`patterns/onboarding/onboarding.scss:196` (2.4), `choice/rating.scss:50` (2.4),
`ai/reasoning.ts:184` (2.4). Status icons: 1.9 (`feedback/banner.scss:24`, `feedback/alert.scss:23`)
vs 2 (`feedback/toast/toast-card.scss:34`, `alert.scss:53`) vs 2.1 (`banner.scss:71`).

**Standard:** two tokens next to the icon default (1.5): `--icon-stroke-mark: 2.25` for checks,
dashes and dots at 12–16px, and `--icon-stroke-status: 2` for status icons.

---

## Low

### L1. Group headings and small labels

Menu label `600 11px` (`overlays/menu.scss:111`), command heading `600 11px`
(`command-menu.scss:164`), sidebar heading `600 11.5px` (`sidebar.scss:90`), pick-panel label
`500 11.5px` (`pickers/pick-panel.scss:72`), menu footer `500 11.5px` (`menu.scss:122`).
**Standard:** `600 11px var(--font)`, `--fg-3`.

### L2. Half-pixel font sizes

13.5px in 15 places (select, option, tree, timeline, nav menu, alert, banner, reasoning, suggestions,
inline select, color picker), 12.5px in 9, 11.5px in 4, 14.5px in 3, 16.5px once (full list:
`grep -rnE "(11|12|13|14|16)\.5px" projects/ui/src/lib`). **Standard:** the integer scale already
used most: 11 / 12 / 13 / 14 / 15 / 16 / 18. Body rows → 13, reading text (messages, streaming,
composer) → 14 or 15. Better: add `--fs-*` tokens and use them.

### L3. Description and hint text

Form-field description `--fg-3` 12px (`fields/form-field.scss:25,28`), fieldset hint `--fg-3` 13px
(`fields/fieldset.scss:44-45`), dialog description `--fg-2` (`overlays/dialog.scss:82`), settings and
onboarding descriptions `--fg-2` 13px (`patterns/settings/settings.scss:67`,
`patterns/onboarding/onboarding.scss:76`). **Standard:** helper text under a control = `--fg-3`
12px/1.4; descriptive text under a title = `--fg-2` 13px/1.45.

### L4. Spacing off the token scale

`--space-*` (0 2 4 8 12 16 24 32 48) is used 16 times. Gaps in components: 6px ×55, 10px ×37,
14px ×14, 5px ×9, 3px ×7, 18px ×4, 22px ×3. Either add 6 and 10 to the scale (they're clearly the
working values) or move components onto it; then replace literals with `--space-*` × `--density`
as `docs/design.md` says.

### L5. Focus outline offsets on unshaped elements

Shaped rings are consistent. CSS outlines use `var(--focus-offset)`, `-2px`, `calc(-1 * var(--focus-width))`,
`0`, `1px` and `2px`: `navigation/tabs/tabs.scss:65`, `nav-menu.scss:132`, `toc/toc.scss:27`,
`sidebar.scss:141` (−2px); `pickers/date-picker.scss:91`, `pickers/calendar.scss:70`,
`media/carousel.scss:109` (1px); `patterns/auth/auth-form.scss:92`, `patterns/onboarding/onboarding.scss:64`
(2px); `display/chip.ts:104` (0). **Standard:** outside rings `var(--focus-offset)`, inset rings
`calc(-1 * var(--focus-width))`.

### L6. Float entrance scale

`floatMotion()` starts at 0.9 by default (`overlays/float.ts:44`, popover), 0.92 for menu and
pickers (`menu.ts:115`, `pick-float.ts:20`), 0.94 for hover card and tooltip
(`hover-card.ts:61`, `tooltip.ts:127`). Small spread, but the same kind of panel should grow the
same way. **Standard:** default 0.92 in `float.ts`, override only for tooltip (0.94).

### L7. Item-to-item moves with `ease-out`

Motion rule 4 says item-to-item moves ease in and out (or use the indicator spring). These move
transforms with `var(--t-move) var(--ease-out)`: `navigation/tab-bar/tab-bar.scss`,
`navigation/top-bar/top-bar.scss`, `feedback/toast/toast.scss`, `fields/password.scss`,
`fields/file-item.scss`, `actions/hold-button.scss`, `signature/slide-out-player/slide-out-player.scss`.
Check each: a thumb or item travelling between slots → `--ease-io` or `--ease-spring`; an
entrance or reaction → keep `--ease-out`.

### L8. Caret blink timing

`fields/otp.scss:52` scales the blink with `--speed` (at Instant it becomes `0s infinite`), while
`signature/smooth-caret/smooth-caret.ts:331` uses a fixed 1060ms. A caret blink is a system cadence,
not motion. **Standard:** fixed ~1s blink in both; at Instant show a steady caret.

### L9. Small size tokens per component

Icon button radius is `10px` on the icon-button page (`act-icon-button`, measured) while every
other md control is a pill; that's a version choice, but it should read `min(var(--r), 10px)` like
the sketch (`base.css:182`) so the radius knob still drives it. Same for the hard-coded item radii
8/9/12px in `command-menu.scss:176,223,331,337,373`, `menu.scss:183-196`, `date-picker.scss:115`.

---

## Not done

- Hover and press were checked in code (`_interactions.scss`, `--hover-fill` users), not captured
  frame by frame.
- Motion was reviewed in source; no slow-speed bursts were recorded.
- 390px widths were not part of this pass.
