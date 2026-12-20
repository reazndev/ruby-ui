# Accessibility audit (WCAG 2.1 AA)

> Record from the night run, before the picks were applied. Some files, pages and components named
> here were cut or changed since; check `components-v1.md` and `api.md` for the current state.

Date: 2026-11-20, branch `night-run`. Scope: every showcase page in
`projects/showcase/src/app/pages/registry.ts` (167 pages) and the library code in `projects/ui/src/lib`.

## How it was checked

Playwright (Chromium 1194) ran six sweeps against `ng serve showcase --port 4234`. The scripts are in
`.scratch/a11y/` (git-ignored), with raw JSON per sweep.

| Sweep | Script | What it measures |
| --- | --- | --- |
| Names and states | `pass1-ax.js` | Chrome's full accessibility tree: controls and named roles with no name; missing `aria-selected/checked/expanded`; dangling `aria-labelledby/describedby`; canvas/img/video alternatives; pointer-only clickables; targets under 24px at 1280 and 390 wide. |
| Contrast | `pass2-contrast.js` | Text is made transparent, the page is captured, and the background under each text box is sampled from pixels. That works with the SVG shape engine, where CSS backgrounds would lie. Also checks control boundaries against the surface around them. Light and dark, speed Instant. |
| Keyboard | `pass3-keyboard.js` | Tabs through each page (up to 70 stops), compares focused vs blurred pixels for every stop, and looks for loops and focus on hidden elements. |
| Reduced motion | `pass4-motion.js` | `prefers-reduced-motion: reduce`, fresh storage: `data-speed`, running animations, rAF calls, and pixel changes between two captures 0.9s apart. |
| Popups and composites | `pass5-widgets.js`, `probe3–5.js` | Enter opens, focus placement, Tab containment in dialogs, Escape closes, focus returns; arrow keys, Home and End on toolbars, tabs, radios, sliders, tree, grid. |
| Targeted | `pass6*.js`, `probe*.js` | Toasts, tooltips, hover cards, context menu, sliding number, stored speed vs reduced motion, document basics. |

Every Critical and Serious finding below was confirmed by hand: screenshot, step-through or source
reading. Sweep hits that turned out false (calendar and OTP focus, color picker Escape, split button
focus return, dot-chart arrows) are listed at the end so nobody re-chases them.

**What passed:** dialog, alert dialog, popover, menu, context menu (Shift+F10 and the Menu key),
command menu, combobox, multi-select and select all open from the keyboard. Escape closes them,
dialogs trap Tab, and focus returns to the trigger. Tooltips show on focus and close on Escape without
moving focus, which meets 1.4.13. Hover cards open on focus. Toolbars, tabs, stepper, tree, calendar
grid, slider and rating follow the arrow-key patterns with one Tab stop. Toasts live in a polite
`role=status` region and F6 jumps to them. The sliding number announces new values. Canvas
dot-matrix art is `aria-hidden`, and its hosts carry `role=img` or `role=status` with a label.
`<html lang="en">`, page titles and landmarks are set. Nothing overflows at 320px.
`prefers-reduced-motion` lands on Instant on every page.

## Summary

| Priority | Count | Themes |
| --- | --- | --- |
| Critical | 2 | `--fg-3` text fails contrast in light everywhere; unchecked choice controls are nearly invisible |
| Serious | 9 | white text on status fills, dark-mode ruby text, slider readout, toggle buttons collapse to 16px, toast action reachable while hidden, composer has no focus ring, breadcrumb "more" hidden from screen readers, stored speed overrides reduced motion, autoplaying video |
| Moderate | 11 | field boundaries, select popup role, drawer name, switch inside `<label>`, AI replies not announced, timers ignore focus, small targets, and more |
| Minor | 12 | missing `aria-selected`, unlabeled tablists, duplicated text, showcase-only issues |

Fix order: the two token fixes (C1, C2, S1, S2) clear about 90% of the contrast hits, so do them first.
Then work through the component sections.

---

## Tokens and foundations

### C1 · Critical · `--fg-3` is 3.5:1 in light (1.4.3)

- **Where:** `projects/ui/styles/_theme.scss:12` (`'fg-3': 'var(--gray-700)'`, light gray-700 `#82868e`).
- **Effect:** 1,900+ text hits on 150 pages, all light theme. 3.50:1 on the ground (`#fafafb`),
  3.65:1 on +1 white, 3.24–3.32:1 on −1 wells (table sort headers, pagination, tab labels,
  segments). Used for descriptions (`ruby-form-field .ruby-description`), placeholders (`.ruby-input`,
  prompt composer), meta (`ruby-meta`, `ruby-meta-line`, `ruby-tree-meta`, `ruby-file-meta`, `ruby-tl-rel`),
  outside-month calendar days, table headers, tab bar labels, TOC links, shimmer status text and
  `ruby-option-hint`. Dark passes (fg-3 is about 5:1 there).
- **Reproduce:** `/field-form-field` in light; "Lowercase letters, numbers and dashes." measures 3.5:1.
- **Fix:** darken light `--fg-3` to about `#6b6f78` (4.6:1 on `#fafafb`, 4.5:1 on `#f1f1f3`). The
  safest lever is one new step between gray-700 and gray-800 in `_palette.scss`, pointed to by
  `fg-3`. Placeholders and disabled-looking hints can stay lighter only where they are truly disabled.
  Check the −1 well (`#f1f1f3`) too, since several components put fg-3 there.

### C2 · Critical · Unchecked checkbox, radio and switch boundaries ≈ 1.2–1.7:1 (1.4.11)

- **Where:** the −1 field paint they sit in, `projects/ui/styles/_layers.scss:12-17` (light `n1-ring`
  at 7.5% ink) and `:79-83` (dark `n1-ring` black 50% on a near-black ground). Components:
  `choice/checkbox.scss:15` (`.box`), `choice/radio.scss`, `choice/switch.scss`, and the segmented
  control's unselected items (`choice/toggles.scss`).
- **Effect:** in dark the unchecked box (versions A and B on `/choice-checkbox`) is almost
  invisible: max 1.24:1 against the surface. Light: 1.42:1. Radios 1.19–1.31:1, switch off 1.46–1.68:1.
  A user can't tell that a control is there, or what state it's in.
- **Reproduce:** `/choice-checkbox` in dark, look at "Email" (unchecked).
- **Fix:** give unchecked choice controls a boundary of at least 3:1 against the surface around them.
  A dedicated `--choice-ring` token is enough: light about `rgb(var(--ink) / 0.42)`, dark about
  `rgb(255 255 255 / 0.32)`. Use it as `--s-ring` on `.box`, the radio disc and the switch track in
  the off state. Keep the wells' soft look; only the 1px ring gets darker. Checked states pass on
  the white check mark (the ruby fill alone is 2.8:1 in dark, which is fine because the mark carries
  the state).

### S1 · Serious · White on status fills is 3.9–4.3:1 (1.4.3)

- **Where:** `projects/ui/styles/_palette.scss:72` (`red-700 #e03c1b`), `:122` (`blue-700 #0271f3`),
  `:92` (`green-700 #1ca045`), dark copies at `:244/:294/:264`. They feed `--danger`, `--info` and
  `--success` (`_theme.scss` `status-roles`).
- **Effect:** danger buttons "Delete" and "Remove" (`/act-button`, `/act-hold-button`,
  `/ovl-alert-dialog`, `/ex-settings`) are 4.11:1. Banners on `/fb-banner` are 4.13:1 (danger) and
  4.26:1 (info). Badge counts on `/disp-badge` are 3.91:1 and 4.02:1. The amount-field coin on
  `/sig-amount` is 3.26:1. Status pills on `/colors` are 4.15–4.31:1. All of this is 12–14px text.
- **Fix:** keep `-700` for icons and lines, and add a darker solid for fills that carry white text
  (`--danger-solid: var(--red-800)` and so on, about 5:1), or darken `-700` itself. The button and
  hold-button `solid-cap` mixin and the banner, badge and pill styles then read `--{status}-solid`.

### S2 · Serious · Ruby `--accent` used as text color in dark is 2.4:1 (1.4.3)

- **Where:** `projects/ui/src/lib/data/selectable-list.scss:115` (`.ruby-option-check` mark uses
  `var(--accent)`). Showcase uses it in the same way: `ovl-hover-card-page.ts:50` (`.mention`),
  `motion-page.ts:35`, `ext-services-page.ts:72`, `picks-page.ts:73`, `dot-glyphs-page.ts:33`,
  `nav-menu-page.ts:58`.
- **Effect:** `#a50f18` on `#0f1011` is 2.43:1. The single-select check on `/data-selectable-list`
  and `/ex-inbox` is the only cue for which row is selected, and in dark it fails 3:1.
- **Fix:** use `--accent-fg` (already tuned to 5.1:1 on the dark ground) for every ruby mark or text
  on a neutral surface. Consider a stylelint rule that rejects `color: var(--accent)`.

### S3 · Serious · A stored speed overrides `prefers-reduced-motion` (2.3.3, best practice)

- **Where:** `projects/ui/src/lib/foundations/motion/motion.ts:44-50` (an effect writes `ru-speed`
  on every run) and `:58-65` (`initialSpeed` reads storage first).
- **Effect:** the first visit saves the computed speed. A user who later turns on reduced motion
  still gets full motion; one who turns it off stays on Instant. Confirmed: reduced motion plus a
  stored `3` gives `data-speed="3"`.
- **Fix:** write to storage only when the user picks a speed (a `setSpeed()` method), not in the
  effect. Also listen to `matchMedia('(prefers-reduced-motion: reduce)')` changes while nothing is
  stored.

### M1 · Moderate · Field wells have about 1.1–1.8:1 boundaries (1.4.11)

- **Where:** −1 paint as above; `fields/field.scss`, `pickers/select.scss`, `fields/number-field.scss`,
  `ai/prompt-composer.scss`, `signature/amount-field`.
- **Effect:** `ruby-field` and `ruby-select` boundaries measure 1.08–1.55:1 in dark and 1.3–1.55:1 in
  light. Labels identify most fields, so this is Moderate, not Critical. Search and composer fields
  have no visible label, though, and rely on the well alone.
- **Fix:** the C2 ring token on fields as well, or a 3:1 inset bottom edge for wells. Linear-style
  fields usually get away with a visible label plus the placeholder. If the soft look must stay, at
  least give the search field and composer a 3:1 edge.

### Mi1 · Minor · `--focus` ring next to danger and primary fills

- **Where:** `projects/ui/styles/_shape.scss:141-151`.
- **Effect:** the ring is distinct against the page, but only 1.9–2.6:1 against an adjacent red or
  ruby fill ("Delete" on `/act-button`, banner Dismiss, split accordion trigger, color-area thumb).
  That passes 2.4.7. Note it for 2.4.13 (WCAG 2.2 AAA).
- **Fix (optional):** a 1px page-colored gap between the fill and the ring (`--focus-offset` already
  exists; make sure the shape engine draws the ring outside the drop shadow).

---

## Actions

### S4 · Serious · Toggle buttons collapse to 16px tall (2.5.8, visual bug)

- **Where:** class collision. `actions/toggle-button.ts:31` adds `ruby-toggle`, and
  `choice/toggles.scss:23-32` styles `.ruby-toggle { height: var(--item-h) }`. `--item-h` is only
  defined inside `.ruby-toggle-group`, so outside a group `height` is invalid and falls back to `auto`.
- **Effect:** once any toggle-group style has loaded, every `rubyToggleButton` is 16px tall: the Bold,
  Italic, Underline and Mute buttons on `/act-toggle-button` and the toolbar items on `/act-toolbar`.
  AI message feedback buttons on `/ai-message` and `/ai-chat` are 27×16 at load. The pill also looks
  squashed (`.scratch/a11y/toggle.png`).
- **Reproduce:** `/act-toggle-button`, inspect "Bold": computed height 16px.
- **Fix:** rename one class (for example `ruby-toggle-item` for the group item in `choice/toggle.ts:36`
  and `toggles.scss`), or scope the group rule as `.ruby-toggle-group .ruby-toggle`.

### Mo1 · Moderate · Small targets in actions (2.5.8)

- Search clear: `fields/search.ts:56` (`.ruby-search-clear`), 16×16 on `/field-search` and
  `/ex-dashboard`.
- Chip remove: `display/chip.ts:89-90` (`.ruby-chip-x`, 20px × density = 19px), on `/disp-chip`,
  `/pick-multi-select`, `/ext-tag-input` and `/ai-composer`.
- Toast action "Open": 52×14 on `/fb-toast` (it inherits the collapsed pill height; see S5).
- **Fix:** keep the visual size, and grow the hit area to 24px with a transparent `::before`
  (`inset: -4px`). For the chip X, also make sure its neighbor spacing reaches 24px.

---

## Form controls and pickers

### S6 · Serious · Slider "Value bar" readout is gray on ruby (1.4.3)

- **Where:** `choice/slider.ts:88-93` renders two readouts. The outer `.readout`
  (`choice/slider.scss:180-190`, `color: var(--fg-2)`) is later in the DOM than `.fill`, so it paints
  over the white `.readout.on` inside the fill.
- **Effect:** "60" on `/choice-slider` version B is 1.2:1 in light and 3.4:1 in dark
  (`.scratch/a11y/slider.png`). Screen readers also read the number twice.
- **Fix:** clip the outer readout to the unfilled part (`clip-path: inset(0 0 0 var(--fill-w))`),
  or put it below the fill with `z-index`. Mark both readouts `aria-hidden="true"`, since the thumb
  already exposes `aria-valuenow`.

### Mo2 · Moderate · `ruby-select` popup is an unlabeled `role=dialog` (4.1.2)

- **Where:** `pickers/select.ts:103-111`. The dropdown always contains `ngpSelectList`, so
  ng-primitives makes the dropdown `role="dialog"` (ng-primitives-select `NgpSelectDropdown`) around
  the listbox, even with no search input.
- **Effect:** screen readers announce an unnamed dialog for a plain select on `/pick-select`,
  `/ai-composer`, `/ai-message` and `/ex-settings`. Focus correctly stays on the combobox.
- **Fix:** use `ngpSelectList` only when `search()` is on, so the dropdown itself is the listbox.
  With search, add `[attr.aria-label]` (the select's label) to the dropdown.

### Mo3 · Moderate · `ruby-switch` inside a `<label>` has no name (4.1.2, 1.3.1)

- **Where:** `choice/switch.ts:45` takes its name only from projected text or `aria-label`. A
  `<label>` wrapping the custom element doesn't name it, because `ruby-switch` isn't a labelable element.
- **Effect:** both switches on `/ext-services` are announced as "switch, off" with no name.
- **Fix:** document that a wrapping `<label>` doesn't work, and add an `aria-labelledby` input.
  Better: when the host's closest `label` has text, set `aria-labelledby` to it automatically.
  The same applies to `ruby-checkbox` and `ruby-radio`.

### Mo4 · Moderate · Password strength words below 4.5:1 (1.4.3)

- **Where:** `fields/password.scss:40` (`.ruby-strength-word` uses the status line colors).
- **Effect:** "Strong" is 3.27:1 (green), "Weak" 4.17:1 and "Good" 4.32:1 in light (`/field-password`).
- **Fix:** use `--{status}-fg` (the `-900` step) for the word, and keep `-700` for the bar segments.

### Mo5 · Moderate · Small targets in form controls (2.5.8)

- Number-field steppers: 30×22 on `/field-number` and `/field-fieldset`. They have
  `tabindex=-1`, which is fine, but they are still pointer targets.
- Slider and range-slider thumbs: 18×18 (`/choice-slider`, `/pat-appearance`, `/ex-settings`), and
  the color-area thumb 18×18 (`/pick-color`).
- Rating with the `pills` look: 20px tall (`/choice-rating`).
- Table row checkboxes: 18×24 (`/data-table`, `/ex-dashboard`).
- **Fix:** add 24px hit areas with `::before` padding. Thumbs can keep their 18px look. On touch,
  aim for 44px.

### Mi2 · Minor · Unselected options lack `aria-selected="false"` (4.1.2)

- **Where:** `pickers/option-list` options and `data/selectable-list.ts`. Selected rows carry
  `aria-selected="true"`, and the others carry nothing (16 on `/pick-listbox`, 29 on
  `/data-selectable-list` and `/ex-inbox`).
- **Fix:** bind `[attr.aria-selected]="selected()"` so it is always present. Some screen readers
  only say "not selected" when the attribute is explicit.

### Mi3 · Minor · Radio group ignores ArrowRight

- `/choice-radio`: ArrowDown, Home and End move, but ArrowRight doesn't. The APG radio pattern moves
  on all four arrows. Check the roving-focus orientation in `choice/radio.ts`.

---

## Overlays and feedback

### S5 · Serious · Toast action is focusable while collapsed or gone (2.4.7, 2.2.1)

- **Where:** `feedback/toast/toast-card.ts:60-72` (`.more` holds the body and action) and
  `toast-card.scss:48-51` (`.more` fades with `opacity: var(--ruby-toast-content)`). Timers come from
  `toaster.ts` (ng-primitives `NgpToastManager`, 4000ms default).
- **Effect:**
  1. On the island and notch previews (`/fb-toast`), Tab lands on the "Open" action while the card
     is collapsed and the button is invisible. There is no visible focus, and the target is 52×14.
  2. A live toast disappears after 4s even with keyboard focus on its Dismiss button (reached with
     F6 then Tab). Hover pauses the timer; focus doesn't. Toasts with actions ("Retry" on a failed
     deploy, "Undo") vanish before a keyboard or screen-reader user can act.
- **Fix:** open the island (`data-open`) on `:focus-within`, the same as hover, and set
  `visibility: hidden` on `.more` while it's collapsed, so it can't take focus. Pause the timer on
  `focusin` inside the toast region. Make toasts with an action persistent, or give them at least
  10s.

### Mo6 · Moderate · Danger toasts are announced politely

- **Where:** the ng-primitives toast config. All six regions are `aria-live=polite role=status`.
- **Effect:** "Build failed" and "Deploy failed" wait behind whatever the reader is saying.
- **Fix:** for `status: 'danger'`, also call `RubyAnnouncer.assertive(title)`, or render error toasts
  in an assertive region. Add `aria-label="Notifications (F6)"` to the regions so F6 lands somewhere
  with a name.

### Mo7 · Moderate · Drawer has no accessible name (4.1.2)

- **Where:** `overlays/drawer.ts:51` (the `ngpDialog` element has no `aria-label` or labelledby
  unless the content uses `rubyDialogTitle`).
- **Effect:** all three drawers on `/ovl-drawer` open as an unnamed modal dialog.
- **Fix:** add a `label` input bound to `aria-label`, and use it when no `rubyDialogTitle` is
  projected. Document that one of the two is required.

### Mi4 · Minor · Spinner SVG exposes an unnamed image

- **Where:** `feedback/spinner.ts:38-56`. The `<svg>` children have no `aria-hidden`.
- **Effect:** 8 unnamed `image` nodes inside `role=status` on `/fb-spinner`. Some readers say
  "image" after "Loading".
- **Fix:** `aria-hidden="true"` on each `<svg>`. `role=status` with only `aria-label` is also read
  inconsistently, so a visually hidden `<span class="ruby-sr-only">{{ label() }}</span>` is more robust.
  The same applies to `ruby-dot-loader` (`dot-matrix/dot-loader.ts:103`).

### Mi5 · Minor · Tooltip text repeats the shortcut

- **Where:** `overlays/tooltip.ts:106-107` renders `ruby-kbd`, which prints the key and also a spoken
  copy (`ruby-kbd-spoken`).
- **Effect:** the tooltip's accessible description reads "Forward F F" on `/ovl-tooltip`.
- **Fix:** mark the visual keycaps `aria-hidden` inside the tooltip and keep the spoken text only,
  or the reverse.

### Mi6 · Minor · Hover card isn't linked to its trigger

- `overlays/hover-card.ts`: the card opens on focus and Escape closes it, but the trigger has no
  `aria-describedby` or `aria-expanded`. Screen-reader users don't know there's a preview. Since the
  card duplicates the target's content, this is acceptable. If it holds unique info, link it with
  `aria-describedby`.

---

## Navigation

### S7 · Serious · Breadcrumb "Show N more" is focusable but hidden from screen readers (4.1.2)

- **Where:** `navigation/breadcrumbs/breadcrumbs.ts:89` and `:108`. `ngpBreadcrumbEllipsis` sets
  `role="presentation" aria-hidden="true"` on the element, which is also a menu-trigger `<button>`.
- **Effect:** on `/nav-breadcrumbs`, Tab stops on it three times, and screen readers announce
  nothing or "blank". The `aria-label` is ignored.
- **Fix:** put `ngpBreadcrumbEllipsis` on a wrapper `<span>`, or drop it, and keep the `<button>` as
  a normal button with `aria-haspopup="menu"` and its label.

### Mi7 · Minor · Stepper and nav menu lists have no label

- `navigation/stepper/stepper.ts:59`: the `role=tablist` has no `aria-label` (3 on `/nav-stepper`).
  The completed first step (a check icon only) is a tab with no name. Use the step label as the tab
  text, and keep the check for sighted users only.
- `navigation/nav-menu`: the `menubar` has no label (`/nav-menu`).
- **Fix:** pass a `label` input through to `aria-label`.

### Mi8 · Minor · Small targets in navigation

- Stepper heads 109×23, carousel dots 16×16 (`media/carousel.scss:81`), split-pane handle 14px wide
  (`extras/split-pane.scss`), and expand-gallery strips 22px tall at 390 wide (`/sig-gallery`).
  Add 24px hit areas.

---

## Data display

### Mo8 · Moderate · Code-frame scroll region focus is clipped

- **Where:** `data/code-frame.ts:44` (`.ruby-code-body` with `rubyScrollFade`), `data/code.scss:25`.
  Chrome makes the overflowing body focusable. Its outline is clipped by the scroll-fade
  `mask-image`.
- **Effect:** Tab stops on the code body with no visible focus (`/data-code`, `/data-diff`,
  `/ai-message`). The virtual list viewport on `/data-virtual-list` and the FAB demo feed on
  `/act-fab` behave the same way.
- **Fix:** draw focus on the frame: `.ruby-code:has(.ruby-code-body:focus-visible) { --s-focus: 1 }`. Give
  the body `tabindex="0"` and `aria-label` (the file name) so the stop has a name.

### Mo9 · Moderate · Dot progress bars have no name (4.1.2)

- **Where:** `dot-matrix/dot-progress.ts:37`, `:70` and `:120` (`ruby-dot-bar`, `ruby-dot-ring`,
  `ruby-dot-percent` host `role=progressbar` through `NgpProgress`, with no label input).
- **Effect:** unnamed progressbars on `/dot-progress`. The carousel progress on `/media-carousel`
  also uses `ruby-dot-bar`.
- **Fix:** add `label = input<string>()` bound to `aria-label`, the same as `ruby-progress`.
  `ruby-dot-battery` (`role=meter`, `/dot-glyphs`) needs the same.

### Mi9 · Minor · Diff syntax colors on tinted rows are 4.3–4.4:1

- `data/highlight.ts` and `code.scss`: punctuation, type, function names and `+` marks on the
  added and removed tints (`/data-diff`). Darken the tints' text or lighten the tints a step.

---

## AI

### S8 · Serious · Composer textarea has no visible focus (2.4.7)

- **Where:** `ai/prompt-composer.scss:19-21`. `:focus-within` only swaps `--s-ring` to the hover ring.
- **Effect:** on `/ai-composer`, `/ai-chat`, `/ai-message` and `/ai-suggestions`, tabbing into
  "Ask anything" changes 25 pixels by at most 1.1:1. Only the caret shows
  (`.scratch/a11y/focus-composer-light.png`).
- **Fix:** set `--s-focus: 1` on `.ruby-composer-frame` while the composer matches
  `:has(:focus-visible)`, the same as `ruby-field` does.

### Mo10 · Moderate · Assistant replies aren't announced (4.1.3)

- **Where:** `ai/thread.ts:38` (`role="log" aria-live="off"`). Nothing in `ai/` calls the announcer.
- **Effect:** a screen-reader user who sends a prompt hears nothing when the reply arrives.
- **Fix:** keep the log silent while streaming (`aria-live=off` is right for token streams), then
  call `RubyAnnouncer.polite('Reply ready')` when `ruby-streaming-text` stops (`streaming()` goes false),
  or announce the first sentence. Do the same for tool-call status changes in `ai/reasoning.ts`.

### Mi10 · Minor · Message action buttons are 27×16 at load

- Same root cause as S4 (`ruby-message-buttons` uses `rubyToggleButton`). Fixed by S4.

---

## Motion and media

### S9 · Serious · Autoplaying looped video with no pause (2.2.2)

- **Where:** showcase pages `/pixel-dither`, `/pixel-ascii` and `/pixel-shader` (version C:
  `<video autoplay loop>` feeding the pixel effect). The effects in `pixel/` follow the source.
- **Effect:** the video keeps playing under reduced motion (pixel changes every frame, about 60 rAF
  calls per second), with no pause control. 2.2.2 requires one for motion that lasts over 5s.
- **Fix:** in `pixel/effect.ts`, pause a video source when `RubyMotion.instant()` is true and show the
  first frame. Give the effect a pause button (or pause on click and on Space when focused). The
  showcase can drop `autoplay` when reduced motion is set.

### Mo11 · Moderate · Marquee has no pause control (2.2.2)

- **Where:** `media/marquee.ts:33-34`. It holds on `focusin` and pointer hover only, and stops at
  Instant.
- **Effect:** touch users without reduced motion can't stop it.
- **Fix:** add an optional pause button slot, or pause on tap. Hover and focus alone don't meet 2.2.2.

### Mi11 · Minor · Toast countdown ring animates at Instant

- `feedback/toast/toast-card` (ring variant): the `run-out` keyframe (8s) still runs under reduced
  motion. It's a timer, not decoration, so either keep it or switch to a stepped update every second.
  Your call.

### Mi12 · Minor · Videos have no captions track

- `media/video.ts` (`/media-video`) and the pixel videos. The demos have no speech, so this is fine
  today. When `ruby-video` gets real content, it needs a `<track kind="captions">` slot.

---

## Showcase only (not library)

These live in `projects/showcase` and don't ship, but they show up in every audit:

- No skip link. The first Tab stop is a sidebar link; add "Skip to content" before the `<aside>` in
  `app.ts`.
- `/shape` demo: `role=tablist` and `tabpanel` without names, and three Tab stops instead of roving
  focus. `/sliding-indicator`: an unlabeled `radiogroup` whose 5 buttons are all Tab stops and ignore
  arrows. Both are hand-written demos, not `ruby-tabs` or `ruby-segmented`.
- `/icons`: the search input has no label and is 19px tall.
- `/dot-matrix`: five `ruby-dot-matrix` demos have `cursor:pointer` but aren't focusable.
- `/fb-skeleton`: placeholder text sits under the skeleton at 1:1. Make sure the real content is
  `aria-hidden` (or absent) while `aria-busy` is set.
- `/picks`: about 70 rAF calls per second and moving pixels under reduced motion. It's a showcase
  page, but worth a look.
- Version captions and "Pick" buttons use `--fg-3`, so they fail C1 as well.

## False positives already ruled out

- Calendar day and OTP slot focus: visible (pixel diff measured the wrong box).
- Color picker popover: Escape closes it and focus returns (the inline swatch listboxes confused
  the sweep).
- Split button "More options": focus returns to the trigger.
- Dot chart: arrows move the active column and announce it through its own live region; state is
  internal, so the sweep saw no DOM change.
- Combobox, multi-select and tag input: Enter doesn't open them, but ArrowDown does, which is the
  APG pattern.
- Stepper dot "2" at 1.04:1: a sampling artifact; it's white on the ruby step.
