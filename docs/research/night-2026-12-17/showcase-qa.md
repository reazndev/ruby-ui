# Showcase QA, night run 2026-12-17

Two of the six depth testers never produced a report, so their routes had no depth test at all:
q01-actions-choice (button, icon-button, button-group, split-button, toggle-button, copy-button, link,
hold-button, floating-action-button, toolbar, checkbox, switch, segmented-control, toggle-group,
radio-group, slider, rating, tabs, kbd) and q02-fields-pickers (form-field, input, textarea,
search-field, password-field, number-field, otp-input, file-upload, fieldset, tag-input, listbox,
select, autocomplete, combobox, multi-select, calendar, date-picker, date-range-picker, time-field,
color-picker, currency-conversion, smooth-caret). Those 41 routes got only the automated breadth
sweeps listed under Coverage.

Only q06-shell-foundations finished. q03, q04, q05, q07, q08, q09, q10, q11 and q12 were cut off by a
usage limit, so their findings come from partial reports. q04's report is nearly whole but has no
closing status line. Items marked "from evidence" come from an agent's logs, not its report: nobody
confirmed them twice and they carry no finding id.

Sources: `.scratch/night/reports/`, evidence in `.scratch/night/evidence/<agent id>/`. Evidence paths
below are relative to that agent's evidence folder unless they start with `projects/`.

## Read this first

- Tested: the shell and foundation pages in full (q06); overlays, navigation, data display, charts, effects, media and blocks in part (q03, q04, q05); every route as broad sweeps in Firefox, WebKit, 15 user-preference modes, performance and shape geometry (q07 to q12, all partial).
- After merging: 49 findings, 11 Serious, 21 Moderate, 17 Minor. Plus 12 items from evidence, not counted.
- 1. On phones, opening and closing the sidebar drawer scrolls the page away, about 800px per round trip (q06-10).
- 2. In Windows high contrast, checkboxes, switches, radios, fields, the segmented control and progress lose their shape (q11-02).
- 3. Pages paint the wrong theme first: one light frame in system dark mode, and the system theme until JavaScript runs when the user stored the other one (q04-08, q11-01).
- 4. One import from an entry point pulls every component of that entry into the first load; the showcase's first script is 1.45 MB (q10-01, q10-02).
- 5. Breadcrumbs steal focus on hover, drop focus on Enter, open menus by themselves, and throw a ResizeObserver error that four agents saw (q03-01, q03-02, q03-03).
- Known run-wide issues (a) to (g) from the synthesis brief: none was hit by this set. See the other night records.

## Ranked fix list

Lib means the library, Site means the showcase only.

| Rank | Problem | Severity | Who hit it | Component | Fix |
| --- | --- | --- | --- | --- | --- |
| 1 | On phones, opening and closing the nav drawer scrolls the page up 430px each way. | Serious | q06-10 | sidebar drawer (lib) | Restore focus with `preventScroll`; find what scrolls the window on open. |
| 2 | In forced colors, checkbox, switch, radio, field, select trigger, segmented control and progress lose their outline and state. | Serious | q11-02 | shape engine CSS face (lib) | One `forced-colors` block: `CanvasText` border, `Highlight` for checked and selected. |
| 3 | The first painted frame shows the wrong theme. | Serious | q04-08, q11-01 | theme tokens, `RubyTheme`, showcase `index.html` | Keep the dark media block in critical CSS; set `data-theme` from storage in an inline head script; document both. |
| 4 | Importing one component from an entry moves the rest of that entry into the first load. | Serious | q10-01 | package layout (lib) | Emit one module per component behind a thin entry re-export. |
| 5 | Hovering a crumb moves keyboard focus into its menu. | Serious | q03-01 | breadcrumbs (lib) | Keep focus on the page for hover-open; move it only on ArrowDown or Enter. |
| 6 | Pressing Enter on a crumb drops focus to the body. | Serious | q03-03 | breadcrumbs (lib) | Move focus to the new page crumb before the swap. |
| 7 | A table of contents link scrolls the whole page, not only its scroll area. | Serious | q03-05 | table of contents (lib) | Scroll only the scroll root instead of `scrollIntoView`. |
| 8 | Dragging on the compare slider's photo does nothing, and scrolling past it on touch moves the split. | Serious | q05-04 | compare slider (lib) | Capture the pointer on the track; defer the touch jump until the gesture is horizontal. |
| 9 | Hover cards placed left or right run off a phone screen and make the page scroll sideways. | Serious | q03-11 | hover card (lib) | Add `shift` and `flip` to its float config, or make `shift` the default. |
| 10 | At Instant, one Escape on the command menu's Actions panel also clears the query or closes the palette. | Serious | q03-06 | command menu (lib) | Stop the Escape that closed Actions from reaching the `esc` hotkey. |
| 11 | The showcase's first script is 1.45 MB, sent uncompressed, with pickers and menus the shell never uses. | Serious | q10-02 | showcase shell (site) | Lazy-load the appearance form and search palette; serve with gzip or brotli. |
| 12 | Breadcrumbs open a sibling menu under a still pointer after a refit and log a ResizeObserver loop error. | Moderate | q03-02; error also in q07, q08, q09 evidence | breadcrumbs (lib) | Ignore hover-open until the pointer moves; defer the refit resize to the next frame. |
| 13 | Four routes scroll sideways at 320px and chart-states at 390px; the donut legend overflows its card. | Moderate | q11-04, q04-02 | nav menu, chart legend (lib); otp, composer, chart-states pages (site) | Let `.ruby-nav-list` and the legend wrap or shrink; `minmax(min(300px, 100%), 1fr)` in the pages. |
| 14 | Demo buttons and triggers move away from the pointer when the content beside them changes size. | Moderate | q05-06; q04 evidence | example stage (site) | Fix widths of changing text; top-align collapsible demos. |
| 15 | Text fields are 14px on iPhone, so iOS zooms the page on focus. | Moderate | q08-01 | field surface (lib) | 16px input text under `pointer: coarse`. |
| 16 | After Save or Discard, the save bar drops keyboard focus to the body. | Moderate | q05-05 | save bar (lib) | Move focus out before the bar goes inert, and announce the result. |
| 17 | Clicking text inside a morphing popover drops focus, and Escape stops working. | Moderate | q03-10 | morphing popover (lib) | `tabindex="-1"` on the shell, or a document Escape listener. |
| 18 | Escape in a submenu closes the whole menu. | Moderate | q03-07 | menu (lib) | Close only the innermost submenu and focus its trigger, or document it. |
| 19 | Clicks during an overlay's exit are lost; the closing drawer blocks the page. | Moderate | q03-09 | drawer, popover, menu (lib) | `pointer-events: none` once the exit starts; let a trigger click reverse the exit. |
| 20 | A long-press context menu closes when the finger lifts (touch emulation). | Moderate | q03-08 | context menu (lib) | Swallow the click after a long-press open; check on an iPhone. |
| 21 | On phones, Escape from the slash-key search drops focus to the body. | Moderate | q06-02 | showcase shell (site) | Record and restore the active element when `/` opens the drawer. |
| 22 | On phones, the first letters typed after `/` are lost. | Moderate | q06-01 | showcase shell (site) | Focus the input synchronously or buffer keys. |
| 23 | In a bottom-left notch card, the last line runs under the corner button. | Moderate | q04-04 | card (lib) | Pad the last row for bottom notches; use `rubyCardFooter` in the example. |
| 24 | Square icon controls of the same size draw two different corner curves. | Moderate | q12-02 | toggle button, copy button, checkbox (lib) | Use `RubyControlShape` only for circles and pills. |
| 25 | The browser's default font size is ignored. | Moderate | q11-03 | type tokens (lib) | Move type tokens to `rem`. |
| 26 | Streaming text "Replay" jumps 212 to 284px up, then steps down line by line. | Moderate | q05-07 | streaming text page (site) | Pin the button to the bottom of the reserved lane. |
| 27 | "Show less" throws its own button off the top of the screen. | Moderate | q06-03 | example card (site) | Keep the button's viewport position on collapse. |
| 28 | The homepage headline jumps up 21px after first paint. | Moderate | q06-08 | home hero (site) | Render the switcher in the first pass or reserve its 83px. |
| 29 | The Icons page grid jumps down 25 to 47px after load. | Moderate | q06-07 | icons page (site) | Render the final intro text from the start. |
| 30 | The site colors popover dips 5px toward its trigger when its error appears. | Moderate | q06-12 | site colors popover (site), overlay positioning | Reposition in the same frame as the height change. |
| 31 | "Couldn't load data" is cut hard in a narrow chart. | Moderate | q04-01 | chart frame state (lib) | Stack the empty state when the frame is narrow. |
| 32 | Living ASCII blocks the main thread for over a second per frame while visible (software WebGL). | Moderate | q05-02 | living ASCII (lib) | Remove the per-frame GPU readback; measure on real hardware. |
| 33 | The sidebar's Tab stop is Home, not the current page. | Minor | q06-06 | sidebar (lib) | Make the active item the roving Tab stop. |
| 34 | Arrow keys faster than a frame move the wrong item in the sortable list. | Minor | q04-03 | sortable list (lib) | Look up the item's current index at key time; focus once after render. |
| 35 | The stepper bar has 6px dead zones between steps. | Minor | q03-04 | stepper (lib) | Drive step hover through `hoverZone`. |
| 36 | Chart legend buttons and sortable rows have 2px dead zones. | Minor | q04-06 | chart legend, sortable list rows (lib) | Use the hover-zone helper or remove the gap. |
| 37 | Virtual list rows are cut hard at 390 and the list pans sideways. | Minor | q04-09 | virtual list (lib), its page (site) | `width: 100%` on wrapper and rows; truncate fade in the example. |
| 38 | Image captions end in "…" and split-pane file names clip mid-letter. | Minor | q05-01 | image and split-pane pages (site) | Use `ruby-truncate`; drop the hand-written ellipsis. |
| 39 | The Motion page speed table cuts its columns hard at 390. | Minor | q06-05 | motion page (site) | `rubyScrollFade` on `.table-wrap`, or `ruby-table`. |
| 40 | A mini chart's tooltip covers the whole chart and the pointer. | Minor | q04-05 | chart frame tooltip (lib) | Place the tooltip outside a chart smaller than it. |
| 41 | Removing a chip makes the next line's first chip jump 146px in one frame. | Minor | q04-07 | chip `foldChip` (lib) | FLIP the following chips. |
| 42 | Every code block reflows 2 to 3px when the mono font arrives. | Minor | q06-09 | Paper Mono `@font-face` (lib styles) | Metric-matched fallback or preload. |
| 43 | Show more and Show less differ by 9px, so the button edge jumps. | Minor | q06-04 | example card (site) | Reserve the wider label's width. |
| 44 | Marquee copies keep skeletons with an endless shimmer, also off screen. | Minor | q05-03 | marquee (lib) | Clone after content settles or strip transient state from copies. |
| 45 | The FAB and toasts ignore the iPhone safe area (read from source). | Minor | q08-02 | FAB, toaster (lib) | `max(…, env(safe-area-inset-bottom))`; add `viewport-fit=cover` to the showcase. |
| 46 | `RubyDialog` pulls `@angular/router` into apps without a router. | Minor | q10-03 | dialog via ng-primitives (lib) | Upstream issue; note it in the dialog guide. |
| 47 | The carousel's focus ring is cut flat at the bottom. | Minor | q12-01 | carousel page (site) | Pad the stage or clip only the x axis. |
| 48 | Copy for AI on Installation leaves out the "Use a component" step. | Minor | q06-11 | Copy for AI (site) | Pass the Installation example to `copyText`. |
| 49 | A mistyped site address is sent to the server and logs a console error. | Minor | q06-13 | site colors form (site) | Validate with `URL` before `fetch`. |

## Findings

### Shell, navigation and the phone drawer

q06-10, Serious, sidebar drawer at 390. Did: on `/fuse` scrolled to y=800 (also `/shape` at 1500), opened "Open navigation", closed with the scrim or Escape, three cycles, speed 0 and 3, with and without touch. Happened: each open moves the page up 430px (800 to 370), each close again (370 to 0). Cause of the close: `projects/ui/src/lib/navigation/sidebar/sidebar.ts:429` calls `this.opener.focus()` without `preventScroll`; forcing `preventScroll` stops it. Cause of the open: unconfirmed; the scroll lands before any focus call and is not scroll anchoring. Evidence: `q06-shell-foundations/drawer-scroll.log`, `drawerscroll.cjs`, `drawertrace.cjs`, `drawerprobe.cjs`, `drawerscroll-fuse-s3.png`.

q06-06, Minor, sidebar keyboard. Deep-linked `/fuse`, `/motion`, `/icons`: only "Home" has `tabIndex=0`, the active link is `-1`, so Tab lands on Home and the current page needs End or many arrows. Evidence: `q06-shell-foundations/navtab.cjs`, `navtab-motion.log`.

q06-01, Moderate, slash search at 390. Press `/` on `/fuse`, type `zzzz` 30ms apart: the field holds `zzz` or `zz`, at both speeds; with a 150ms pause all arrive; 1280 is fine. Cause: `projects/showcase/src/app/app.ts` `onKey()` focuses in a `setTimeout`. Evidence: `q06-shell-foundations/slash390.cjs`, `slash390-s3-d0-run1.png`.

q06-02, Moderate, slash search at 390. `/`, type, Escape: drawer closes and focus is `body` every time; opened by the menu button, focus returns correctly. Evidence: `q06-shell-foundations/slash390.cjs` output.

q06-11, Minor. Copy for AI on `/installation` copies 273 characters: requirements, install and `@use`, without the "Use a component" import step. Cause: `projects/showcase/src/app/kit/doc-content.ts:85`. Evidence: `q06-shell-foundations/copy-for-ai.log`.

q06-12, Moderate, site colors popover. `/colors`, 1280, speed 3: open "Try your site's colors", type `not a url`, Enter. The height grows 5.3px before the top moves, so the bottom edge drops to 815.3 toward the trigger, then creeps back with sub-pixel jitter over about 200ms and rests 0.2px off. Same in both themes. Evidence: `q06-shell-foundations/palette.log`, `palette.cjs`, `palette-invalid-light.png`.

q06-13, Minor. The same input is sent to `site-palette.reazndev.workers.dev`, returns 400 and logs a console error; the visible message is right. Cause: `projects/showcase/src/app/site-palette/site-palette.ts:57`. Evidence: `q06-shell-foundations/palette.log`.

### Example cards and page layout (showcase)

q06-03, Moderate. `/motion` and `/fuse`, first example: Show more, scroll Show less into view at y=465, click it. The code collapses above the button and the scroll stays, so the button goes to y=-20.9 (1280, speed 3), y=68.1 (`/fuse`, speed 0), y=-3.8 (390). Cause: `projects/showcase/src/app/kit/doc-example.ts:158`. Evidence: `q06-shell-foundations/showmore.cjs`, `showmore-motion-showless-1280.png`.

q06-04, Minor. The same button is 104px as "Show more" and 95px as "Show less"; right aligned, its left edge jumps 9px per toggle. Evidence: `q06-shell-foundations/showmore.cjs` logs.

q06-05, Minor. `/motion` Speed table at 390: `.table-wrap` scrolls (431 vs 318px) with no mask; the "enter" column is cut mid-glyph at x=354. Cause: `projects/showcase/src/app/pages/motion/motion-page.ts:64`, `:239`. Evidence: `q06-shell-foundations/motion-table-390.png`.

q06-07, Moderate. `/icons` deep link: the intro switches from a one-line placeholder to the longer text about 450ms after first paint, and the demo area drops 24.8px (1280) or 46.5px (390). Layout shift 0.0113 and 0.0419. Cause: `projects/showcase/src/app/pages/icons/icons-page.ts:569`. Evidence: `q06-shell-foundations/icons-load-390.log`, `icons-load-1280.log`, `cls.cjs`.

q06-08, Moderate. `/` deep link: in 6 of 7 loads the collection switcher paints empty, then fills about 160ms later; `.collections` grows 41 to 83px and the centred h1 jumps up 21px. Cause: `projects/showcase/src/app/browse/browse-hero.ts:33`. Evidence: `q06-shell-foundations/home-load-1280.log`, `home-load-390.log`.

q06-09, Minor. Code paints in fallback monospace; when Paper Mono loads 36 to 53ms later the first line widens (120 to 140px at 390, 162.5 to 200px at 1280) and text moves 2 to 3px right and 1px down. On all ten foundation routes. Cause: `projects/ui/styles/_fonts.scss:50-56` lacks the metrics mixin Figtree has. Evidence: `q06-shell-foundations/codefont.log`.

q05-06, Moderate, with q04 evidence. Controls in examples move when content beside them changes size, because `projects/showcase/src/app/kit/kit.ts:189` centres every example body and the preview centres vertically.
- `/text-scramble` "Next": x 600.66, 626.28, 662.13, 600.66 over four clicks (+25.6, +35.9, -61.5px), snapping 112ms after the click with no easing; same at 390.
- `/services` "Polite" and "Assertive": 9px left (535.5 to 526.5) when the readout grows 222 to 240px.
- `/reasoning` "Thought for 4s": collapses and moves its own trigger down 38.2px (eased, 1280 speed 3) or 48.6px (one frame, 390 speed 0).
- `/auth` "Sign up": the segmented control moves up 24px; the email field's descent reverses by 0.28px.
- From evidence, q04: on `/accordion` and `/collapsible` the trigger the user clicks moves while its section opens and closes: "How do I return an item?" 53 to 54px, "Release notes" 31 to 41px, other items 5 to 33px, at 1280 speed 0 and 390 dark speed 3. q04 did not analyse the cause; it matches the centring above. Evidence: `q04-data-display-charts/height-light-1280-s0.log`, `height-dark-390-s3.log` (`trigMove`).
- Evidence: `q05-effects-media-blocks/text-scramble/next-button-x.txt`, `track/services-polite.txt`, `reasoning/toggle-0-light-1280-s3.txt`, `track/seq-auth-Sign_up-light-1280-s3-0.txt`.

q05-07, Moderate. `/streaming-text` "Replay": the text box drops 236 to 24px within 100ms and the button jumps 212px up (535.08 to 322.98), then comes back down in 7 single-frame steps of 24 to 64px; at 390 it jumps 284px then 12 steps. Cause: `projects/showcase/src/app/pages/ai-streaming/ai-streaming-page.ts:14-20`, the button sits inside the reserved lane after the text. Evidence: `q05-effects-media-blocks/track/seq-streaming-text-Replay-light-1280-s3-0.txt`, `-dark-390-s0-0.txt`.

### Breadcrumbs, table of contents, stepper

q03-01, Serious. `/breadcrumbs` "Trail": with focus in the docs Search field, hover the "Navigation" crumb and type `ab`: focus moves to "Pickers" in the menu 90ms after hover and the text never reaches the field. Cause: `projects/ui/src/lib/navigation/breadcrumbs/breadcrumbs.ts:62` opens on hover and the menu always focuses its first item. Evidence: `q03-overlays-nav-feedback/t-bc3.cjs`.

q03-03, Serious. Focus "Components" with the keyboard, press Enter: focus goes to `<body>`; the next Tab lands on the stage "Reset" button. Cause: `breadcrumbs.ts:162` swaps the focused button for a page span. Evidence: `q03-overlays-nav-feedback/t-bc3.cjs`.

q03-02, Moderate, also seen by q07, q08 and q09. Hover "Components", click it, keep the pointer still: the trail refits, "Ruby" slides under the pointer (x 541 to 587), its sibling menu opens and takes focus; Escape returns focus to "Ruby". The flow logs `ResizeObserver loop completed with undelivered notifications` through Angular's error handler in 2 of 2 runs. Cause area: `breadcrumbs.ts:317-324`. Evidence: `q03-overlays-nav-feedback/t-bc2.cjs`, `bc-click-components-light-s3.png`, `ov-light12803.json`.
- From evidence: the same error appears on `/breadcrumbs` in the q07 Chromium sweep (both themes, `q07-firefox/results/chromium.jsonl`) and the q08 WebKit desktop sweep (both themes, `q08-webkit/behav.log`). The q09 fuzz batches also logged it on `/multi-select`, `/tag-input` and, after leaving the context-menu page, on `/` and `/auth` (`q09-fuzz/batches.jsonl`). q09 could not reproduce `/` and `/auth` by hand; the other two were not tried. The first q03 overlay sweep also logged one error per "Components" and "Navigation" crumb open (`q03-overlays-nav-feedback/ov-light12803.log`, `ov-dark12800.log`).

q03-05, Serious. `/table-of-contents`, click "Motion" (examples 0, 1, 2; light 1280 speed 0 and dark 390 speed 3): the inner area scrolls 0 to 320, and the page scroller jumps too (0 to 396; 758 to 1210; 1572 to 1844), pushing the stage to y=-159 (1280) or -83 (390). 8 of 8 runs. Cause: `projects/ui/src/lib/navigation/toc/toc.ts:147` `scrollIntoView`. Evidence: `q03-overlays-nav-feedback/t-toc.cjs`, `toc-jump-light-1280-s0.png`, `track-table-of-contents-0-Motion-light-1280-s3.tsv`.

q03-04, Minor. `/stepper` examples 0 and 1: in the 6px gaps between steps (x 624 to 630, 755 to 761) no step is hovered and the ring drops, both themes. Cause: `projects/ui/src/lib/navigation/stepper/stepper.scss:34` uses plain hover, not `hoverZone`. Evidence: `q03-overlays-nav-feedback/t-dead3.cjs`, `gap-stepper-Account-Team.png`.

### Menus, command menu and overlays

q03-06, Serious. `/command-menu` example 1: Search, type `re` (7 results), Control+K for Actions, Escape once. At speed 0 the query is also cleared and the list resets to 9 defaults; at speeds 1 and 3 it is kept. With an empty query, dark 390 speed 0, one Escape closed all three layers. `docs/components/command-menu.md:94` promises Escape returns to search. Cause: at Instant the hotkey scope switches within the same keydown (`command-menu.ts:168`, `:203`, `:335`). Evidence: `q03-overlays-nav-feedback/t-cmd.cjs`, `t-nest.cjs`, `cmd-after-actions-esc-light-1280.png`.

q03-07, Moderate. `/menu` example 0: Actions, open "Move to", focus "Pesto" in the submenu, Escape: both menus close and focus goes to "Actions". 4 of 4 runs. Cause unconfirmed: `RubySubmenuTrigger` (`projects/ui/src/lib/overlays/menu.ts:79`) adds no Escape handling. Evidence: `q03-overlays-nav-feedback/t-subesc.cjs`.

q03-08, Moderate, unconfirmed on a real phone. `/context-menu` "Canvas" with touch emulation: hold 900 to 1500ms, lift: the menu opens during the hold and closes on lift, because the trailing click counts as an outside click. Likely real on iOS, which never fires `contextmenu`. Cause: ng-primitives long-press path, `ng-primitives-context-menu.mjs:384-430`. Evidence: `q03-overlays-nav-feedback/t-long.cjs`, `ctx-longpress-light-390-s0.png`.

q03-09, Moderate. Open, Escape, click the trigger again before the exit ends. Drawer: the closing layer covers the page for the whole exit (452ms at speed 3, 290 at 2, 209 at 1) and eats the click. Popover and menu: a click 120ms into the exit at speed 3 reaches the trigger but opens nothing. Evidence: `q03-overlays-nav-feedback/t-reopen.cjs`, `t-int.cjs`.

q03-10, Moderate. `/morphing-popover` "Share": click the title text, then Escape: focus goes to `<body>` and the popover stays open; four other overlays keep focus. Cause: `projects/ui/src/lib/showpiece/morph/morph-popover.ts:98-100`, shell has no `tabindex="-1"`. Evidence: `q03-overlays-nav-feedback/t-mp.cjs`, `mp-reclick-light.png`.

q03-11, Serious. `/hover-card` example 1 at 390: the right card ends 119px past the edge and the page widens 390 to 509px; the left card starts at x=-71. 1280 is fine. Cause: `projects/ui/src/lib/overlays/hover-card.ts:25` has no `shift`, unlike `popover.ts:17`. Evidence: `q03-overlays-nav-feedback/t-hc.cjs`, `hovercard-right-dark-390.png`.

### Data display and charts

q04-01, Moderate. `/chart-states` "Error" at 390: "Couldn't load data" has a 25px text box for a 53px word, and the card clips it to "Could / load / data". Cause: `projects/ui/src/lib/charts/frame.ts:206` row layout never stacks. Evidence: `q04-data-display-charts/chart-states-390-error.png`, `err.cjs`.

q04-02 merged with q11-04, Moderate. Pages that scroll sideways:

| Route | Width | Page width | Cause | Who |
| --- | --- | --- | --- | --- |
| chart-states | 390 | +5px | 3-column grid with no breakpoint; donut side legend keeps 118 to 120px (`charts.scss:360`, `chart-states-page.ts:219`) | q04-02 |
| chart-states | 320 | 348px | same | q11-04 |
| navigation-menu | 320 | 343px | `.ruby-nav-list` nowrap, "Pricing" 23px past the card | q11-04 |
| otp-input | 320 | 336px | `minmax(300px, 1fr)` at `field-otp-page.ts:74` | q11-04 |
| prompt-composer | 320 | 336px | same rule at `ai-composer-page.ts:125` | q11-04 |

`docs/research/night-2026-11-20/a11y-audit.md` claims nothing overflows at 320px. Evidence: `q04-data-display-charts/chart-states-390-loading.png`, `cs.cjs`; `q11-preferences/reflow-320.png`, `reflow.cjs`, `out/w320.json`.

q04-03, Minor. `/sortable-list`: nine arrow presses a few ms apart end in the wrong order in 3 of 4 runs; at 33ms apart all runs are right. Cause: `projects/ui/src/lib/data/sortable-list.ts:109` passes the template index to `onKey` (line 198). Evidence: `q04-data-display-charts/sortable3.log`, `sortable3-33ms.log`.

q04-04, Moderate. `/card` "Bottom left corner", both themes, both widths: "Resets in 9 days" overlaps the 38px corner button by 300 square px; the "+" is drawn through "Resets". Cause: `projects/ui/src/lib/layout/card.scss:44-46` pads only the header for top notches. Evidence: `q04-data-display-charts/card-bottom-left-corner-light-1280.png`, `notch-zoom-light-dpr1.png`.

q04-05, Minor. Mini line, area and bar charts: the 145x53 tooltip stays pinned over the whole 120x32 chart; the pointer sat inside the tooltip in 173 to 183 of about 225 frames. Cause: `frame.ts:290-305` clamps invert when the tooltip is taller than the chart. Evidence: `q04-data-display-charts/chart-mini-tip-hover.png`, `charttip-light-1280-s3.log`.

q04-06, Minor. Chart legend buttons sit 2px apart (`charts.scss:311-315`) with no hover in the gaps; the sortable "Tray rows" have three 2px gaps where no row is lit. Evidence: `q04-data-display-charts/deadzone-light-1280.log`, `legend-gap-hover-dpr4.png`.

q04-07, Minor. `/chip`, remove the first chip: same-line chips slide, but the first chip of line 2 waits about 290ms, then jumps 146px across and 34px up in one frame. Cause: `projects/ui/src/lib/display/chip.ts:56-66` animates only the removed chip. Evidence: `q04-data-display-charts/chipremove-frames-light-1280-s3.json`.

q04-09, Minor. `/virtual-list` at 390: rows are 344px in a 306px viewport, so the list scrolls 38px sideways and messages end mid-glyph with no fade; the example asks for `text-overflow: ellipsis`. Cause: `projects/ui/src/lib/data/virtual-list.scss:25-33`, `data-virtual-list-page.ts:111`. Evidence: `q04-data-display-charts/vlist-390-light.png`, `vlist.log`.

### Effects, media and blocks

q05-01, Minor. `/image` "Grid": 4 of 6 captions at 1280 (5 at 390) end in "…" with no mask; `media-image-page.ts:102`. `/split-pane` at 390: "motion.ts" and "split-pane.ts" clip mid-letter; `ext-split-pane-page.ts:165`. Evidence: `q05-effects-media-blocks/image/captions-light-1280.png`, `split-pane/files-ellipsis-dark-390.png`.

q05-02, Moderate, unconfirmed on a hardware GPU. `/living-ascii` at speed 3 in headless Chromium with software WebGL: two long tasks of 1050 to 1150ms every 2s while visible, 2 to 4 rAF per second, 20 long tasks up to 2900ms while scrolling; every load logs "GPU stall due to ReadPixels". Off screen it stops. Evidence: `q05-effects-media-blocks/living-ascii/longtasks-1280-s3.txt`, `longtasks-1280-s0.txt`.

q05-03, Minor. `/marquee` photo marquees: 12 cloned skeletons keep a `ruby-skeleton-sweep` animation forever, also 11,000px off screen. Cause: `projects/ui/src/lib/media/marquee.ts:160` clones before images load. Evidence: `q05-effects-media-blocks/marquee/offscreen-1280-s3.txt`.

q05-04, Serious. `/compare-slider` "Colour grade": a mouse drag that starts on the photo leaves the split where the press landed; a touch swipe 70 to 20 ends at 70; a vertical swipe scrolls 130px but jumps the split to where the finger landed. The guide at `docs/components/compare.md:86` promises the opposite. Cause: `projects/ui/src/lib/media/compare.ts:58-67`. Evidence: `q05-effects-media-blocks/compare/drag-seq-s0.txt`, `touch-390-s0.txt`.

q05-05, Moderate. `/save-bar` "Workspace": edit Name, Tab to Discard or Save, Enter: focus is `BODY` in 4 of 4 runs, the next Tab lands on "Stage background". Cause: `projects/ui/src/lib/patterns/save-bar/save-bar.ts:57` makes the focused bar inert. Evidence: `q05-effects-media-blocks/save-bar/focus-s3.txt`.

q12-01, Minor. `/carousel`: the Next button's bottom edge sits on the `overflow: hidden` stage edge, cutting 3px off the ring; same for Previous and the dots. Cause: `media-carousel-page.ts:75`. Evidence: `q12-shape-geometry/carousel-ring-light.png`.

### Theme, preferences and type

q04-08 merged with q11-01, Serious. Two causes, both measured:
- No stored theme, system dark (q04-08): the first frame with a body is light `rgb(236,234,230)`, the next dark; the screencast shows a 17 to 35ms white flash on `/table`, `/line-chart`, `/card`. The inlined critical CSS has the light tokens but no `prefers-color-scheme` block (`projects/ui/styles/_theme.scss:182` sits in the async sheet). Evidence: `q04-data-display-charts/flash.log`, `flash-table-frame1.png`.
- Stored theme opposite to the system (q11-01): the page stays in the system theme until Angular boots, about 930ms unthrottled and 25.6s on a slow network. No inline script reads `ru-theme`; `theme.ts:20` reads it after bootstrap, and the theme guide does not tell users to set it early. Evidence: `q11-preferences/flash-dark-stored-fast.png`, `load/dark-stored-fast/log.json`.

q11-02, Serious. `forcedColors: 'active'`, both themes: unchecked checkboxes show no box, switch track and knob vanish, radio circles vanish, fields and the select trigger lose their outline, the segmented control shows plain words, progress disappears. Focus rings still show. SVG-drawn surfaces keep their paint. Cause: `.ruby-css-face::before` gradient and inset shadow compute to `none` (`projects/ui/styles/_shape.scss:277-291`). Evidence: `q11-preferences/forced-controls-a.png`, `forced-controls-b.png`, `forced/`.

q11-03, Moderate. Default font size 24px: root becomes 24px, but body stays 16px, h1 38px, buttons and inputs 14px. All sizes are `px` (`_tokens.scss:109` and 171 declarations). Page zoom still works. Evidence: `q11-preferences/font.cjs`, `shots/font24/`.

q08-01, Moderate. WebKit iPhone 13: `.ruby-input` is 14px on 156 of 157 routes (the sidebar search is everywhere); smooth caret fields are 15px. The zoom itself is iOS behaviour Playwright cannot emulate, so it is unconfirmed; the size is measured. Evidence: `q08-webkit/smallinput.cjs`, `results/webkit-mobile.jsonl`.

q08-02, Minor, read from source only. FAB (`actions/fab.scss:13`) and toaster (`feedback/toast/toaster.ts:60`) use fixed bottom offsets while drawer, save bar, command menu and sidebar sheet use `env(safe-area-inset-*)`. The showcase lacks `viewport-fit=cover`, so none of it can be seen there.

### Shape engine

q12-02, Moderate. On `/toolbar` the first toolbar's toggles draw an SVG G2 corner and the second toolbar's toggles (same class, 32px, 10px radius) a CSS circular arc. `rubyToggleButton`, the icon-only copy button and the checkbox use `RubyControlShape` arcs; the icon button uses G2. `docs/design.md` calls the arc a deliberate tradeoff, which conflicts with the G2 rule for non-circles. Evidence: `q12-shape-geometry/corners/toolbar0-toggle-svg-light.png`, `corners/toolbar1-toggle-css-light.png`.

### Package and load size

q10-01, Serious. Consumer app from the tarball: importing `RubySelect` eagerly while date and color pickers load lazily leaves the lazy chunk at 322 bytes and the initial bundle at 687.4 KB; the control build puts 326.3 KB in the lazy chunk. Cause: one FESM file per entry (`reazndev-ruby-ui-pickers.mjs` is 251.6 KB). Evidence: `q10-performance/package/split-eager-stats.json`.

q10-02, Serious. Showcase `main` is 1,454,704 bytes raw (460 KB gzip), served without compression. Library code is 764 KB, including date picker, calendar, autocomplete, color picker, multi select, menu and auto skeleton that the shell does not use; `@angular/forms` (54 KB) comes in through `fields/number-field.ts`. Cause: barrel imports in `app.ts:21-35`, `app.config.ts:3-6`, plus q10-01. Evidence: `q10-performance/package/main-composition.json`, `chain.cjs`.

q10-03, Minor. An app with only `RubyDialog` grows 93.2 to 343.3 KB, 70.5 KB of it `@angular/router`, imported by `ng-primitives-dialog.mjs`. Evidence: `q10-performance/package/variants.json`.

### From evidence, not in any report

These come from logs the partial agents left. Nobody confirmed them twice. They carry no id and are not counted above.

| # | What the logs show | Agent | Evidence |
| --- | --- | --- | --- |
| E1 | After forced GC, each pass through all routes adds about 54,000 DOM nodes, 2,450 detached nodes and 16 MB heap (nodes 59,994, 114,237, 168,353; detached 1,838, 4,288, 6,738), while live nodes stay near 3,600 and listeners stay flat. Looks like a route-change leak; what holds the nodes is unknown. | q10 | `q10-performance/leak.log`, `leak.mjs` |
| E2 | Opening and closing an overlay 50 times leaves small growth: dialog 28 nodes, drawer 42, popover 22, select 86, combobox 133, menu 216 nodes and 6 detached; listeners unchanged. The run crashed at date-picker. | q10 | `q10-performance/leak.log` |
| E3 | `/chat` and `/file-upload` keep working at Instant: chat 52 rAF and 68 timers per 4s, file-upload 23 rAF and 76 timers. file-upload runs a `setTimeout` loop under reduced motion too (23 per window). q05's sweep also counted 18 to 47 rAF per 2s on chat at speed 0. | q10, q11, q05 | `q10-performance/idle2-instant.log`, `q11-preferences/rloop-long.txt`, `q05-effects-media-blocks/sweep/log-*-0.txt` |
| E4 | Forced layouts inside animation frames during one interaction: slider 18 layouts and 51 style recalcs, sliding number 17 and 61, combobox 22 and 29, select 18 and 32, accordion 10 and 13. Frame times are noisy (machine load 56 to 82). | q10 | `q10-performance/anim.log` |
| E5 | Every route loads 1.66 to 2.02 MB of JS (median 1.89 MB). Most long tasks under 4x throttle: hero 162 (20s to interactive), ascii-art 142 (20.2s), text-loop 38, shaders 36. Highest layout shift: installation 0.081, icons 0.081. | q10 | `q10-performance/load.log` |
| E6 | With `dir=rtl`, `/hover-roster` makes the page 9,999px wider than the viewport at 1280 and 390. At 400% zoom `/icons` overflows 60px. | q11 | `q11-preferences/out/rtl.json`, `out/rtl390.json`, `out/zoom400.json` |
| E7 | At 320px the segmented control's labels show 23 to 25px of 49 to 52px ("Option 1"), faded; at 390 RTL 37 to 39px. | q11 | `q11-preferences/out/w320.json`, `out/rtl390.json` |
| E8 | Firefox 157: the color picker's first example is 21px taller than in Chromium (483 vs 462px), both themes. | q07 | `q07-firefox/results/firefox.jsonl`, `compare-top.txt` |
| E9 | WebKit: on the third navigation menu example, clicking Products, Company or Docs leaves `aria-expanded` false (true in Chromium). The "Status" select popup opens at y=478 (Chromium 697), the phone breadcrumbs "Show 4 more" menu 67px lower, the icons preview 8px narrower. | q08 | `q08-webkit/behav.log` |
| E10 | WebKit 27.2 crashes the page on `/dither`, `/ascii` and `/shaders` (desktop and iPhone). A probe shows this WebKit build crashes on any autoplaying `<video>` with a source, so the test build is the likely cause, not the library. | q08 | `q08-webkit/behav.log`, `video-probe.log` |
| E11 | Shape outlines lag their box. On `/hover-expand-gallery` at speed 3, DPR 1, the growing tile's SVG outline and media clip trail its width by up to 26.3px for several frames while the pointer moves. In a synthetic test that grows width each frame, fused surfaces (fuse, toggle group, rating, toolbar, number field, listbox, currency conversion, table, shape page) stay out of step for 16 frames by up to 21.9px, avatars by 11px. | q12 | `q12-shape-geometry/gallery-lag-pointer.log`, `lag-all.log` |
| E12 | On the button family pages the variant switcher's end item ("Split button", or "Button" on split-button) has its focus ring cut about 3px by the scrolling `div.variants`. Numbers only, not checked visually. | q12 | `q12-shape-geometry/ringclip-all.log` |

## Pixel shifts and layout jumps

| Route, example | Element | Shift | When | Id |
| --- | --- | --- | --- | --- |
| any page at 390 | the whole page | 430px up on drawer open, 370px on close | opening and closing the nav drawer | q06-10 |
| /motion, /fuse, first example | Show less button | 465 to -20.9 (1280 s3), 465.8 to 68.1 (/fuse s0), 444.8 to -3.8 (390) | on collapse | q06-03 |
| any example card | Show more / Show less button | left edge 9px (1067 to 1076; 253 to 262) | every toggle, one frame | q06-04 |
| /icons | demo grid | 24.8px (1280), 46.5px (390); CLS 0.0113, 0.0419 | about 450ms after first paint | q06-07 |
| / | h1 | 21px up (73.4 to 52.4; 101.7 to 80.7) | about 160ms after first paint, 6 of 7 loads | q06-08 |
| every route with code | code text | 2 to 3px right, 1px down; line width 120 to 140px, 162.5 to 200px | when Paper Mono loads, 36 to 53ms | q06-09 |
| /colors | site colors popover bottom edge | 5.3px down, then jitter, rests 0.2px off | when the error appears | q06-12 |
| /table-of-contents, examples 0 to 2 | page scroller | 0 to 396, 758 to 1210, 1572 to 1844; stage to y -159 (1280), -83 (390) | clicking a link | q03-05 |
| /breadcrumbs "Trail" | "Ruby" crumb | x 541 to 587 under a still pointer | after clicking "Components" | q03-02 |
| /chip, top example | first chip of line 2 | 146px across, 34px up in one frame | about 290ms after a remove | q04-07 |
| /text-scramble "Next" | the button | +25.6, +35.9, -61.5px | 112ms after each click | q05-06 |
| /services "Announcer" | Polite, Assertive; "Pressed" label | 9px left; 833.5 to 848.5 | after the first press | q05-06 |
| /reasoning | "Thought for 4s" trigger | 38.2px down eased (1280 s3), 48.6px in one frame (390 s0) | on collapse | q05-06 |
| /auth | segmented control; email field | 24px up; 0.28px reversal | clicking "Sign up" | q05-06 |
| /accordion, /collapsible | the clicked trigger | 5 to 54px | while its section opens and closes (from evidence) | q04 evidence |
| /streaming-text | Replay button | 212px up then 7 steps (1280); 284px up then 12 steps (390) | after pressing Replay | q05-07 |
| /hover-expand-gallery | tile outline and media clip vs tile box | up to 26.3px behind | during the pointer expand (from evidence) | E11 |

## Motion rule breaks

| Rule | Breaks |
| --- | --- |
| 1. Origin | None found. q03's overlay sweep measured popover, menu and breadcrumb menu origins at the trigger centre (`q03-overlays-nav-feedback/ov-*.log`); q06 saw the speed select and site colors popover grow from their trigger. |
| 2. Direction | Site colors popover grows toward its trigger before correcting (q06-12). A wrapped chip teleports instead of travelling (q04-07). |
| 3. Motion blur | Not graded by any agent in this set (q04, q06 say so). q08 started an A/B on tab motion blur cost in WebKit and left no result. |
| 4. Easing | Scramble line and its button step with no easing (q05-06). Streaming text grows in single-frame jumps (q05-07). Two motions with different curves add up to a 0.28px reversal on `/auth` (q05-06). Chip line change is a one-frame jump (q04-07). |
| 5. No dead zones | Stepper, 6px gaps (q03-04). Chart legend and sortable rows, 2px gaps (q04-06). |
| 6. Push in, never move | No hover or press break found: 400+ controls on 26 routes kept their centre within 0.5px (q04). Controls do move from layout changes, which is a layout rule break (q05-06, q05-07). |
| 7. Popups stay on top | None found in this set. The menu over dialog case (g) is in another record. A mini chart tooltip covers its own chart (q04-05), a placement issue, not stacking. |
| 8. One global speed | At Instant the command menu handles Escape differently than at other speeds (q03-06). Exit animations block or ignore clicks for their whole duration (q03-09). `/chat` and `/file-upload` keep rAF and timers running at Instant (E3). Marquee skeletons animate off screen, against `docs/motion.md` (q05-03). |

## Functional bugs

| Bug | Id |
| --- | --- |
| Focus moves on hover, or is lost to the body | q03-01, q03-03, q03-10, q05-05, q06-02 |
| Escape closes too much | q03-06, q03-07 |
| Input lost | q06-01 (keys), q03-09 (clicks during exit), q03-08 (long press) |
| Pointer gestures do the wrong thing | q05-04 |
| Wrong scroll target | q03-05, q06-10, q06-03 |
| Wrong state after fast input | q04-03 |
| Console error | ResizeObserver loop on breadcrumbs (q03-02; also q07, q08, q09 evidence); 400 request from site colors (q06-13) |
| Overlay outside the viewport | q03-11 |
| Text hidden or cut | q04-01, q04-04, q04-09, q05-01, q06-05 |
| Keyboard order | q06-06 |
| Docs and content | q06-11 (Copy for AI); `docs/research/night-2026-11-20/a11y-audit.md` overflow claim is wrong (q11-04); `docs/components/compare.md:86` and `command-menu.md:94` describe behaviour that does not happen (q05-04, q03-06) |

## Browser differences

| Engine | Difference | Id |
| --- | --- | --- |
| WebKit, iPhone | Fields at 14px, so iOS zooms on focus (zoom itself not emulated) | q08-01 |
| WebKit, iPhone | FAB and toasts ignore the safe area (source only) | q08-02 |
| WebKit | Navigation menu triggers stay collapsed on click in one example; select and breadcrumb menus open in other places; icons preview 8px narrower | E9 |
| WebKit | `/dither`, `/ascii`, `/shaders` crash the page, most likely the Linux test build's video handling | E10 |
| WebKit | ResizeObserver error on breadcrumbs, as in Chromium | q03-02 |
| Firefox | Color picker example 21px taller | E8 |
| Firefox | No library console errors across 156 routes, light and dark. Living ASCII warns that WebGL is unavailable in the test setup, an environment limit. Breadcrumbs timed out in both engines. | q07 evidence |

Caveats: q07 notes its harness font config inflates Firefox text widths (33px vs 31px for "Swift"), so its pixel diffs are not findings by themselves. The largest diffs (skeleton up to 48%, project grid up to 24%) were being examined in `q07-firefox/deep/` when the run stopped; no conclusion was written.

## Performance and idle cost

Measured on a machine at load 56 to 82; counts are reliable, times are relative.

| Area | Result | Id |
| --- | --- | --- |
| Package splitting | One entry import drags the whole entry into the first load | q10-01 |
| Showcase first load | 1.45 MB `main`, uncompressed, 764 KB library code | q10-02 |
| Dialog | Pulls 70.5 KB of router | q10-03 |
| Entry file sizes | pickers 251.6 KB, icons entry 218 KB, navigation 214.8 KB, data 127.9 KB raw; the 6.56 MB icon chunk tree-shakes | q10 evidence (`package-entries.json`) |
| Route load | 1.66 to 2.02 MB JS each; hero and ascii-art about 20s to interactive under 4x throttle | E5 |
| Living ASCII | Second-long tasks with software WebGL | q05-02 |
| Route-change memory | About 54,000 nodes and 16 MB kept per pass through all routes | E1 |
| Overlay open and close | Small growth after 50 cycles | E2 |
| Forced layout in frames | slider, sliding number, select, combobox, accordion | E4 |

Idle cost from evidence (rAF callbacks per 4s at the top of the page; q10 `idle.log`, `idle2.log`, `idle2-instant.log`; q05 `offscreen-anims-1280-s3.txt`):

| Route | Default speed | At Instant | Off screen |
| --- | --- | --- | --- |
| / (home) | 257 rAF, 66 timers | 0 | 174 rAF after scrolling to the bottom |
| ascii-art | 156 to 468 | 0 | stops (q05) |
| gradient | 104 to 304 | 0 | 0 at 1280 (q05) |
| hero | 68 | 0 | stops (q05) |
| chat | 26 rAF, 59 timers | 52 rAF, 68 timers | 2 rAF at the bottom |
| file-upload | 8 rAF, 87 timers | 23 rAF, 76 timers | 30 rAF at the bottom |
| marquee | 26 infinite CSS animations | 0 | 24 keep running (q05-03) |
| spinner, skeleton, image, carousel | 12, 5, 9, 9 infinite CSS animations | 0 | spinner 12 at the bottom |

## What works well

- Instant is instant on every route the depth testers swept: no timed animation after interaction at speed 0 on the shell (q06), the 35 data routes (q04), the 24 overlay routes (q03 evidence, `instant-anims.json` empty) and the 45 effects routes (q05 evidence, `instant/scan-log.txt` all zero). Switching to Instant mid-transition stops everything (q06).
- Reduced motion starts every route at Instant, even with a stored speed of 3 (q11).
- Blocked storage: all 156 routes load with no error when `localStorage` throws (q11). No page errors in any of the 15 preference modes (q11 evidence, `out/*.json`).
- Route transitions crossfade in place; 40 fast route changes land on the right page; back and forward restore scroll at 1280; theme switch mid-transition flips in one frame (q06).
- Popups grow from their trigger and Escape returns focus to it (q06; q03 evidence across popover, menu, dialog, drawer, command menu).
- Interrupted height animations (accordion, collapsible, animate height, content swap) reverse from the current height with no jump and no drift (q04).
- Sortable list: mouse, touch and keyboard moves are right at normal pace, with announcements and kept focus (q04).
- Chart tooltips stay inside the viewport, flip with animation and follow the keyboard (q04). Sliding number shows the right digits after rapid changes (q04).
- Notch gaps are even within 0.7px at DPR 1 (q04).
- API reference panels, code tab height animation and copy buttons behave (q06). No dead zones on the variant strip and code tabs (q06).
- Effects stop when scrolled away or the tab is hidden: text loop, hero, ascii art, streaming text, preloaders (q05 evidence, `offscreen-anims-1280-s3.txt`).
- Icons tree-shake: one icon adds 37 KB; `sideEffects: false` is set; the shape engine costs about 15.5 KB once (q10).
- No console errors on any of the 35 data routes (q04) or the 24 overlay routes outside breadcrumbs (q03 sweep, 192 loads).

## Not covered

- All 41 q01 and q02 routes: no depth test. Buttons, toggles, tabs, sliders, fields and every picker were never exercised for pixel shifts, motion, keyboard or touch.
- q03, partial. No q03 test beyond the load sweep and Instant check on spinner, inline-alert, skeleton, status-dot, empty-state and step-track. Its summary, coverage and not-tested sections were never written. Toast stacking runs left frame logs and screenshots without a conclusion.
- q04, partial. Touch only on the sortable list; push and Instant sweeps not repeated in dark or at 390; no video frame strips, so motion blur and easing were not judged.
- q05, partial. 17 of 45 routes only got the load sweep (load, idle, overflow, clipping, Instant). The light 1280 speed 3 sweep stopped early. No What works well, Coverage or Not tested sections.
- q07 Firefox, partial. Only the breadth sweep finished (156 routes, light and dark, 1280, speed 0, first example and overlay triggers). No deep dive on the 20 routes with the largest differences was written up. Breadcrumbs timed out.
- q08 WebKit, partial. Desktop sweep missed footer and all five chart routes; the iPhone sweep stopped after 123 routes (33 missing, from select onward). No deep dives written up.
- q09 fuzz, partial. 22 routes, about 16,900 interactions, light, 1280, speed 2 only. No findings confirmed.
- q10 performance, partial. Leak test stopped at date-picker; context menu, tooltip, hover card, split button, navigation menu, command menu and toast were not cycled. Frame cost done for 41 components. No Method, Coverage or Not tested sections.
- q11 preferences, partial. Sweeps of all 15 modes finished, but only four modes went deep (theme flash, forced colors, font size, 320 reflow). Print, RTL, text spacing, `prefers-contrast` and slow-network layout shift were not analysed beyond the sweep. Which `docs/research/night-2026-11-20/a11y-audit.md` items are fixed was not reported.
- q12 shape, partial. The lag audit stopped at breadcrumbs (102 routes); DPR 1.25 to 3 and browser zoom were not written up; tabs scripts left no results.
- Real devices: nothing ran on a real phone or a hardware GPU.

## Coverage

The registry (`projects/showcase/src/app/pages/registry.ts`) lists 156 routes, not 157; `/` is the home route. Every route also got these breadth runs unless the last column says otherwise: the q07 Firefox sweep, the q11 sweep in 15 preference modes, the q10 load and idle measurements (home has idle data only), and the q12 shape audit at DPR 1.

Depth levels: Full means a complete report covered it. Mostly means q04 exercised every example but its report is unclosed. Partly means some examples were exercised beyond the sweep. Sweep only means load, errors, overflow and Instant checks. Not at all means the assigned tester never reported.

| Route | Depth | By | Also, or missing |
| --- | --- | --- | --- |
| / | Full | q06 | no q10 load, no q12 audit |
| installation | Full | q06 | shape lag q12 |
| changelog | Full | q06 | shape lag q12 |
| colors | Full | q06 | shape lag q12 |
| layers | Full | q06 | shape lag q12 |
| shape | Full | q06 | shape lag q12 |
| interactions | Full | q06 | shape lag q12 |
| sliding-indicator | Full | q06 | shape lag q12 |
| fuse | Full | q06 | shape lag q12 |
| motion | Full | q06 | shape lag q12 |
| icons | Full | q06 | shape lag q12 |
| sliding-number | Mostly | q04 (partial) | frame cost q10, shape lag q12 |
| animate-height | Mostly | q04 (partial) | frame cost q10, shape lag q12 |
| content-swap | Mostly | q04 (partial) | frame cost q10, shape lag q12 |
| text-loop | Partly | q05 (partial) | shape lag q12 |
| text-shimmer | Sweep only | q05 (partial) | shape lag q12 |
| in-view | Sweep only | q05 (partial) | shape lag q12 |
| layout-transition | Partly | q05 (partial) | frame cost q10, shape lag q12 |
| view-transitions | Partly | q05 (partial) | shape lag q12 |
| button | Not at all | q01 (no report) | frame cost q10, shape lag q12 |
| text-scramble | Partly | q05 (partial) | frame cost q10, shape lag q12 |
| spotlight | Sweep only | q05 (partial) | frame cost q10, shape lag q12 |
| progressive-blur | Sweep only | q05 (partial) | shape lag q12 |
| dither | Sweep only | q05 (partial) | shape lag q12 |
| ascii | Sweep only | q05 (partial) | shape lag q12 |
| ascii-art | Partly | q05 (partial) | shape lag q12 |
| living-ascii | Partly | q05 (partial) | shape lag q12 |
| shaders | Sweep only | q05 (partial) | shape lag q12 |
| gradient | Sweep only | q05 (partial) | shape lag q12 |
| smooth-caret | Not at all | q02 (no report) | shape lag q12 |
| checkbox | Not at all | q01 (no report) | frame cost q10, shape lag q12 |
| switch | Not at all | q01 (no report) | frame cost q10, shape lag q12 |
| segmented-control | Not at all | q01 (no report) | frame cost q10, shape lag q12 |
| toggle-group | Not at all | q01 (no report) | frame cost q10, shape lag q12 |
| radio-group | Not at all | q01 (no report) | frame cost q10, shape lag q12 |
| slider | Not at all | q01 (no report) | frame cost q10, shape lag q12 |
| rating | Not at all | q01 (no report) | frame cost q10, shape lag q12 |
| tabs | Not at all | q01 (no report) | frame cost q10, shape lag q12 |
| icon-button | Not at all | q01 (no report) | frame cost q10, shape lag q12 |
| navigation-menu | Partly | q03 (partial) | frame cost q10, shape lag q12 |
| button-group | Not at all | q01 (no report) | shape lag q12 |
| split-button | Not at all | q01 (no report) | frame cost q10, shape lag q12 |
| toggle-button | Not at all | q01 (no report) | frame cost q10, shape lag q12 |
| copy-button | Not at all | q01 (no report) | frame cost q10, shape lag q12 |
| link | Not at all | q01 (no report) | shape lag q12 |
| toast | Partly | q03 (partial) | frame cost q10, shape lag q12 |
| spinner | Sweep only | q03 (partial) | shape lag q12 |
| banner | Partly | q03 (partial) | shape lag q12 |
| inline-alert | Sweep only | q03 (partial) | shape lag q12 |
| skeleton | Sweep only | q03 (partial) | shape lag q12 |
| status-dot | Sweep only | q03 (partial) | shape lag q12 |
| empty-state | Sweep only | q03 (partial) | shape lag q12 |
| popover | Partly | q03 (partial) | fuzz q09, frame cost q10, shape lag q12 |
| toolbar | Not at all | q01 (no report) | frame cost q10, shape lag q12 |
| hold-button | Not at all | q01 (no report) | frame cost q10, shape lag q12 |
| floating-action-button | Not at all | q01 (no report) | shape lag q12 |
| tooltip | Partly | q03 (partial) | fuzz q09, frame cost q10, shape lag q12 |
| menu | Partly | q03 (partial) | fuzz q09, frame cost q10, shape lag q12 |
| context-menu | Partly | q03 (partial) | fuzz q09, frame cost q10, shape lag q12 |
| dialog | Partly | q03 (partial) | fuzz q09, frame cost q10, shape lag q12 |
| drawer | Partly | q03 (partial) | fuzz q09, frame cost q10, shape lag q12 |
| hover-card | Partly | q03 (partial) | fuzz q09, frame cost q10, shape lag q12 |
| sidebar | Partly | q03 (partial) | frame cost q10, shape lag q12 |
| gallery | Partly | q05 (partial) | shape lag q12 |
| form-field | Not at all | q02 (no report) | shape lag q12 |
| input | Not at all | q02 (no report) | shape lag q12 |
| textarea | Not at all | q02 (no report) | shape lag q12 |
| search-field | Not at all | q02 (no report) | shape lag q12 |
| password-field | Not at all | q02 (no report) | shape lag q12 |
| number-field | Not at all | q02 (no report) | shape lag q12 |
| otp-input | Not at all | q02 (no report) | shape lag q12 |
| file-upload | Not at all | q02 (no report) | shape lag q12 |
| fieldset | Not at all | q02 (no report) | shape lag q12 |
| kbd | Not at all | q01 (no report) | shape lag q12 |
| card | Mostly | q04 (partial) | frame cost q10, shape lag q12 |
| surface | Mostly | q04 (partial) | shape lag q12 |
| stack | Mostly | q04 (partial) | shape lag q12 |
| separator | Mostly | q04 (partial) | shape lag q12 |
| scroll-area | Mostly | q04 (partial) | shape lag q12 |
| aspect-frame | Mostly | q04 (partial) | shape lag q12 |
| section | Mostly | q04 (partial) | shape lag q12 |
| collapsible | Mostly | q04 (partial) | frame cost q10, shape lag q12 |
| accordion | Mostly | q04 (partial) | frame cost q10, shape lag q12 |
| list | Mostly | q04 (partial) | shape lag q12 |
| description-list | Mostly | q04 (partial) | shape lag q12 |
| badge | Mostly | q04 (partial) | shape lag q12 |
| chip | Mostly | q04 (partial) | shape lag q12 |
| avatar | Mostly | q04 (partial) | shape lag q12 |
| stat-card | Mostly | q04 (partial) | shape lag q12 |
| progress | Mostly | q04 (partial) | shape lag q12 |
| meter | Mostly | q04 (partial) | shape lag q12 |
| relative-time | Mostly | q04 (partial) | shape lag q12 |
| listbox | Not at all | q02 (no report) | fuzz q09, shape lag q12 |
| select | Not at all | q02 (no report) | no iPhone, fuzz q09, frame cost q10, shape lag q12 |
| currency-conversion | Not at all | q02 (no report) | shape lag q12 |
| table | Mostly | q04 (partial) | shape lag q12 |
| code-block | Mostly | q04 (partial) | shape lag q12 |
| diff-view | Mostly | q04 (partial) | shape lag q12 |
| player | Sweep only | q05 (partial) | shape lag q12 |
| autocomplete | Not at all | q02 (no report) | fuzz q09, shape lag q12 |
| combobox | Not at all | q02 (no report) | fuzz q09, frame cost q10, shape lag q12 |
| multi-select | Not at all | q02 (no report) | fuzz q09, shape lag q12 |
| breadcrumbs | Partly | q03 (partial) | shape lag q12, Firefox run timed out |
| pagination | Partly | q03 (partial) | frame cost q10 |
| stepper | Partly | q03 (partial) | frame cost q10 |
| step-track | Sweep only | q03 (partial) | - |
| table-of-contents | Partly | q03 (partial) | - |
| selectable-list | Mostly | q04 (partial) | - |
| virtual-list | Mostly | q04 (partial) | - |
| tree | Mostly | q04 (partial) | frame cost q10 |
| sortable-list | Mostly | q04 (partial) | - |
| timeline | Mostly | q04 (partial) | - |
| sparkline | Mostly | q04 (partial) | - |
| calendar | Not at all | q02 (no report) | fuzz q09 |
| command-menu | Partly | q03 (partial) | fuzz q09 |
| date-picker | Not at all | q02 (no report) | fuzz q09, frame cost q10 |
| date-range-picker | Not at all | q02 (no report) | fuzz q09 |
| time-field | Not at all | q02 (no report) | fuzz q09 |
| prompt-composer | Sweep only | q05 (partial) | - |
| message | Sweep only | q05 (partial) | - |
| streaming-text | Partly | q05 (partial) | - |
| reasoning | Partly | q05 (partial) | - |
| suggestions | Partly | q05 (partial) | - |
| color-picker | Not at all | q02 (no report) | fuzz q09 |
| image | Partly | q05 (partial) | no iPhone |
| carousel | Partly | q05 (partial) | no iPhone, frame cost q10 |
| lightbox | Sweep only | q05 (partial) | no iPhone, fuzz q09 |
| compare-slider | Partly | q05 (partial) | no iPhone |
| marquee | Partly | q05 (partial) | no iPhone |
| video-player | Sweep only | q05 (partial) | no iPhone |
| settings-section | Partly | q05 (partial) | no iPhone |
| save-bar | Partly | q05 (partial) | no iPhone |
| appearance | Partly | q05 (partial) | no iPhone |
| services | Partly | q05 (partial) | no iPhone |
| tag-input | Not at all | q02 (no report) | no iPhone, fuzz q09 |
| split-pane | Partly | q05 (partial) | no iPhone |
| cursor | Sweep only | q05 (partial) | no iPhone |
| preloaders | Partly | q05 (partial) | no iPhone |
| dock | Partly | q05 (partial) | no iPhone |
| morphing-popover | Partly | q03 (partial) | no iPhone, fuzz q09 |
| morphing-dialog | Partly | q03 (partial) | no iPhone, fuzz q09 |
| auth | Partly | q05 (partial) | no iPhone |
| chat | Sweep only | q05 (partial) | no iPhone |
| hover-roster | Partly | q05 (partial) | no iPhone |
| hover-expand-gallery | Partly | q05 (partial) | no iPhone |
| block-frame | Partly | q05 (partial) | no iPhone |
| hero | Partly | q05 (partial) | no iPhone |
| project-grid | Partly | q05 (partial) | no iPhone |
| pricing | Partly | q05 (partial) | no iPhone |
| call-to-action | Sweep only | q05 (partial) | no iPhone |
| footer | Sweep only | q05 (partial) | no WebKit desktop, no iPhone |
| line-chart | Mostly | q04 (partial) | no WebKit desktop, no iPhone |
| area-chart | Mostly | q04 (partial) | no WebKit desktop, no iPhone |
| bar-chart | Mostly | q04 (partial) | no WebKit desktop, no iPhone |
| donut-chart | Mostly | q04 (partial) | no WebKit desktop, no iPhone |
| chart-states | Mostly | q04 (partial) | no WebKit desktop, no iPhone |
