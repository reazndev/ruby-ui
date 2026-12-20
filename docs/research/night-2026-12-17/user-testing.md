# User testing, night run 2026-12-17

Merged record of 14 persona tests of `@reazndev/ruby-ui` 0.1.0, each one a fresh Angular 22 app built
from the packed tarball. Reports: `.scratch/night/reports/p01-junior.md` to `p14-extender.md`.
Evidence paths below are relative to `.scratch/night/evidence/<agent id>/` unless they start with
`apps/` (then `.scratch/night/apps/<agent id>/`) or `docs/`.

## Read this first

- Tested: 14 personas built real apps (sign-up flow, admin table, rebrand, German checkout, AI chat, phone app, dashboard, prerendered marketing site, kanban, CRUD admin, adoption spike, Arabic booking app, custom components). p03-shadcn is partial: it stopped at its first build and wrote only a session log.
- After merging: 114 findings. 5 Critical, 25 Serious, 47 Moderate, 37 Minor. The AGPL licence is listed under Adoption as a business decision, not counted.
- 1. Any app with the sidebar fails to build from the package (NG3004, `RubyTooltipTrigger`). Hit by 4 personas; no app-side fix exists (U01).
- 2. The global stylesheet never styles `body`: 10 of 14 personas got Times New Roman on a white page, and library text that inherits (toasts, stepper caption, card headers, chart states, blocks) turns serif too (U06).
- 3. Escape that closes a select also counts toward the save bar's discard, so two open-close cycles throw away the form (U02).
- 4. Server rendering crashes on browser globals; prerendered pages ship with an empty router outlet while the build reports success (U03).
- 5. A menu that opens a dialog stays above it; on a 390px phone it covers the confirm's Delete button (U04).
- Time to first working screen ranged from 10 to 90 minutes. Unstyled `body`, NG3004 and undocumented form patterns cost the most time.

## Ranked fix list

Critical first, then by how many personas hit it and how badly it blocks them. "Also" names agents outside this set that found the same thing (see the other records).

| # | Problem | Severity | Who hit it | Component or doc | Fix |
| --- | --- | --- | --- | --- | --- |
| U01 | Any app using the sidebar fails `ng build` with NG3004 because the navigation entry point does not export `RubyTooltipTrigger` | Critical | p03 (partial), p06, p12, p13; also d02 | sidebar, `/navigation` package | Re-export the directive from `navigation`; add a CI step that builds a fresh app from the packed tarball |
| U02 | Escape that closes a select also arms and then fires the save bar's discard, losing all edits | Critical | p11; also m02 (code review) | save bar, select | Ignore Escape that an open overlay already handled |
| U03 | Prerender with SSR crashes on `dataset`, `cancelAnimationFrame` and `MutationObserver`; pages ship empty while the build says success | Critical | p09 | `RubyMotion`, `RubyIcon`, `RubyAnimateHeight` | Guard browser APIs behind `afterNextRender` or `isPlatformBrowser`; prerender one page per entry point in CI |
| U04 | A menu stays above the dialog it opened (z-index 40 over 30) and blocks Delete on a phone | Critical | p02 | menu, dialog | Stack a dialog opened from a menu above it, or make the menu inert under the scrim |
| U05 | With Arabic-Indic digits every rolling number shows zeros, so a booking total reads `0'000,00` | Critical | p13; also m04 | sliding number, number field, time field, slider value | Build the digit strip from the locale, or fall back to plain text |
| U06 | The `@use` line never styles `body`, so page text and inheriting library text render in Times New Roman on white | Serious | p01, p02, p05, p06, p07, p08, p09, p10, p11, p12 | global styles, Installation, toast, stepper, card header, charts, blocks | Style `body` with `--font`, `--fg`, `--page` (or an opt-in base), and give every text-rendering component its own font |
| U07 | A documented brand override falls back to ruby red in system dark mode (selector specificity) | Serious | p04, p12 | `restyling.md`, theme block | Wrap theme selectors in `:where()` or a layer; document the winning selector |
| U08 | A ten-step brand swap leaves red accent text, a red rim and a red shadow (`--ruby-bright`, `--ruby-deep`, `--pri-ink` undocumented) | Serious | p04, p12 | button primary, accent text, `restyling.md` | Derive the three from the ten steps, or document them with formats |
| U09 | The context menu opens past the right edge on a phone | Serious | p07, p10 | context menu | Add shift with viewport padding, or use the sheet form below the mobile breakpoint |
| U10 | No control guide shows template-driven forms; users must test `ngModel` on each control | Serious | p11 | form-field and all control guides, save bar | Add a template-driven row and an `ngModel` line per control, plus a save bar with `NgForm` pattern |
| U11 | Hidden error text is in `aria-describedby` from the start, so screen readers read errors on untouched fields | Serious | p05 | form field, `rubyError` | Reference an error only while it shows |
| U12 | An `id` on combobox or number field never reaches the input, and neither has `focus()`, so an error summary cannot focus them | Serious | p05 | combobox, number field, form base | Forward the host id or add `inputId`; add a public `focus()` |
| U13 | The number field clamps to `min` and `max` silently, so `rubyError="max"` (the guide's own pattern) can never show | Serious | p11 | number field | Report `min` and `max` errors and keep the typed value, or document clamping |
| U14 | The form field Quick start uses `formControlName` without `ReactiveFormsModule` or a form group; it builds and validates nothing | Serious | p01 | `form-field.md` | Make the Quick start complete, or lead with signal forms |
| U15 | `rubyDialogTitle` inside `ruby-drawer`, as the drawer guide advises, crashes with NG0201 | Serious | p07 | drawer | Provide the dialog context in the drawer, or remove the advice |
| U16 | `provideRubyToaster()` puts about 245 KB raw into the initial bundle on routes with no toast | Serious | p12 | toaster | Load the stack on the first `show()`, or document a lazy pattern |
| U17 | The site footer adds 93 KB, all of `@angular/forms` included, through its built-in appearance controls | Serious | p09 | site footer | Make the appearance controls optional or deferred |
| U18 | Icons render empty on the server and throw during prerender | Serious | p09 | icon | Write the resting path on the server; avoid iterating `svg.children` |
| U19 | The range slider draws left to right in RTL while its hit areas and keys run right to left | Serious | p13 | range slider | Draw fill and knobs from the logical position |
| U20 | The carousel does not move in RTL; dots change, track stays | Serious | p13 | carousel | Handle negative `scrollLeft` in RTL |
| U21 | In RTL the phone sidebar drawer slides in from the left, across the screen from its button | Serious | p13 | sidebar | Anchor to the inline start and take the slide sign from the direction |
| U22 | Switching to RTL at runtime leaves CDK `Directionality` on LTR; stepper arrow keys go the wrong way | Serious | p13 | stepper, direction | Offer a direction provider, or document the route-provider recipe |
| U23 | The FAB cannot be moved with a class as its guide says, and covers a bottom bar | Serious | p07 | floating action button | Read offsets from tokens with safe-area defaults; use `:where()` |
| U24 | Sortable lists cannot be connected, so kanban cards cannot be dragged between columns | Serious | p10 | sortable list | Add a group input and a transfer output, or say boards need CDK drag-drop |
| U25 | Copy for AI hands an agent a stub instead of the example on screen and no guides | Serious | p06 | showcase Copy for AI | Copy the shown example and the guides of every element it uses |
| U26 | A wrapped `rubyButton` cannot be a popover trigger: the popup opens at the page corner and ARIA lands on the wrapper | Serious | p14 | button, wrapping | Ship the button look as a directive usable in `hostDirectives` |
| U27 | Overriding `--gray-*` moves text but not page or card surfaces | Serious | p04 | neutrals, layer tokens | Emit layer paints from `--gray-*`, or expose a neutrals map |
| U28 | `npm install` gets 0.0.1, which the docs no longer describe | Serious | p12 | npm registry, Installation | Publish 0.1.0; show the documented version next to the command |
| U29 | No versioning promise; the changelog is by date with no versions | Serious | p12 | Changelog page, README | Version each changelog group, mark breaking changes, add a policy |
| U30 | No browser support statement anywhere | Serious | p12 | Installation, README | List tested browsers and fallbacks |
| U31 | A small app goes over Angular's default bundle budget; three builds failed the 1 MB error budget | Moderate | p01, p02, p04, p05, p06, p07, p08, p10, p11, p13, p14 | package size, Installation | State expected size on Installation; trim shared pulls |
| U32 | `undefined` as "empty" on select and date picker breaks signal forms, which want `null` | Moderate | p01, p02, p14 | select, date picker guides | Tell users to use `null` with signal forms, or accept `null` |
| U33 | The table sorts only the rows it is given, so sorted paging is wrong, and the guide does not say who sorts | Moderate | p02, p11, p12 | table, pagination | Add an external sort mode, show `RubySort`, add a paging recipe |
| U34 | Translated `aria-label` needs a different binding per component; `[attr.aria-label]` fails on icon buttons | Moderate | p13, p02, p10, p07 | icon button, combobox, date range picker, time field | One `aria-label` input everywhere; document the binding |
| U35 | Date picker and multi-select never show or announce an invalid state | Moderate | p02 | date picker, multi-select | Read invalid and touched in the shared form base |
| U36 | The date picker ignores its form field label and is named "Pick a date" | Moderate | p11 | date picker | Take `aria-labelledby` from the form field |
| U37 | Multi-select, tag input and date picker do not fill their form field and sit 3px off | Moderate | p11 | multi-select, tag input, date picker | Make controls full width inside form fields; fix the baseline gap |
| U38 | `Validators.required` is not exposed as `aria-required` and there is no required marker | Moderate | p05 | form field | Reflect required; document required and optional marking |
| U39 | Continue on an invalid linear step fails silently, then fires seven live regions at once | Moderate | p05 | stepper, form field | Focus the first invalid control or emit an event; quiet per-field live regions |
| U40 | A `linear` stepper ignores `[(selectedIndex)]` set from code with no message | Moderate | p01 | stepper | Write the refused index back; document the order |
| U41 | Stepper Back and Continue do not mirror in RTL | Moderate | p05 | stepper | Use logical properties for the controls row |
| U42 | No way to show a server error's own message under a field | Moderate | p01 | form field, `rubyError` | Render the error's `message` when `rubyError` is empty, and document a server-error pattern |
| U43 | The date range picker cannot join a form | Moderate | p02 | date range picker | Accept `{ start, end }` as a form control |
| U44 | The table hides its column labels while loading, against its guide | Moderate | p02 | table | Keep header text while loading, or fix the guide |
| U45 | The dialog trigger lacks `closeOnEscape`, an opened event and a width variable | Moderate | p02 | dialog | Pass through `closeOnEscape`, add an opened output and `--ruby-dialog-width` |
| U46 | The dialog Quick start binds `pencil` but imports `rubyPencil` | Moderate | p06 | `dialog-and-alert-dialog.md` | Declare `readonly pencil = rubyPencil` |
| U47 | On a phone a toast covers the bottom of open sheets | Moderate | p10 | toast, date picker sheet, command menu sheet | Lift or offset the toast stack while a sheet is open |
| U48 | Touch targets stop at 40px; tabs, time segments and inputs do not grow | Moderate | p07 | tabs, time field, field, date picker | Apply the touch target to all controls; consider 44px on coarse pointers |
| U49 | No bottom navigation; the dock hides labels until hover | Moderate | p07 | dock, tabs, catalog | Add a bottom navigation pattern and a "Which one?" row |
| U50 | No docs on viewport setup, safe areas or the on-screen keyboard | Moderate | p07 | Installation, docs | Add a phone setup section |
| U51 | Breadcrumb links reload the whole Angular app | Moderate | p11 | breadcrumbs | Accept a router path or a cancelable `(navigate)` |
| U52 | Stacked bars gray out every category but the focused one | Moderate | p08 | bar chart | Keep series colors in stacked layout |
| U53 | Charts lose 34px in empty and error states, so the page jumps | Moderate | p08 | chart frame | Reserve the legend row |
| U54 | Chart values cannot be `null`, so a partial period plots as a drop | Moderate | p08 | charts | Accept `number \| null` and draw a gap |
| U55 | The last x axis label collides with its neighbour | Moderate | p08 | bar chart axis | Drop the regular tick that collides with the forced last label |
| U56 | Virtual list rows shrink to content width | Moderate | p08 | virtual list | Stretch the projected row; note it in the guide |
| U57 | Content behind `rubyInView` and footer columns stay invisible until scrolled to | Moderate | p09 | `rubyInView`, site footer | Hide only once JS runs; show under print and reduced motion |
| U58 | Timeline relative times are frozen at prerender time | Moderate | p09 | timeline | Render absolute dates on the server |
| U59 | No server rendering or font preload guidance | Moderate | p09 | docs, Installation | Add a server rendering page and preload list |
| U60 | `--density` scales controls but not card, dialog or panel padding | Moderate | p04 | density | Multiply paddings by `--density` |
| U61 | No theme-level default speed; `setSpeed()` overwrites the user's choice | Moderate | p04 | `RubyMotion` | `provideRubyMotion({ defaultSpeed })` below user and reduced motion |
| U62 | The tab panel has no padding knob; content hits a large radius | Moderate | p04 | tabs | Add `--ruby-tabs-panel-padding` |
| U63 | `--r-card` does not reach tabs or toast; `--r-tip`, `--smooth`, `--weight`, `--depth` missing from restyling | Moderate | p04 | tabs, toast card, `restyling.md` | Derive the radii; complete the token table |
| U64 | No doc says anything about RTL or locale | Moderate | p13 | docs | Add an RTL and locale page |
| U65 | Previous and next arrows keep LTR glyphs in RTL | Moderate | p13 | pagination, carousel, calendar | One shared rule for directional icons |
| U66 | Range slider "minimum", "maximum" and carousel role descriptions cannot be translated | Moderate | p13 | range slider, carousel, `RubyLabels` | Add label keys |
| U67 | Calendar days and page numbers stay Latin while titles use the locale's digits | Moderate | p13 | range calendar, pagination | Format with `Intl.NumberFormat` |
| U68 | Submenus open to the right in RTL | Moderate | p13 | submenu | Default to the inline end |
| U69 | API tables leave `(send)` untyped and never show `[rating]` plus `(ratingChange)` | Moderate | p06 | prompt composer, message guides | Resolve primitive outputs to their type; show the split form |
| U70 | Stored-history reasoning reads "Thought for 0s" | Moderate | p06 | reasoning | Hide an unmeasured duration; add `seconds` to the pattern |
| U71 | Copy for AI drops guide frontmatter, and `docs/api.md` is not served | Moderate | p06 | Copy for AI, docs | Keep frontmatter; publish an `llms.txt` |
| U72 | Experimental entry points ship next to core with no marker | Moderate | p12 | package exports, catalog | Stability column and `@experimental` tag |
| U73 | No current accessibility or test claim to cite | Moderate | p12 | docs/README.md, `a11y-audit.md` | Add a short quality section |
| U74 | `RubyLayer`'s required input blocks use as a host directive | Moderate | p14 | layer | Default `rubyLayer` to −1 |
| U75 | No recipe for a custom float; `RubyButton` exposes no element | Moderate | p14 | popover, button, `originFrom` | Add a custom float pattern; expose `el` |
| U76 | The SCSS mixins ship but are undocumented and not in `exports` | Moderate | p14 | `styles/` | Document them; add `./styles/*` |
| U77 | `motion.md` names helpers the package does not export | Moderate | p14 | `motion.md` | Export them or mark internal; write `RubyMotion.ms()` |
| U78 | Docs send package users to repo source paths | Minor | p04, p05, p13, p14 | `restyling.md`, `labels.md` | Use package paths or type names |
| U79 | `@angular/router` (69 KB) lands in apps with no routes | Minor | p02, p07 | package entry points | Keep router imports out of non-navigation entry points |
| U80 | The same idea has four input names (`heading`, `text`, `title`) | Minor | p07 | empty state, section, toast card, toaster | Pick one name, alias the rest |
| U81 | The multi-select guide says both "works with forms" and "Not a form control" | Minor | p02 | `multi-select.md` | Delete the wrong line |
| U82 | Table column keys are `string` and cell rows are `any` | Minor | p02 | table types | `keyof T` keys and a template context guard |
| U83 | A stacked table on phones has no sort and loose cell alignment | Minor | p02 | table `narrow="stack"` | Show a sort select above stacked tables |
| U84 | Table column widths jump after a sort or delete | Minor | p02 | table | Column `width` or fixed layout after first render |
| U85 | Date range presets are fixed and include future ranges; no `min` or `max` | Minor | p02 | date range picker | `presets`, `min`, `max` inputs |
| U86 | A form field with error lines is 6px taller than one without | Minor | p01 | form field | Drop the gap while no message shows |
| U87 | Clicking the dot between OTP groups does not focus the input | Minor | p01 | OTP | Focus the input from the separator |
| U88 | File upload API table says `accept: string[]`, examples pass a string | Minor | p01 | `file-upload.md` | Show the real type |
| U89 | Moving to the next step announces nothing | Minor | p05 | stepper | Live caption or focus option |
| U90 | The guide's `<footer rubyDialogActions>` becomes a page landmark | Minor | p05 | dialog guide | Use a `div`, or a group role |
| U91 | `tone="danger"` does not make an alert dialog | Minor | p11 | dialog | Default to `alertdialog` for danger, or show it in the Quick start |
| U92 | Opening a drawer or dialog from code is undocumented | Minor | p07 | drawer, dialog guides | Add an "Open from code" pattern |
| U93 | The combobox guide omits `emptyText` | Minor | p05 | `combobox.md` | List every input in the table |
| U94 | Chip remove buttons are all named "Remove" by default | Minor | p10 | chip | Default to "Remove" plus the chip text |
| U95 | Buttons in sidebar slots do not close the phone drawer, undocumented | Minor | p06 | sidebar | One Gotchas line, or a close directive |
| U96 | A settings row with a segmented control wraps in a 440px dialog (unconfirmed if intended) | Minor | p06 | settings row | Keep short controls inline or document the rule |
| U97 | Compact appearance settings in a settings section become a card in a card | Minor | p06 | appearance settings | Add a pattern for settings screens |
| U98 | Copy for AI on `/prompt-composer` puts the model picker guide first and omits thread | Minor | p06 | Copy for AI | Page's own component first; include required parents |
| U99 | Chart `format` applies to the axis only sometimes | Minor | p08 | line and area chart | Always use `format` for ticks |
| U100 | The sparkline keeps a 343px minimum width and causes sideways scroll at 390 | Minor | p08 | sparkline | `min-width: 0` on the host |
| U101 | The sparkline defaults to accent red | Minor | p08 | sparkline | Neutral default or a `tone` input |
| U102 | Chart classes expose internal members in their types | Minor | p08 | charts types | Mark them protected or internal |
| U103 | The "Which one?" tables have no chart rows; how dark mode is chosen is not on Installation | Minor | p08, p05, p11 | catalog, Installation | Add chart rows and one theme paragraph |
| U104 | The footer brand slot renders as a blue underlined link | Minor | p09 | site footer | Reset the brand slot's link style |
| U105 | Stored speed and theme apply only after hydration (unconfirmed visually) | Minor | p09 | `RubyMotion`, theme | Document an inline pre-paint script |
| U106 | The package is 21 MB with a 6.3 MB icons chunk | Minor | p12 | package | Say in icons docs that icons tree-shake |
| U107 | Toast `bottom-end` stays physical in RTL; drawer `right` opens on the left | Minor | p13 | toast, drawer | Logical toast placement; drawer `start`/`end` |
| U108 | Time field shows `30 : 15` in RTL and arrow keys follow DOM order | Minor | p13 | time field | Isolate the segment group as LTR |
| U109 | The sliding indicator Quick start gives a square thumb | Minor | p14 | `sliding-indicator.md` | Add the radius line |
| U110 | The indicator guide asks for roving focus but names no import | Minor | p14 | sliding indicator, hover zone | Add the ng-primitives import |
| U111 | `RubyFormControl` is exported but documented only in `decisions.md` | Minor | p14 | select, form base | Add a wrapping paragraph |
| U112 | The notch pattern does not say where the corner button goes | Minor | p14 | `shape.md` | Add the button CSS |
| U113 | A guessed showcase URL silently shows the homepage instead of a 404 | Minor | p03 (partial) | showcase routing | Show a not-found page |
| U114 | "shadcn" never appears in the docs and "Sonner" only in `references.md` | Minor | p03 (partial) | catalog | Add the familiar names as search aliases |

## Findings

### Package and build

#### U01 Sidebar apps fail to build (Critical)
- Ids: p03-shadcn session log 21:45 (partial report, called p03-shadcn-01 there), p06-ai-coder-05, p12-tech-lead-12, p13-rtl-i18n-04. Also d02 (see `docs-audit.md`).
- Steps: import `RubySidebarImports` as the sidebar guide shows, run `ng build`.
- Happened: `NG3004: Unable to import symbol RubyTooltipTrigger. The symbol is not exported from .../reazndev-ruby-ui-navigation.d.ts`. The error points at line 1 of the app file. `RubySidebarItem` uses the tooltip trigger as a host directive and the entry point does not re-export it. p03 lost 6 minutes and 3 builds pinning it down; p06 and p13 patched their own `node_modules`; p12 counts it as an adoption blocker.
- Evidence: `p03-shadcn/repro-sidebar-ng3004.log`, `p06-ai-coder/build1.log`, `build2.log` (after patch), `p12-tech-lead/sidebar-build.txt`.

#### Package size

| # | Sev | What the user did and what happened | Ids | Evidence |
| --- | --- | --- | --- | --- |
| U16 | Serious | Built a six-route app with every page lazy. Removing only `provideRubyToaster()` dropped initial JS from 602 KB to 344 KB raw: the provider pulls 134 KB of ruby-ui, 82 KB of ng-primitives, 26 KB of CDK and all of `@angular/forms` into `main`. | p12-tech-lead-06 | `p12-tech-lead/build.txt`, `bundle-breakdown.txt` |
| U17 | Serious | Used `ruby-site-footer`. Its built-in appearance controls pull slider, form base and `@angular/forms`: 582 KB with the footer, 489 KB without. The guide says the controls are not configurable. | p09-marketing-04 | `p09-marketing/bundle-breakdown.txt`, `browser-stats.json` |
| U31 | Moderate | Ran `ng build` with `ng new` defaults. Every persona that reported it saw the 500 KB warning (572 KB to 989 KB initial). p02, p11 and p13 failed the 1 MB error budget and raised it. Nothing on Installation says what to expect. p01 measured 280 KB ruby-ui and 146 KB ng-primitives. | p01-junior-09, p02-enterprise-13, p04-themer-10, p06-ai-coder-06, p08-dataviz-12, p10-indie-07, p11-crud-backend-08, p14-extender-09; logs of p05 (765 KB), p07 (812 KB), p13 (1.00 MB) | `p01-junior/build.log`, `p02-enterprise/build-2.log`, `bundle-breakdown.txt`, `p07-mobile/bundle.txt` |
| U79 | Minor | Apps with no routes still carry `@angular/router` (69 KB) through a ruby-ui entry point. | p02-enterprise-13, p07-mobile-08 | `p02-enterprise/bundle-breakdown.txt`, `p07-mobile/bundle.txt` |
| U106 | Minor | The installed package is 21 MB; the icons chunk is 6.3 MB. Only 28.7 KB of icons reached the bundle, but a reviewer will ask. | p12-tech-lead-05 | session log |

### Global styles and theming

#### U06 The page itself stays unstyled (Serious, 10 personas)
- Ids: p01-junior-02, p02-enterprise-02, p05-a11y-06, p06-ai-coder-07, p07-mobile-03, p08-dataviz-01, p09-marketing-05, p10-indie-02, p11-crud-backend (setup note), p12-tech-lead-08.
- Steps: follow Installation exactly: one `@use '@reazndev/ruby-ui/styles/ruby';` line, which the page says loads "the theme, fonts and motion settings".
- Happened: `body` computes to Times New Roman with a transparent background: white in light, the browser's dark canvas in dark. Components that set their own font are fine, but text that inherits turns serif, including library text: toasts (p02), the stepper caption (p01, p05), inline alert and description list (p05), card headers, chart "No data" and error lines, sliding numbers (p08), block prices, quotes, ledes and footer links (p09). Users found `--page`, `--fg` and `--font` in `design.md` or the package SCSS after 4 to 10 minutes. It also skews tooling: axe reported 17 false dark-mode contrast failures because no background is painted (p05).
- Evidence: `p01-junior/flow-light-1280-8-profile.png`, `p02-enterprise/light-1280-12-toast-done.png`, `p05-a11y/p7-base.cjs`, `p06-ai-coder/shots/light-1280-1-thread.png`, `p08-dataviz/probe.cjs`, `p09-marketing/final/check2.json`, `p10-indie/pass1-light-1280.png`, `p12-tech-lead/before-page-fix/`.

#### U07 Brand override lost in system dark (Serious)
- Ids: p04-themer-01, p12-tech-lead-09 (part b).
- Steps: set `--ruby-100` to `--ruby-1000` on a class or on `:root`, as `restyling.md` says; OS in dark mode.
- Happened: light is rebranded, dark stays ruby. The dark block `:root:not([data-theme='light'])` has specificity (0,2,0) and beats a class or `:root`. `:root.theme-x` after the library `@use` works, undocumented.
- Evidence: `p04-themer/shots/enterprise-dark-1280.json`, `shots-v2/enterprise-dark-1280.json`, `p12-tech-lead/root-teal-button-dark-zoom.png`.

#### U08 Undocumented brand tokens leave red behind (Serious)
- Ids: p04-themer-02, p04-themer-03, p12-tech-lead-09 (part a).
- Happened: dark `--accent-fg` mixes `--ruby-bright`, so links, radio dots and selection stay red. The primary button paints from `--ruby-deep` and `--pri-ink` (an RGB triplet), giving a red rim, red lower gradient and red shadow on a blue or teal button. None of the three is in `restyling.md`; p04 found them in DevTools.
- Evidence: `p04-themer/shots2/enterprise-xdark-1280.json`, `probe-ink.out`, `probe-primary.out`, `p12-tech-lead/branded-button-light-zoom.png`.

#### U27 Neutrals cannot be rebranded (Serious)
- Ids: p04-themer-04.
- Happened: overriding `--gray-*` moved text to slate, but `--page` and `--n1-top` stayed warm hex values generated by `tools/tokens/layers.js`, which a package user cannot run. Result: slate text on beige.
- Evidence: `p04-themer/probe-neutrals.out`.

| # | Sev | What the user did and what happened | Ids | Evidence |
| --- | --- | --- | --- | --- |
| U60 | Moderate | `--density: .82` and `1.15` changed control heights but not card padding, dialog padding or tab panel inset. | p04-themer-05 | `p04-themer/shots-v2/enterprise-light-1280-page.png` |
| U61 | Moderate | Wanted a per-brand default speed. Only `setSpeed()` exists; it persists `ru-speed` and beats reduced motion. CSS `--speed` changes CSS but not `RubyMotion.ms()` (drift unconfirmed visually). | p04-themer-06 | `p04-themer/probe-motion.out` |
| U62 | Moderate | With `--ruby-tabs-radius: 32px`, panel content sits about 10px from the curve; no panel padding knob. | p04-themer-07 | `p04-themer/zoom-playful-light-tabs.png` |
| U63 | Moderate | `--r-card` did not reach tabs (capped at 18px) or toast cards (fixed 24px); `--r-tip`, `--smooth`, `--weight`, `--depth` are missing from `restyling.md`. | p04-themer-08 | `p04-themer/shots/enterprise-light-1280-toast.png` |
| U78 | Minor | `restyling.md` points to `projects/ui/styles/_tokens.scss`, `labels.md` to `projects/ui/src/lib/services/labels.ts`. Package users found the files by grepping hashed type files. | p04-themer-09, p05-a11y-09, p13-rtl-i18n-02, p14-extender-04 | `docs/restyling.md`, `docs/labels.md` |

### Server rendering

#### U03 Prerendered pages lose their content (Critical)
- Ids: p09-marketing-01, p09-marketing-02.
- Steps: `ng new --ssr`, shell with `rubyButton` links and `ruby-site-footer`, four lazy routes, `ng build`.
- Happened: the build reports success but logs `Cannot set properties of undefined (setting 'speed')` per route (`RubyMotion` writes `documentElement.dataset`). All four HTML files have an empty router outlet and empty footer columns. After shimming `dataset`, `cancelAnimationFrame` (RubyIcon) and `MutationObserver` (`RubyAnimateHeight` in the form field constructor) break next and the build exits 2 on `/contact`. Four shims were needed in total.
- Evidence: `p09-marketing/build-1.log`, `build-dev.log`, `build-prod.log`, `build-shim.log`, `build-shim3.log`.

#### U18 Icons empty on the server (Serious)
- Ids: p09-marketing-03.
- Happened: 8 errors `svg2.children is not iterable`; the HTML holds `<path>` with no `d`, so every icon pops in at hydration.
- Evidence: `p09-marketing/build-shim2.log`, `build-prod-shim.log`.

| # | Sev | What the user did and what happened | Ids | Evidence |
| --- | --- | --- | --- | --- |
| U57 | Moderate | Full-page capture after load: quotes, pricing, CTA (about 1300px) and footer columns blank until scrolled. Text is in the server HTML; previews and print show an empty page. | p09-marketing-06 | `p09-marketing/final/landing-light-1280.png` vs `-scrolled.png` |
| U58 | Moderate | Prerendered `/changelog` holds "last wk.", "3mo ago". Client rewrite after hydration not confirmed. | p09-marketing-08 | `apps/p09-marketing/dist/.../changelog/index.html` |
| U59 | Moderate | No user doc mentions SSR, hydration or font preload; the only SSR mention is an open question in `decisions.md`. 13 font files ship with no preload hint. | p09-marketing-10 | `p09-marketing/install.txt` |
| U105 | Minor | Every page ships `data-speed="2"` and no `data-theme`; a stored choice applies after hydration. No flash captured. | p09-marketing-09 | `p09-marketing/final/check2.json` |

### Overlays

#### U04 Menu stays above its dialog (Critical)
- Ids: p02-enterprise-01.
- Steps: row menu with Edit and Delete items carrying `[rubyDialogTrigger]`, as `menu.md` describes.
- Happened: the menu (z-index 40) stays sharp and clickable over the scrim and dialog (30). At 390 it covers the confirm's footer; Playwright timed out clicking Delete. The edit dialog has the menu over its Role field.
- Evidence: `p02-enterprise/light-390-10-confirm.png`, `dark-390-08-edit-errors.png`, `light-390.out`.

#### U09 Context menu off screen on phones (Serious)
- Ids: p07-mobile-04, p10-indie-04.
- Happened: opened at a row's centre at 390, the menu spans x 197 to 421 and cuts Edit, Archive, Delete (p07). From a card in the first column it ends at x 393 (p10).
- Evidence: `p07-mobile/light-390-contextmenu.png`, `scripts/probe2.cjs`, `p10-indie/context-dark-390.png`.

#### U15 Drawer crashes with a dialog title (Serious)
- Ids: p07-mobile-01.
- Happened: `<h2 rubyDialogTitle>` inside `ruby-drawer`, as the guide advises; the trigger does nothing. Production shows NG0201; dev says "No provider found for InjectionToken Primitive: NgpDialog". 20 minutes to bisect.
- Evidence: `p07-mobile/scripts/errs.cjs`.

#### U23 FAB cannot be moved (Serious)
- Ids: p07-mobile-02.
- Happened: the guide says override `.ruby-fab`; a component class loses to `.ruby-fab.ruby-btn` on order. The FAB overlaps a bottom bar by 34px and taps on "Settings" open the sheet. The default offset ignores safe areas. `.fab.ruby-fab` works.
- Evidence: `p07-mobile/scripts/fab.cjs`.

| # | Sev | What the user did and what happened | Ids | Evidence |
| --- | --- | --- | --- | --- |
| U45 | Moderate | Built an edit dialog. No `closeOnEscape` (the wrapped ng-primitives trigger has one), no opened event, fixed 440px width with no variable. Passing a row needed a nested `ng-template`. | p02-enterprise-10 | `p02-enterprise/probe.cjs`, `reazndev-ruby-ui-overlays.d.ts` 368 to 394 |
| U46 | Moderate | The Quick start imports `rubyPencil` but binds `[icon]="pencil"`; copied as is, it fails. | p06-ai-coder-03 | `p06-ai-coder/copy-for-ai/dialog.md` |
| U47 | Moderate | At 390 a toast covers the date picker's last week row and the command menu footer. | p10-indie-03 | `p10-indie/date-light-390.png`, `command-dark-390.png` |
| U90 | Minor | `<footer rubyDialogActions>` from the guide maps to `contentinfo` outside `main`. | p05-a11y-08 | `p05-a11y/p6-states.txt` |
| U91 | Minor | `tone="danger"` kept `role="dialog"` and outside click still closed it. | p11-crud-backend-09 | `p11-crud-backend/delete-dialog.png` |
| U92 | Minor | Opening the sheet from a menu item needed `NgpDialogManager.open()` with `TemplateRef<NgpDialogContext>`, learned from a type error. | p07-mobile-10 | `apps/p07-mobile/src/app/app.ts` |

### Forms

#### U02 Escape that closes a select discards the form (Critical)
- Ids: p11-crud-backend-01. Also m02 (code review, see `security-and-usage-review.md`): a usage test and a code review found the same bug independently.
- Steps: edit a product name, open the Status select, Escape, open it again, Escape.
- Happened: the first Escape closed the list and armed "Discard changes?"; the second discarded the form and hid the save bar. With the multi-select the second Escape did not discard, so it depends on the control.
- Evidence: `p11-crud-backend/escape-discard-2.png`, `scripts/probe3b.cjs`.

#### U10 Template-driven forms undocumented (Serious)
- Ids: p11-crud-backend-03, p11-crud-backend-10.
- Happened: `ngModel` appears only in listbox, radio-group and time-field guides; form-field lists reactive and signal forms only; every Quick start uses `signal()`. Everything works with `ngModel` and plain properties, but p11 learned it only by trying each control.
- Evidence: `grep -il ngmodel docs/components/*.md`, `apps/p11-crud-backend/src/app/product-edit.html`.

#### U11 Hidden errors read as field descriptions (Serious)
- Ids: p05-a11y-01.
- Happened: every untouched input's `aria-describedby` already points at its `visibility: hidden` error lines, so the computed description is "Vorname eingeben." with `invalid` false. "A fresh form stays quiet" holds only visually. Read from Chrome's accessibility tree, not a real screen reader.
- Evidence: `p05-a11y/p3-err.cjs`, `p2-ref.cjs`.

#### U12 Error summary cannot focus composite controls (Serious)
- Ids: p05-a11y-03.
- Happened: `id` on `<ruby-combobox>` stays on the host (input gets `ngp-combobox-input-0`); on `<ruby-number-field>` it lands on an unnamed group. No `focus()` on either. Summary links leave focus on themselves.
- Evidence: `p05-a11y/p4-flow.txt`, `p5-steps.txt`.

#### U13 Number field clamps instead of validating (Serious)
- Ids: p11-crud-backend-02.
- Happened: with `[min]="0" [max]="10000"`, `-5` is dropped (model `null`) and `20000` becomes 10000 with no message. `rubyError="min"` and `"max"` never show. Reactive forms not confirmed.
- Evidence: `p11-crud-backend/scripts/probe2.cjs`.

#### U14 Form field Quick start validates nothing (Serious)
- Ids: p01-junior-01.
- Happened: copied as written, `formControlName="email"` with no `ReactiveFormsModule` or `[formGroup]`. Builds with no warning; typing "abc" shows no error.
- Evidence: `p01-junior/s1-dead-formcontrolname.png`, `s1.cjs`.

| # | Sev | What the user did and what happened | Ids | Evidence |
| --- | --- | --- | --- | --- |
| U32 | Moderate | Followed `select.md` ("`signal<T \| undefined>`") in a signal form model. Nine errors (p02) or two (p01), none naming the select. `null` or `''` compiled. p14's select wrapper had to map `''` to `undefined`. | p01-junior-05, p02-enterprise-06, p14-extender-08 | `p01-junior/serve.log` 19 to 50, `p02-enterprise/build-signal-forms.log` |
| U35 | Moderate | Required date picker and multi-select: error text shows, but no red edge and no `aria-invalid`; `ruby-select` does both. | p02-enterprise-05 | `p02-enterprise/light-1280-08-edit-errors.png`, `forms.out` |
| U36 | Moderate | Date picker in a form field is named "Pick a date" or by its date, not by `rubyLabel`. | p11-crud-backend-04 | `p11-crud-backend/scripts/aria.cjs` |
| U37 | Moderate | In a 640px column the multi-select is 300px and tag input 320px; the date picker host is 312px with a 220px button and sits 3px low. | p11-crud-backend-05 | `p11-crud-backend/edit-light-1280.png`, `scripts/measure.cjs` |
| U38 | Moderate | `Validators.required` controls report `required: false`; no visual marker; docs silent. | p05-a11y-02 | `p05-a11y/p3-err.cjs` |
| U42 | Moderate | Returned `{ kind: 'server', message }` from `submit()`. `rubyError="server"` works but ignores the message, which must be typed again. | p01-junior-08 | `p01-junior/flow-dark-1280-5-server-error.png` |
| U43 | Moderate | Wanted "Created between" in a `FormGroup`. The range picker has only `[(start)]` and `[(end)]`. | p02-enterprise-04 | `reazndev-ruby-ui-pickers.d.ts` line 849 |
| U81 | Minor | `multi-select.md` says it works with forms and "Not a form control". It is a value accessor. | p02-enterprise-07 | `docs/components/multi-select.md` |
| U85 | Minor | Range presets always include "Next 2 weeks"; no input to change them, no `min` or `max`. | p02-enterprise-15 | `p02-enterprise/light-1280-14-daterange.png` |
| U86 | Minor | A field with a `rubyError` is 60.9px, one without 54.9px; stacked gaps look uneven. | p01-junior-07 | `p01-junior/s7.cjs` |
| U87 | Minor | Clicking the OTP separator leaves focus on `body`; typed digits go nowhere. | p01-junior-04 | `p01-junior/s5.cjs` |
| U88 | Minor | API table shows `accept: string[]`; examples and Gotchas pass a string. | p01-junior-06 | `docs/components/file-upload.md` |
| U93 | Minor | `RubyCombobox` has no input for the empty-list text; `emptyText` exists only on `RubyAutocomplete`. The tester's claim that the combobox has it undocumented did not hold up in the built types. | p05-a11y-09 (corrected in the final pass) | `docs/components/combobox.md` |
| U111 | Minor | `RubyFormControl` is exported from `/pickers` and `/choice` but only `decisions.md` mentions it. | p14-extender-08 | `apps/p14-extender/src/app/ds/select.ts` |

### Stepper

| # | Sev | What the user did and what happened | Ids | Evidence |
| --- | --- | --- | --- | --- |
| U39 | Moderate | Pressed Continue on an untouched linear step. Focus stays, nothing explains, then seven `aria-live` errors queue at once with no field names. | p05-a11y-04 | `p05-a11y/p5-steps.txt`, `flow-01-after-weiter-invalid.png` |
| U40 | Moderate | `linear` with `[(selectedIndex)]`; set the signal to 1 after a server call. The signal reads 1, the screen stays on step 1, no message. Removing `linear` fixed it. | p01-junior-03 | `p01-junior/s2.cjs`, `s2-stuck-on-step1.png` |
| U41 | Moderate | Under `dir="rtl"` the Continue button stays on the right. | p05-a11y-07 | `p05-a11y/rtl-light-1280.png` |
| U89 | Minor | Step change: focus stays on Continue; the caption is a plain paragraph, so nothing is announced. | p05-a11y-05 | `p05-a11y/p5-steps.txt`, `p1-tree.txt` |

### Table and lists

| # | Sev | What the user did and what happened | Ids | Evidence |
| --- | --- | --- | --- | --- |
| U24 | Serious | One `ruby-sortable-list` per kanban column; dragging sideways stays locked to the column. The API has only `[(items)]`, `look`, `label`. | p10-indie-01 | `p10-indie/drag-cross-light-1280.png`, `drag.cjs` |
| U33 | Moderate | Paged list with `[(sort)]`: the table sorts only the 10 rows it has (page 1 shows €40.05 first while €164 is on page 5). No external sort mode; `RubySort` shape (`dir`, not `direction`) not shown. | p02-enterprise-08, p11-crud-backend-07, p12-tech-lead-07 | `p11-crud-backend/scripts/probe4.cjs`, `docs/components/table.md` |
| U44 | Moderate | `[loading]` with no rows hides every column label and sort button; the guide says they stay. | p02-enterprise-03 | `p02-enterprise/light-1280-01-loading.png` |
| U56 | Moderate | A grid row inside `rubyVirtualItem` is 559px in a 1204px list because the wrapper is `display: flex`. | p08-dataviz-03 | `p08-dataviz/probe.cjs` |
| U82 | Minor | `{ key: 'emial' }` and `row.stauts` compile under `strictTemplates`. | p02-enterprise-09 | `reazndev-ruby-ui-data.d.ts` 222 to 262 |
| U83 | Minor | `narrow="stack"` at 390: no way to sort; status dot apart from its word. | p02-enterprise-11 | `p02-enterprise/light-390-04-selected.png` |
| U84 | Minor | Columns moved about 22px after a sort and after a delete. | p02-enterprise-12 | `p02-enterprise/light-1280-02-ready.png` vs `-04-selected.png` |

### Charts

| # | Sev | What the user did and what happened | Ids | Evidence |
| --- | --- | --- | --- | --- |
| U52 | Moderate | Stacked signups by plan: 29 of 30 stacks gray; the split cannot be read without hovering. Intended per the guide, wrong for stacks. | p08-dataviz-02 | `p08-dataviz/live-light-1280.png`, `week-light-1280.png` |
| U53 | Moderate | Line chart 274px ready, 240px empty or error; the table below jumps 34px. | p08-dataviz-05 | `p08-dataviz/probe.cjs` |
| U54 | Moderate | A partial last week plots as a drop; `values` cannot hold `null`. | p08-dataviz-06 | `p08-dataviz/week-light-1280.png` |
| U55 | Moderate | 30 daily labels: "Dec 12Dec 17" touch at 1280 and overlap at 390. | p08-dataviz-04 | `p08-dataviz/live-light-390.png` |
| U99 | Minor | Compact `format`: daily axis reads 5,000 while the tooltip reads 4.7K; weekly axis reads 40K. | p08-dataviz-07 | `p08-dataviz/line-hover-light.png` |
| U100 | Minor | Sparkline at `width: 100%` in a grid keeps 343px min width; 9px sideways scroll at 390. Root cause unconfirmed. | p08-dataviz-08 | `p08-dataviz/overflow.cjs` |
| U101 | Minor | Revenue going up is drawn in red (documented accent default). | p08-dataviz-09 | `p08-dataviz/live-light-1280.png` |
| U102 | Minor | `size`, `seen`, `plot`, `fmt`, `bones` and more show in autocomplete. | p08-dataviz-10 | charts `.d.ts` |
| U103 | Minor | "Which one?" has no chart rows; dark mode selection is only in `design.md` and the toggle guide (p05 and p11 found it in compiled CSS). | p08-dataviz-11; p05-a11y and p11-crud-backend session logs | `docs/components/README.md` |

### Navigation and mobile

| # | Sev | What the user did and what happened | Ids | Evidence |
| --- | --- | --- | --- | --- |
| U48 | Moderate | Measured hit areas with a coarse pointer: buttons and switches about 40px; tabs 32px (guide says `--h-lg`), time segments 24px, inputs 32px, date picker trigger 37px (guide says 40). | p07-mobile-05 | `p07-mobile/scripts/hit.cjs` |
| U49 | Moderate | No bottom tab bar; the dock is "not for primary navigation" and shows labels on hover. Built one from pill tabs. | p07-mobile-06 | `p07-mobile/light-390-today.png` |
| U50 | Moderate | No user doc covers viewport meta, safe areas or the keyboard; `docs/research/night-2026-11-20/mobile-review.md` is an internal audit. | p07-mobile-07 | session log step 3 |
| U51 | Moderate | Crumb `href: '/products'` does a full page load and loses state; `(navigate)` is "not to route". | p11-crud-backend-06 | `p11-crud-backend/scripts/probe4.cjs` |
| U80 | Minor | `heading` on empty state failed: empty state takes `text`, section and toast card `heading`, toaster `title`. | p07-mobile-09 | session log step 6 |
| U95 | Minor | "New chat" in `rubySidebarTop` leaves the phone drawer open over the new chat. | p06-ai-coder-10 | `p06-ai-coder/scripts/shoot-stream.cjs` |

### Accessible names

| # | Sev | What the user did and what happened | Ids | Evidence |
| --- | --- | --- | --- | --- |
| U34 | Moderate | `[attr.aria-label]` on icon buttons fails with NG8008 (clear message, 1 attempt each). On combobox and date range picker it compiles but misses the input; time field has no input. A translated app must look up each component. | p13-rtl-i18n-03, p02-enterprise-14, p10-indie-06, p07-mobile session log step 6 | `p02-enterprise/build-1.log`, `p10-indie/build-1.log`, `apps/p13-rtl-i18n/src/app/shell.html` |
| U94 | Minor | Quick start chips announce every remove button as "Remove"; `removeLabel` is further down. | p10-indie-05 | `p10-indie/flow.cjs` |

### RTL and locale

#### U05 Arabic-Indic digits show zeros (Critical)
- Ids: p13-rtl-i18n-05. Also m04 (see `security-and-usage-review.md`).
- Steps: `LOCALE_ID` `ar-AE-u-nu-arab`, which is the default digit system for `ar-SA`, `ar-QA`, `ar-KW`, `ar-OM`, `ar-BH`, `ar-EG`.
- Happened: booking total `0'000,00 د.إ`, guests `0`, time `00 : 00`. Values and ARIA are right; each digit column holds a Latin strip without the Arabic-Indic digit.
- Evidence: `p13-rtl-i18n/shots/digits-sliding-ar-arab.png`, `digits-fields-ar-arab-settled.png`, `digits2.cjs`.

#### U19 Range slider (Serious)
- Ids: p13-rtl-i18n-06.
- Happened: under `dir="rtl"` the fill stays 10% to 40% from the left while the real thumbs sit mirrored. Clicking the invisible thumb jumped the low value from 300 to 2400; ArrowRight lowers the value while the picture moves the other way.
- Evidence: `p13-rtl-i18n/shots/crop-ar-1280-slider.png`, `slider-after-click-ar.png`, `keys.cjs`.

#### U20 Carousel (Serious)
- Ids: p13-rtl-i18n-07.
- Happened: Next updates index and dots; the track stays on slide 1. English works.
- Evidence: `p13-rtl-i18n/shots/c-after.png`, `c-en-after.png`, `interact.cjs`.

#### U21 Phone sidebar drawer (Serious)
- Ids: p13-rtl-i18n-13.
- Happened: at 390 in Arabic the trigger is top right, the panel slides in from the left edge. Breaks motion rule 1.
- Evidence: `p13-rtl-i18n/shots/phone-ar-sidebar-mid.png`, `phone.cjs`.

#### U22 Runtime direction switch (Serious)
- Ids: p13-rtl-i18n-09.
- Happened: setting `<html dir="rtl">` at runtime leaves CDK `Directionality` at `ltr`; ArrowLeft on step 1 wraps to step 3. A route-level `Directionality` provider fixes it. Menu, slider and calendar read the DOM and work either way, which hides the problem. `[dir]` wrapper not tested.
- Evidence: `p13-rtl-i18n/cdkdir.cjs`, `stepkeys.cjs`, `apps/p13-rtl-i18n/src/app/i18n/lang.ts`.

| # | Sev | What the user did and what happened | Ids | Evidence |
| --- | --- | --- | --- | --- |
| U64 | Moderate | Grep for `rtl`, `dir`, `Directionality` in user docs: no hits; physical words ("opens from the left", `right-start`) with no RTL note. | p13-rtl-i18n-01 | session log 00:28 |
| U65 | Moderate | Pagination, carousel and calendar arrows swap sides but keep LTR glyphs, so both point inward. Breadcrumb separators mirror. | p13-rtl-i18n-08 | `p13-rtl-i18n/shots/crop-ar-1280-pager.png`, `chev2.cjs` |
| U66 | Moderate | Thumbs named "... minimum" and "... maximum"; carousel `aria-roledescription` "carousel" and "slide"; no label keys. | p13-rtl-i18n-10 | `p13-rtl-i18n/english.cjs` |
| U67 | Moderate | Field and month title in Arabic-Indic digits, day grid and page numbers Latin. | p13-rtl-i18n-11 | `p13-rtl-i18n/shots/ar-arab-digits-calendar.png` |
| U68 | Moderate | With room on both sides the submenu opens right, back over the trigger. | p13-rtl-i18n-14 | `p13-rtl-i18n/shots/submenu-centered-ar.png` |
| U107 | Minor | Toast `bottom-end` stays bottom right; drawer `side="right"` opens left. | p13-rtl-i18n-12 | `p13-rtl-i18n/shots/i-ar-light-toast.png`, `i-ar-light-drawer.png` |
| U108 | Minor | `15:30` shows as `30 : 15`; ArrowRight moves focus left. Native Arabic segment order unconfirmed. | p13-rtl-i18n-15 | `p13-rtl-i18n/shots/crop-ar-1280-time.png` |

### AI components and Copy for AI

#### U25 Copy for AI hands over a stub (Serious)
- Ids: p06-ai-coder-01, p06-ai-coder-02.
- Happened: on `/chat` it copies 870 characters: install lines and a three-line `<ruby-thread>`. No guides, and not the 2.3 KB template and 9.4 KB TypeScript the page shows. On every component page the "Angular example" is a minimal stub, not the first example.
- Evidence: `p06-ai-coder/copy-for-ai/chat-chat.ai.md` vs `chat-chat.0.Template.txt`, `chat-chat.0.TypeScript.txt`.

| # | Sev | What the user did and what happened | Ids | Evidence |
| --- | --- | --- | --- | --- |
| U69 | Moderate | `(send)` listed as "outputs from primitive" with no type; `names($event)` undefined; `[(rating)]` inside `@for` needs `[rating]` and `(ratingChange)`, written nowhere. Guessed right. | p06-ai-coder-08 | `p06-ai-coder/copy-for-ai/prompt-composer.md` |
| U70 | Moderate | Stored history copied from the patterns reads "Thought for 0s". | p06-ai-coder-09 | `p06-ai-coder/shots/light-1280-2-reasoning-open.png` |
| U71 | Moderate | Copy for AI drops `classes`, `selectors`, `related` frontmatter; `docs/api.md` is the best LLM file but is not linked or copied. | p06-ai-coder-13 | `p06-ai-coder/copy-for-ai/*.md` |
| U96 | Minor | Segmented control in a settings row drops under its label in a 440px dialog. Unconfirmed whether intended. | p06-ai-coder-11 | `p06-ai-coder/shots/light-1280-8-settings.png` |
| U97 | Minor | `ruby-appearance-settings look="compact"` in a settings section is a card in a card. | p06-ai-coder-12 | same |
| U98 | Minor | `/prompt-composer` copy starts with the model picker guide and omits the thread guide. | p06-ai-coder-04 | `p06-ai-coder/copy-for-ai/prompt-composer.md` |

### Extending the library

#### U26 Wrapped button breaks triggers (Serious)
- Ids: p14-extender-01.
- Happened: `acme-button` (host `display: contents`) around `<button rubyButton>` with `[ngpPopoverTrigger]` on the wrapper: popup at x 0, y 8; `aria-expanded` on the unfocusable host. `RubyButton` is a component, so it cannot be a host directive.
- Evidence: `p14-extender/light-1280-popup-wrapped-trigger.png`, `probe.cjs`.

| # | Sev | What the user did and what happened | Ids | Evidence |
| --- | --- | --- | --- | --- |
| U74 | Moderate | `RubyLayer` in `hostDirectives` with `host: { rubyLayer: '1' }`: NG8008 at every use site. | p14-extender-02 | session log step 9 |
| U75 | Moderate | No custom float recipe; `#t` on `rubyButton` gives the component, not an element, so `originFrom` needed a DOM query. | p14-extender-03 | `p14-extender/light-1280-popup.png` |
| U76 | Moderate | `styles/_interactions.scss`, `_shape.scss`, `_text.scss` ship undocumented; `@use` works only because the CLI tolerates the missing `exports` entry. | p14-extender-04 | session log steps 5, 6 |
| U77 | Moderate | `swapContent`, `RubyFloatGlide`, `RUBY_STAGGER_BUDGET`, `staggerStep()` are in no `.d.ts`; `ms(base)` is a method on `RubyMotion`. | p14-extender-05 | `types/reazndev-ruby-ui.d.ts` |
| U109 | Minor | Quick start thumb computes `border-radius: 0px`. | p14-extender-06 | `p14-extender/probe.cjs` |
| U110 | Minor | "Use a roving focus group" with no import; arrow, Home and End written by hand. | p14-extender-07 | `apps/p14-extender/src/app/ds/filter-bar.ts` |
| U112 | Minor | Notch pattern leaves button size and placement to a guess (`var(--h-md)`, top right). | p14-extender-10 | `p14-extender/light-1280-full.png` |

### Project and adoption

| # | Sev | What the user did and what happened | Ids | Evidence |
| --- | --- | --- | --- | --- |
| U28 | Serious | Read the npm registry: `latest` is 0.0.1 (2026-12-01); docs describe 0.1.0. The Installation command gets the old `ru` prefix and no guide import compiles. Registry metadata only. | p12-tech-lead-10 | session log |
| U29 | Serious | Changelog grouped by date (Nov 20 to Dec 16), no versions, 10 `Removed` entries, a prefix rename without aliases. | p12-tech-lead-02 | `p12-tech-lead/changelog.txt` |
| U30 | Serious | No browser list in docs or package; no `browserslist`. | p12-tech-lead-03 | session log |
| U72 | Moderate | `./pixel`, `./effects`, `./showpiece`, `./signature`, `./gradient`, `./ai` sit beside core with no stability marker. | p12-tech-lead-04 | `apps/p12-tech-lead/node_modules/@reazndev/ruby-ui/package.json` |
| U73 | Moderate | Only overall a11y statement is `a11y-audit.md` dated 2026-11-20; no word on tests; `hover-expand-gallery.md` has no accessibility section. | p12-tech-lead-11 | session log |

### Other

| # | Sev | What the user did and what happened | Ids | Evidence |
| --- | --- | --- | --- | --- |
| U104 | Minor | `<a rubyFooterBrand>` from the Quick start renders blue, underlined, serif. | p09-marketing-07 | `p09-marketing/final/landing-light-1280-scrolled.png` |
| U113 | Minor | Typing `/install` or `/docs/installation` on the showcase shows the homepage. From a partial report. | p03-shadcn session log 21:27 | none |
| U114 | Minor | Found Sheet and Sonner only by searching summaries; "shadcn" is nowhere in the docs. From a partial report. | p03-shadcn session log 21:28 | none |

## What works well

| Area | What worked | Who |
| --- | --- | --- |
| Install | `npm i` of the tarball pulled CDK and ng-primitives as peers; README names peer versions; three-step Installation built on the first try | p01, p02, p03, p04, p05, p06, p07, p08, p09, p10, p11, p12, p14 |
| "Which one?" tables in `docs/components/README.md` | Picked every component by job in minutes; "the best thing I read tonight" | p02, p03, p05, p06, p07, p10, p11, p12 |
| Guide shape | Same Quick start, API, Options, Patterns, Gotchas layout; after two guides you know where to look | p03, p06, p04 |
| Quick starts | Compiled as written with correct import paths (blocks, effects, charts, AI components, table, dialog) | p06, p08, p09, p10, p12 |
| Icon names | Lucide names with a `ruby` prefix; 24 of 24 guesses existed | p03, p06 |
| Dark mode | Follows `prefers-color-scheme` with no setup, works before hydration | p02, p04, p07, p08, p09, p10, p11, p13 |
| Forms | `ngModel` on every control; signal forms with `[formField]`; `rubyError` per validator beats `mat-error`; help text swaps for the error without a jump; `resetForm` restores every control | p01, p02, p11 |
| Dialogs | Focus trap, initial focus on Cancel, Escape, focus return, `alertdialog` wiring | p02, p05, p11, p12 |
| Toaster | One-line `show()`, `promise()` for loading to result, `action` makes undo two lines | p01, p02, p10 |
| Charts | Legend toggles with `aria-pressed`, spoken summary, hidden data table, arrow keys; one `state` input; refetch dims instead of flashing | p08 |
| Phone behaviour | Drawer follows the finger and moves above the keyboard; date picker becomes a sheet; numeric keypad on time segments; FAB folds on scroll; text fades instead of "..." | p07, p10, p06 |
| Restyling | `--ruby-<component>-<knob>` names guessable; one-component overrides; `--font` reaches portaled overlays; stated restyling contract | p04, p12, p13 |
| Foundations | Shape, notch, layer, indicator and hover zone look native; tokens and speed carry over to custom components | p14 |
| Navigation and performance | Instant nav prefetch and keep-alive work as documented; CLS at most 0.007; icons tree-shake to about 26 KB | p09, p12 |
| Accessibility basics | Reduced motion sets Instant on its own; reflow clean at 320px and 200% zoom; light contrast clean in axe; required `aria-label` on icon buttons catches missing names | p05, p07, p10 |
| Labels and RTL | `provideRubyLabels` translated every string in the German checkout; most layout mirrors with only `dir="rtl"`; calendar handles Saturday-first and keys | p05, p13 |
| Table | Selection keeps rows across pages with a mixed header state; empty and error states project cleanly | p02 |

## Not covered

- p03-shadcn (partial): stopped at its first `ng build` on NG3004. Not tested: tabs, the settings forms (input, select, switch, radio group, checkbox), command menu on Cmd+K, dropdown with submenus, sheet, tooltips, popover date picker, alert dialog, sonner-style toasts, the light and dark screenshots, the shadcn-to-ruby-ui map, scorecard and time to first screen.
- Real screen readers: p05 read Chrome's computed accessibility tree; p04 tested neither keyboard nor screen readers.
- Unconfirmed in reports: CSS and JS speed drift (p04-06); timeline client rewrite after hydration (p09-08); theme or speed flash before hydration (p09-09); number field clamping under reactive forms (p11-02); sparkline overflow root cause (p08-08); settings row wrap intent (p06-11); `[dir]` wrapper for runtime RTL (p13-09).
- Not tried: semantic color tokens, easing and depth tokens (p04); `RubyFormControl` as a base and `RubyFuse` (p14); combobox keyboard and sidebar search in Arabic (p13); the showcase "Try your site's colors" demo with a real URL (p04); bundle share per library (p08, p10, p11, p14).
- Browsers other than Chromium and the showcase itself: see `showcase-qa.md`.

## Personas

| Id | Who | What they built | Time to first working screen | Verdict |
| --- | --- | --- | --- | --- |
| p01-junior | Junior, 8 months React, 2 weeks Angular | Three-step sign-up with OTP, avatar upload, toasts | 3 min to a button, 35 to a validated step, 75 to the whole flow | Signal forms worked; incomplete form Quick start and the unstyled page cost the most |
| p02-enterprise | Senior Angular developer from Material, strict TS | User admin: paged sortable table, row menu, edit and delete dialogs | 60 min to a running build, 90 to all working on desktop | Close to Material; menu over dialog blocks deleting on a phone, forms uneven |
| p03-shadcn (partial) | React developer who knows shadcn by heart | Port of a shadcn settings area, not finished | Not reached; stopped at NG3004 after about 22 min | Install and docs felt smooth until the sidebar broke the build |
| p04-themer | Agency design engineer | Dashboard rebranded twice (sharp blue, round green) | 25 min, then 35 more to fix dark mode | Per-component knobs are great; brand in dark, neutrals and default speed are out of reach |
| p05-a11y | Accessibility engineer | German four-step checkout with error summary | About 30 min | Dialog, radios, reduced motion solid; error handling needs three fixes |
| p06-ai-coder | Developer who lets an AI agent write code | AI chat with sidebar, streaming, composer, settings | About 30 min (20 without NG3004) | Everything but the sidebar compiled first try; Copy for AI hands over a stub |
| p07-mobile | Mobile web developer | One-handed habit tracker with sheet, FAB, long press | About 60 min | Sheets feel native; FAB, context menu, touch targets and missing bottom nav hurt |
| p08-dataviz | Dashboard developer (Recharts, Tremor, AG Grid) | Analytics dashboard, five chart types, 10,000-row list | 10 min to a passing build with data, 10 more to look right | Best chart accessibility seen; too little to customise to replace Tremor |
| p09-marketing | Marketing site developer, Core Web Vitals | Four-page SSR and prerendered site | 10 min in dev, 45 to prerendered pages with content | Not server safe out of the box; fast and stable once shimmed |
| p10-indie | Indie hacker with 30 minutes | Kanban board with command menu and toasts | 13 min to a working board, 20 to look right | Would keep it if cards could drag between columns |
| p11-crud-backend | Backend developer, template-driven forms only | Product admin with list and edit pages | About 25 min | `ngModel` works everywhere; the Escape discard bug is data loss |
| p12-tech-lead | Tech lead running an adoption spike | Six lazy routes plus a rebranded table | 20 min, 25 to a themed screen | No-go today, go with conditions |
| p13-rtl-i18n | Developer shipping Arabic and English | Bilingual booking app with runtime switch | About 25 min | Most layout mirrors; digits, slider, carousel and phone drawer broken in RTL |
| p14-extender | Design-system developer | Custom notched card, filter bar, popup, wrapped button and select | About 70 min to a green build | Foundations look native; wrapping and the authoring kit are half public |

## Scorecards

Scores 1 to 5 from each report. p03 wrote no scorecard. p01 rated visual 4 with its own body rule in place and 2 before.

| Persona | Getting started | Finding components | Docs accuracy | API predictability | TS and errors | Theming | Visual out of the box | Accessibility out of the box | Average |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| p01-junior | 4 | 5 | 3 | 4 | 2 | 3 | 4 | 5 | 3.8 |
| p02-enterprise | 4 | 5 | 3 | 3 | 3 | 3 | 3 | 3 | 3.4 |
| p03-shadcn | none | none | none | none | none | none | none | none | none |
| p04-themer | 4 | 4 | 3 | 4 | 4 | 2 | 5 | 4 | 3.8 |
| p05-a11y | 4 | 4 | 3 | 3 | 4 | 3 | 3 | 3 | 3.4 |
| p06-ai-coder | 2 | 4 | 3 | 4 | 2 | 3 | 4 | 4 | 3.3 |
| p07-mobile | 3 | 4 | 3 | 3 | 3 | 3 | 4 | 3 | 3.3 |
| p08-dataviz | 4 | 3 | 4 | 4 | 4 | 2 | 3 | 5 | 3.6 |
| p09-marketing | 3 | 4 | 4 | 4 | 2 | 3 | 2 | 3 | 3.1 |
| p10-indie | 4 | 5 | 4 | 4 | 5 | 3 | 4 | 4 | 4.1 |
| p11-crud-backend | 4 | 5 | 3 | 3 | 4 | 4 | 4 | 3 | 3.8 |
| p12-tech-lead | 3 | 5 | 3 | 4 | 4 | 2 | 4 | 4 | 3.6 |
| p13-rtl-i18n | 3 | 4 | 2 | 3 | 4 | 4 | 3 | 3 | 3.3 |
| p14-extender | 4 | 4 | 3 | 3 | 4 | 4 | 4 | 3 | 3.6 |
| Average | 3.5 | 4.3 | 3.2 | 3.5 | 3.5 | 3.0 | 3.6 | 3.6 | 3.5 |

Finding components scores highest (the "Which one?" tables). Theming and docs accuracy score lowest.

## Where users were limited

Merged from every "Where I was limited" section. The right column is what they expected to exist.

| Component | What they wanted | Expected input, output, slot or token | Who |
| --- | --- | --- | --- |
| Global styles | Page font, ground and text color | Styled `body`, or `@include ruby.base`, a `ruby-app` class, `styles/page` | p01, p06, p10, p12 |
| Brand and theme | One brand value that works in both themes | `--ruby-700` alone, `--ruby-brand`, `provideRubyTheme({ brand })`, a documented brand selector or mixin | p04, p12 |
| Neutrals | Cool grays on surfaces | `--gray-*` or `$neutrals` driving page and layers | p04 |
| Density | Denser or roomier padding | `--density` scaling card, dialog and panel padding | p04 |
| Tabs | Panel inset | `--ruby-tabs-panel-padding` | p04 |
| Motion | Brand default speed | `provideRubyMotion({ defaultSpeed })`, or `--speed` read by JS | p04 |
| Showcase color demo | Use the result | "Copy CSS" export | p04 |
| Form field | Server error text, required marking, quiet live regions | Empty `rubyError` renders the error's `message` or a `[message]` input; `required` input with a marker; `announce="false"` | p01, p05 |
| Form controls | One invalid rule | Shared `errorStateMatcher` equivalent | p02 |
| Combobox, number field | Focus from an error summary | `focus()`, `inputId` | p05 |
| Number field | Range validation | `errors.min`, `errors.max` instead of clamping | p11 |
| Date range picker | Forms and limits | Value accessor, `presets`, `min`, `max`, `dateFilter`, `locale` | p02, p13 |
| Multi-select | Object values | `compareWith` | p02 |
| Multi-select, tag input | Full width | Fill the form field by default | p11 |
| OTP | Message under the cells | Slot, or documented use inside `ruby-form-field` | p01 |
| Dropzone | Files in the form | A form control | p11 |
| Stepper | Control from code and on blocked steps | Refused index written back, `(blocked)` output, focus first invalid, hide controls per step, focus panel on change | p01, p05 |
| Table | Paging, typing and layout | `sortMode="external"`, `RubyColumn.width`, `align`, `format`, `headerTemplate`, `key: keyof T`, typed `rubyCell`, `(rowClick)`, multi-sort, `selectionKey`, sticky first column, virtual mode | p02, p08, p11 |
| Pagination | Built-in range and size | Page size selector, "1 to 8 of 36" label | p02 |
| Dialog | Form dialogs | `closeOnEscape`, `(rubyDialogTriggerOpened)`, `data` in context, a typed open service, `--ruby-dialog-width` | p02 |
| Drawer | Open from code, logical sides | `RubyDrawerService.open(template, { snapPoints })`, `side` `start` and `end` | p07, p13 |
| FAB | Position | `--ruby-floating-action-button-inset-bottom`, `-inset-inline`, or `offset` | p07 |
| Toast | Stay clear of sheets; logical placement | Offset above an open sheet; logical `-start`, `-end` | p10, p13 |
| Toaster | Keep out of initial bundle | `provideRubyToaster({ lazy: true })` | p12 |
| Navigation on phones | Bottom tab bar | `ruby-tab-bar` or `ruby-tabs variant="bottom"` | p07 |
| List rows | Swipe actions | `rubyListItemSwipe` or a trailing actions slot | p07 |
| Touch | App-wide target size | `--touch-target` token | p07 |
| Sidebar | Close from slots, per-item actions | `rubySidebarClose` directive, `[rubySidebarItemActions]` slot | p06 |
| Breadcrumbs | Router navigation | `routerLink` on `RubyCrumb`, cancelable `(navigate)` | p11 |
| Save bar | Escape off while a popup is open | Input to turn the Escape shortcut off | p11 |
| Sortable list | Kanban | `group` or `connectedTo`, `(transferred)` | p10 |
| Chip | Named remove buttons | Default "Remove {text}" | p10 |
| Charts | Replace Tremor | Series `color`, `number \| null` values and gaps, `yDomain`, tick count, axis label, x label formatter, tooltip template, `legend` position, `(seriesToggle)`, `(pointClick)`, colored stacks, percent stack, reference lines, per-series format, exported chart frame | p08 |
| Stat card | KPI composition | A pattern or component | p08 |
| Prompt composer, message | Typed events | `(send): string` in the table | p06 |
| Reasoning | Unknown duration | Drop "0s" when not measured | p06 |
| Appearance settings | In a settings screen | `look="rows"` | p06 |
| Site footer | Lighter footer | `[appearance]="false"` or a slot | p09 |
| Server rendering | Safe or shimmed | Guarded browser APIs, or `provideRubyServerShims()` | p09 |
| Fonts | Fewer files, preload | Critical weight list, `$ruby-font-weights` | p09 |
| `rubyInView` | Visible without JS | No-JS visible mode | p09 |
| Timeline | Static pages | `timeStyle="absolute"` | p09 |
| Theme and speed | No flash for stored choice | Documented inline script or `RUBY_THEME_SCRIPT` | p09 |
| Config | One place | `provideRuby({ navigation: { prefetch, keepAlive, transitions } })` | p09 |
| Direction and labels | Runtime language switch | `provideRubyDirection()` or a `RubyDirection` service; `provideRubyLabels` taking a signal | p13 |
| Locale | Per picker | `locale` on date range picker, calendar, time field, number field; `numberingSystem` | p13 |
| Submenu | Follow direction | Logical default or `end-start` | p13 |
| Range slider, carousel | Translatable names | `minLabel`, `maxLabel`, label keys for role descriptions | p13 |
| Package stability | Lint experimental parts | `@experimental` tag or stability column | p12 |
| Button | Look on my own element | `RubyButtonStyle` directive for `hostDirectives`; `RubyButton.el` | p14 |
| Layer | Fix inside a wrapper | `rubyLayer` with a default | p14 |
| Authoring kit | Shared mixins and helpers | `./styles/*` in exports; `swapContent`, `staggerStep`, `RUBY_STAGGER_BUDGET` exported; roving focus re-export; `RubyFloat` directive | p14 |

## Docs problems

| Page | Problem | Ids |
| --- | --- | --- |
| Installation page and package README | Says the `@use` line loads "the theme, fonts and motion settings" but `body` stays unstyled | U06 ids |
| Installation page and package README | Nothing on expected bundle size, dark mode selection, phone setup, server rendering, browser support, licence, or theming | p01-junior-09, p08-dataviz-11, p07-mobile-07, p09-marketing-10, p12-tech-lead-03, p12-tech-lead-01, p04-themer-09 |
| Installation page | The command installs npm 0.0.1, not the documented 0.1.0 | p12-tech-lead-10 |
| `docs/README.md` | Mixes user docs with maintainer chores (`registry.ts`, `npm run docs:check`, `tools/api-docs`); no RTL page, no quality statement | p05, p06, p12 session logs; p13-rtl-i18n-01; p12-tech-lead-11 |
| `docs/components/README.md` | No chart rows, no bottom navigation answer, no stability column, no shadcn or Sonner aliases; never says `[(value)]` works with plain properties | p08-dataviz-11, p07-mobile-06, p12-tech-lead-04, p03 session log 21:28, p11-crud-backend-10 |
| `restyling.md` | Repo paths; missing `--ruby-bright`, `--ruby-deep`, `--pri-ink`, neutrals, `--r-tip`, `--smooth`, `--weight`, `--depth`; no selector that wins in dark | p04-themer-01, -02, -03, -04, -08, -09, p12-tech-lead-09, p14-extender-04 |
| `labels.md` | Key list points at a repo source file; no word on binding translated `aria-label` | p05-a11y-09, p13-rtl-i18n-02, p13-rtl-i18n-03 |
| `design.md` | Only place users found `--page` and `--fg`; dark mode selection mentioned in passing | p01-junior-02, p12-tech-lead-08, p11 session log 00:24 |
| `motion.md` | Names five helpers the package does not export; `ms(base)` written as a free function; no default speed | p14-extender-05, p04-themer-06 |
| `api.md` | Services table does not say which entry point exports `RubyTheme`; not linked from the showcase | p07 session log step 4, p06-ai-coder-13 |
| `form-field.md` | Quick start lacks forms setup; "a fresh form stays quiet" is visual only; no template-driven, server error, required or error summary pattern | p01-junior-01, p05-a11y-01, p11-crud-backend-03, p01-junior-08, p05-a11y-02, p05-a11y-03 |
| `select.md`, `date-picker.md` | `undefined` for empty breaks signal forms | p01-junior-05, p02-enterprise-06 |
| `multi-select.md` | Contradicts itself on forms | p02-enterprise-07 |
| `number-field.md` | `rubyError="max"` pattern cannot show | p11-crud-backend-02 |
| `file-upload.md` | `accept` type wrong in the table | p01-junior-06 |
| `combobox.md` | Has no `emptyText` to document (it is on `RubyAutocomplete` only); says "always pass `aria-label`" though `rubyLabel` works | p05-a11y-09, p05 session log step 6 |
| `stepper.md` | No word that `linear` refuses index changes; Accessibility covers only successful moves | p01-junior-03, p05-a11y-04 |
| `table.md` | Loading claim wrong; sort behaviour and `RubySort` shape missing | p02-enterprise-03, p02-enterprise-08, p11-crud-backend-07, p12-tech-lead-07 |
| `pagination.md` | No paged-table recipe | p11-crud-backend-07 |
| `dialog-and-alert-dialog.md` | `pencil` undeclared; `<footer>` landmark; `NgpDialogManager` without typing; danger not alert by default | p06-ai-coder-03, p05-a11y-08, p07-mobile-10, p11-crud-backend-09 |
| `drawer.md` | `rubyDialogTitle` advice crashes; no open-from-code pattern; `side` silent on RTL | p07-mobile-01, p07-mobile-10, p13-rtl-i18n-12 |
| `floating-action-button.md` | Override advice does not work | p07-mobile-02 |
| `tabs.md` | Says tabs use `--h-lg` on phones, measured 32px; no panel padding | p07-mobile-05, p04-themer-07 |
| `date-picker.md` | Says the trigger is 40px on touch, measured 37px | p07-mobile-05 |
| `icon-button.md`, `chip.md` | No note on `[aria-label]` vs `[attr.aria-label]`; Quick start omits `removeLabel` | p02-enterprise-14, p10-indie-06, p10-indie-05 |
| `sidebar.md` | Quick start does not build from the package; slot buttons do not close the drawer; "opens from the left" silent on RTL | U01 ids, p06-ai-coder-10, p13-rtl-i18n-13 |
| `sortable-list.md` | Does not say boards need CDK drag-drop | p10-indie-01 |
| `breadcrumbs.md` | No router pattern | p11-crud-backend-06 |
| `save-bar.md` | Gotcha misses popup Escape; no `NgForm` pattern | p11-crud-backend-01, p11-crud-backend-03 |
| `prompt-composer.md`, `message.md` | Untyped `(send)`, undefined `names($event)`, no `[rating]` plus `(ratingChange)` | p06-ai-coder-08 |
| `reasoning-and-tool-call.md` | History pattern has no `seconds` | p06-ai-coder-09 |
| `settings.md`, `theme-and-motion-settings.md` | No wrap rule; no pattern for appearance in a settings screen | p06-ai-coder-11, p06-ai-coder-12 |
| `line-chart.md`, `area-chart.md` | "Format used for axis, tooltip and table" holds only sometimes | p08-dataviz-07 |
| `virtual-list.md` | Flex wrapper not mentioned | p08-dataviz-03 |
| `site-footer.md` | Appearance controls fixed; brand slot unstyled | p09-marketing-04, p09-marketing-07 |
| `popover.md`, `layer.md`, `shape.md`, `sliding-indicator.md` | No custom float recipe; required input; notch button placement; radius and roving focus import missing | p14-extender-03, -02, -10, -06, -07 |
| `decisions.md` | Only place SSR (open question) and `RubyFormControl` appear | p09-marketing-10, p14-extender-08 |
| `mobile-review.md`, `a11y-audit.md` | Internal records a user cannot act on or cite | p07-mobile-07, p12-tech-lead-11 |
| `hover-expand-gallery.md` | No accessibility section | p12-tech-lead-11 |
| Showcase Copy for AI | Stub instead of the shown example; no guides; frontmatter dropped; wrong guide order | p06-ai-coder-01, -02, -04, -13 |
| Showcase Changelog, `docs/changelog.md` | No versions; the doc page is maintainer material | p12-tech-lead-02 |
| Showcase routing | Unknown URLs show the homepage | p03 session log 21:27 |

## Adoption

From p12-tech-lead's memo. Verdict: no-go today, go with conditions later. Component quality, the component-picking docs and the restyling contract beat what the team uses now; the blockers are the product around the code.

Business decision, not a defect: the licence is AGPL-3.0-or-later, and no doc says what that means for an app that bundles the library or whether a commercial licence exists. For this tech lead's closed SaaS it ends the evaluation on its own. The owner decides whether to keep AGPL, dual-license, or add a plain "Licence" section (p12-tech-lead-01).

Blocking conditions:

| # | Condition | Finding |
| --- | --- | --- |
| 1 | A published release that matches the docs | U28 (p12-tech-lead-10) |
| 2 | The package builds for the components a team needs, checked by installing the packed tarball in CI | U01 (p12-tech-lead-12) |
| 3 | A versioning promise: versioned changelog, breaking changes marked, deprecation window, supported Angular majors | U29 (p12-tech-lead-02) |

Before going past a pilot: browser support (U30), a brand override that works in both themes (U07, U08), the toaster out of the initial bundle (U16), stability markers (U72), a quality statement (U73).

Open questions for the owner: who maintains it and is there support; which Angular majors each release supports; the 0.x breaking-change policy and 1.0 date; tested browsers and fallbacks without View Transitions or SVG filters; what CI tests; which entry points are experimental; what each entry point and eager provider costs.

## Needs a real device

| Item | Why emulation could not confirm it | Id |
| --- | --- | --- |
| Long press opening the context menu | Headless Chromium does not turn a held CDP touch into `contextmenu`; only the synthetic event was tested | p07-mobile session log step 9 |
| Safe-area insets on FAB and toaster | Headless Chromium reports zero insets | p07-mobile-07 |
| Sheet behaviour with the real on-screen keyboard | Simulated by cutting the viewport to 504px | p07-mobile session log step 9 |
| Touch target feel at 40px vs 44px | Measured by `elementFromPoint`, not by fingers | p07-mobile-05 |
| Screen reader output for errors, live regions and step changes | Read from Chrome's accessibility tree, no screen reader run | p05-a11y-01, -04, -05 |
| Arabic segment order in a native time input | No native Arabic platform compared | p13-rtl-i18n-15 |
| Theme or speed flash before hydration on a real connection | Not captured on video | p09-marketing-09 |
