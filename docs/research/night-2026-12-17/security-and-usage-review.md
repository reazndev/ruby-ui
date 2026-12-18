# Security and usage review, night of 2026-12-17

Source: four code reviews written by Mythos 5.2 reviewers, all complete (`STATUS: complete`): m01-forms,
m02-overlays-services, m03-content and m04-visual-and-package. Reports are in `.scratch/night/reports/`, evidence in
`.scratch/night/evidence/<id>/`. File paths below are under `projects/ui/src/lib/` unless they start with
`docs/`, `tools/` or `.github/`. Finding ids are shortened: `m01-04` is `m01-forms-04`, `m04-u-01` is
`m04-visual-and-package-u-01`.

Proof column: "Browser" means reproduced in Chromium (a test app built from the packed tarball, or the showcase).
"Node" means a copy of the source function was run in Node. "Source" means read only, not reproduced.

## Read this first

- What was tested: every folder of the library (24), read in full by four reviewers, plus the package, the
  dependency list, the four GitHub workflows and the palette Worker. About half the findings were reproduced in a browser.
- After merging: 0 Critical, 9 Serious, 26 Moderate, 46 Minor (81 entries from 88 reported). Security 18, usage 63.
- No HTML, script or URL injection path exists anywhere. The security risks are freezes, crashes and one CSS `url()` leak.
- The five that matter most:
  1. A chat answer or code block with one code fence named `constructor`, or any language outside the six known ones, throws and blanks the rest of the view (m03-02).
  2. One long word in a code block freezes the tab for seconds, and streaming repeats the freeze on every token (m03-01).
  3. Escape that closes a menu also counts toward the save bar's discard, so two Escapes throw away unsaved edits (m02-04).
  4. The number field drops a decimal comma, so `2,5` commits `25` (m01-04).
  5. Switching tabs unchecks native radios in the panel you leave (m02-03).

## Ranked fix list

The order to fix across both kinds. Full lists are in the two sections after this one.

| # | Problem | Severity | Who hit it | Component or doc | Fix |
| --- | --- | --- | --- | --- | --- |
| 1 | A code fence named `constructor` or `__proto__`, or a `lang` outside the six known, throws and blanks the rest of the view | Serious | m03-02 | Streaming text, code block, diff view | Make `LANGS` a `Map` and treat a `lang` without rules as `text` |
| 2 | One long word in a code block freezes the tab (quadratic regex) | Serious | m03-01 | Code block, diff view, streaming text | Anchor the identifier rules with a lookbehind and fall back to `text` above a size cap |
| 3 | Escape that closes a menu or select arms and then fires the save bar's discard | Serious | m02-04 (also p11) | Save bar, every float | Push a modal hotkey scope from `floatMotion` while a float is open |
| 4 | Typing `2,5` in a number field commits `25` | Serious | m01-04 | Number field | Normalise the locale's decimal separator before the primitive parses |
| 5 | Switching tabs unchecks native radios in the panel left behind, and duplicates ids and iframes | Serious | m02-03, m04-u-22 | Tabs, stepper, nav menu, content swap | Strip `name`, ids and embedded media from the clone in `snapshotSwap` |
| 6 | Sliding numbers draw "0٬000" for 1234 in Arabic, Persian and Bengali locales | Serious | m04-u-01 (also p13) | Sliding number, donut, pricing | Format the strips with `numberingSystem: 'latn'` |
| 7 | An in-view element in the bottom 15% of a page that cannot scroll never appears | Serious | m04-u-03 | `rubyInView`, every block | Play at once when the scroll root cannot scroll further |
| 8 | `rubySmoothCaret` on an email or number input leaves no caret at all | Serious | m04-u-02 | Smooth caret | Skip the drawn caret when the input type has no selection API |
| 9 | Pixel effects throw on a cross-origin image, and ASCII hides the image | Serious | m04-u-04 | Dither, ASCII, pixel fx, living ASCII | Catch in `Sampler.sample` and around `texImage2D`, keep the image visible |
| 10 | A stored colour of `url(...)` makes every viewer's browser fetch that URL | Moderate | m01-01 | Color picker | Bind the parsed hex, never the raw input |
| 11 | An option whose value is `all` selects everything (multi-select) or cannot be picked (combobox) | Moderate | m01-02, m01-08 | Multi-select, combobox | Wrap option values as autocomplete already does |
| 12 | A long repetitive option label freezes search for seconds per keystroke | Moderate | m01-03 | Select search, combobox, multi-select, autocomplete | Cap label and query length before `commandScore` |
| 13 | One invalid or string date throws and blanks the picker, chart or timeline | Moderate | m01-11, m04-u-05, m03-15 | Date picker, charts, relative time, timeline | Accept strings, treat invalid dates as empty |
| 14 | Hovering a link runs the route's data hook before any guard, with decoded path params | Moderate | m02-01 | Instant navigation | Skip data hooks on guarded routes unless opted in |
| 15 | Keep-alive pages survive a sign-out with no way to drop them | Moderate | m02-02 | Keep-alive | Add a public `RubyRouteReuse.clear()` and document it for sign-out |
| 16 | The npm publish job runs install scripts with the publish identity and can start from any branch | Moderate | m04-s-02 | `.github/workflows/publish.yml` | Split build and publish, protected environment, `--ignore-scripts` |

## Security findings

Totals: 2 Serious, 7 Moderate, 9 Minor. No Critical. All four reviewers searched for `innerHTML`,
`bypassSecurityTrust*`, `DomSanitizer`, `eval`, `new Function`, `postMessage`, storage, cookies and markup built from
strings, and found none in the library (m01, m02, m03, m04).

| # | Ids | What a user does and what happens | Sev | Where | Proof | Fix |
| --- | --- | --- | --- | --- | --- | --- |
| S1 | m03-02 | A streamed answer opens a fence with ```` ```constructor ```` or `__proto__`; the rest of the answer and the components after it render nothing | Serious | `ai/markdown.ts:69`, `data/highlight.ts:85`, `:96` | Browser | `Map` for `LANGS`, `text` fallback in `tokenize` |
| S2 | m03-01 | Code with one long word (`'a'.repeat(40000)`) blocks the page 6.7 s | Serious | `data/highlight.ts:39`, `:45`, `:54`, `:55`, `:72`, `:85` | Browser and Node | Lookbehind anchors, size cap with `text` fallback |
| S3 | m01-01 | A colour picker gets `value="url(/leak-value)"`; the browser requests that URL | Moderate | `pickers/color-picker.ts:85`, `:91`, `:127`; `color-picker.scss:75`, `:114`, `:134` | Browser | Bind `color().toHex()` and `c.color.toHex()` |
| S4 | m01-02 | A user creates an option keyed `all`; whoever picks it selects every option | Moderate | `pickers/multi-select.ts:42-106`, `pickers/combo-parts.ts:121-128` | Browser | Wrap values in `RubyComboPanel` |
| S5 | m01-03 | A 1 000-character repetitive label takes 5.7 s per option per keystroke; 20 000 characters throws a stack overflow | Moderate | `pickers/command-score.ts:47-101`, called from `pickers/option.ts:36-44` | Node | Cap label and query in `rankOptions` |
| S6 | m02-01 | Hovering or tabbing past `<a href="/users/..%2F..%2Fauth%2Flogout">` runs `rubyPrefetch` with `id = '../../auth/logout'` before any guard | Moderate | `navigation/instant-nav/instant-nav.ts:152-170`, `:212-226`, `:289-311` | Source | Skip guarded routes, `encodeURIComponent` in the guide example |
| S7 | m02-02 | User A types on a kept page, signs out in the SPA, user B opens the same route and sees A's text | Moderate | `navigation/instant-nav/keep-alive.ts:35-36`, `:58` | Browser (showcase) | Public `clear()`, document it with `RubyNavCache.invalidate()` |
| S8 | m04-s-01 | Anyone who sends the allowed Origin header can use the palette Worker; rendered pages can fetch anything and share one browser profile | Moderate | `tools/site-palette/src/index.js:31-43`, `:98-101`, `:146` | Source | Turnstile or signed token, one context per request, block non-navigation requests |
| S9 | m04-s-02 | A compromised dev dependency, or anyone with write access starting the workflow on a side branch, can publish `@reazndev/ruby-ui` | Moderate | `.github/workflows/publish.yml` | Source | Separate build job, protected environment, tag and version check |
| S10 | m03-04, m04-s-04 | Under a strict nonce CSP, library style writes without the nonce are blocked: the attachment chip takes its own row; view transitions and route swap lose their styles | Minor | `ai/attachment.ts:24`, `ai/message.ts:149`, `effects/view-transitions.ts:367`, `effects/route-swap.ts:165` | Browser (attachment); Source (the other two) | `:host { display: contents }`; nonce from `CSP_NONCE`; restore through `style.cssText` |
| S11 | m04-s-03 | A user types a card number into a field with `rubySmoothCaret` or `rubyAutoFit` and leaves it; the number stays in a hidden span, visible to session recorders | Minor | `signature/smooth-caret/smooth-caret.ts:273`, `signature/shared/auto-fit.ts:77`, `:89` | Browser | Measure with canvas `measureText`, or empty the span after measuring |
| S12 | m03-05 | An app showing user picture URLs cannot set `referrerpolicy` or `crossorigin`; the lightbox drops the thumbnail's own `referrerpolicy` | Minor | `media/image.ts:36`, `display/avatar.ts:57`, `display/avatar-group.ts:48`, `media/lightbox.ts:131`, `media/video.ts:52` | Source | Add both inputs, copy them in the lightbox |
| S13 | m03-03, m04-u-13 | A code block of 150 000 lines or a line chart of 130 000 points throws "Maximum call stack size exceeded" and renders nothing | Minor | `data/code-block.ts:23`, `data/sparkline.ts:64-65`, `charts/chart.ts:206`, `:209`, `:455`, `charts/bar-chart.ts:81`, `:94` | Node (code block), Browser (chart), Source (sparkline) | `reduce` instead of spreading into `Math.min` and `Math.max` |
| S14 | m03-06 | A server render of a page with a collapsible or reasoning section should throw `ReferenceError: MutationObserver` | Minor | `display/collapsible.ts:157`, used by `ai/reasoning.ts:60` | Source, unconfirmed | Create the observer in `afterNextRender` |
| S15 | m01-05 | The file upload guide says `accept` and `maxFileSize` "enforce"; they only trust extension and browser MIME, and `image/*` admits SVG | Minor | `docs/components/file-upload.md` | Source | One Gotchas line: the server must check again |
| S16 | m04-s-05 | Actions pinned to major tags, Pages permissions granted to the build job, checkout keeps credentials, no Dependabot | Minor | `.github/workflows/*.yml` | Source | Pin SHAs, scope permissions, `persist-credentials: false` |
| S17 | m04-s-06 | `npm audit` reports `css-what` 2.0.0 to 8.0.0 (GHSA-4x64-245j-54h4) in the dev tree; not shipped | Minor | root `package-lock.json` | Run (`npm-audit.txt`) | `npm audit fix` |
| S18 | m04-s-07 | The Worker writes every URL a visitor types to its logs | Minor | `tools/site-palette/src/index.js:77` | Source | Log the host or a hash |

### Code rendering (S1, S2)

- Steps for S1 (m03-02): render two `ruby-streaming-text` and a paragraph; give the first `Before the block.` plus a
  ```` ```constructor ```` fence plus `After the block.`. "Before the block." shows, the code block is empty, the rest of
  the answer and the whole second component are missing. `LANGS` is an object literal, so `LANGS['constructor']` is
  `Object` and skips the `?? 'text'` fallback. The same throw comes from `<ruby-code-block [lang]="'python'">`. A thread
  rendered from history stays broken on every reload. No prototype is written, so this is not prototype pollution.
  Evidence: `m03-content/fence-constructor.png`, `lang-python.png`, `browser.json` keys `fence` and `lang`, `redos.log` lines 1 to 9.
- Steps for S2 (m03-01): in the browser, 10 000 characters blocked 0.48 s, 20 000 blocked 1.8 s, 40 000 blocked 6.7 s
  (`ts`, the default `lang`). In Node, 100 000 took 46 s; ordinary code of the same size takes 17 ms. A hash, a hex
  string or a minified line triggers it by accident, and model output can be steered by a user or a prompt injection.
  While streaming the block is highlighted again on every token (see U17). Evidence: `m03-content/redos.mjs`,
  `redos.log`, `browser.cjs`, `browser.json` keys `redos …`. Timings were taken at load average near 78; the growth rate is what counts.

### Pickers (S3 to S5)

- S3 (m01-01): rendered `<ruby-color-picker look="inline" [value]="'url(/leak-value)'" [swatches]="['url(/leak-swatch)', '#00ff00']" />`.
  The browser requested `/leak-value` and `/leak-swatch`. It cannot run script; an `img-src` CSP limits where the request
  goes. The mixer already falls back through `parse()` at `color-picker.ts:46`. Evidence: `m01-forms/repro.log` case `color`, `color.png`.
- S4 (m01-02): options `read`, `write`, `admin` and `{ value: 'all', label: 'All hands' }`. Clicking "All hands" set the value to
  `["read","write","admin"]`; clicking again clears everything. ng-primitives reserves `'all'`
  (`ng-primitives-combobox.mjs:832-842`); `pickers/autocomplete.ts:160-163` already works around it. In a permission or
  recipient picker that grants or sends far more than the row says. Usage side of the same cause: U8. Evidence: `repro.log` case `all-multi`, `all-multi.png`.
- S5 (m01-03): label of 300 characters and query of 30 took 447 ms for one option; 3 000 characters took 76 s.
  Evidence: `m01-forms/score-timing.ts`, `score-timing.log`. The reviewers disagree here: m02 lists `command-score.ts` as
  clean ("memoised, no backtracking regex"), while m01 measured the cost. m01's measurement stands; the cost is recursion, not a regex.

### Navigation (S6, S7)

- S6 (m02-01): the guide says "At worst it loads code for a route a guard later rejects" (`instant-nav.md:160-162`), and its
  hook example builds `'/api/users/' + id` (`instant-nav.md:80-86`). With that hook, hovering the link above sends a
  credentialed GET to `/auth/logout`. Read only: the showcase has no hook that calls an API.
- S7 (m02-02): typed "secret of user A" on `/save-bar`, went to `/tabs`, opened `/save-bar?user=B`; the text was still there.
  The key is outlet plus path; `hold`, `unhold` and `release` are internal. `RubyNavCache` has the same gap for 30 seconds
  but has `invalidate()`. Evidence: `m02-overlays-services/proofs2.cjs`, `proofs2.log` (`keepAlive`).

## Usage findings

Totals: 7 Serious, 19 Moderate, 37 Minor.

### Ranked table

| # | Ids | What a user does and what happens | Sev | Where | Proof | Fix |
| --- | --- | --- | --- | --- | --- | --- |
| U1 | m02-04 | With unsaved edits, Escape closes a menu and arms "Discard changes?"; a second Escape on the menu discards the edits | Serious | `patterns/save-bar/save-bar.ts:105`, `patterns/hotkeys.ts`, `overlays/dialog.ts:127-130` | Browser (showcase) | Modal hotkey scope from every float |
| U2 | m01-04 | Typing `2,5` and Tab commits `25`; `1e3` becomes `13` | Serious | `fields/number-field.ts:86-96`, `:198-205` | Browser | Map the locale's decimal separator before parsing |
| U3 | m02-03, m04-u-22 | Switching tabs at speed 3 unchecks a checked native radio in the panel left behind; the clone also reloads iframes and doubles ids | Serious | `effects/swap.ts:29-34`, `:57`, `navigation/tabs/tabs.ts:314` | Browser (showcase) for tabs; Source for the content swap ids | Strip names, ids and media in `snapshotSwap` |
| U4 | m04-u-01 | Value 1234 in `ar-EG`, `fa-IR` or `bn-BD` draws "0٬000"; screen readers hear the right number | Serious | `effects/sliding-number.ts:218`, `:334` | Browser | `numberingSystem: 'latn'` for the strips |
| U5 | m04-u-03 | An in-view element 140px above the bottom of a page that cannot scroll stays at opacity 0 for good | Serious | `effects/enter.ts:51` | Browser | Play when the root cannot scroll further |
| U6 | m04-u-02 | Typing into an email or number input with `rubySmoothCaret` shows no caret | Serious | `signature/smooth-caret/smooth-caret.ts:47`, `:264-265` | Browser | Leave the native caret for those types, note it in the guide |
| U7 | m04-u-04 | A cross-origin image without CORS gives 27 uncaught `SecurityError`s; `rubyAscii` shows nothing | Serious | `pixel/core/source.ts:73-74`, `pixel/core/fx.ts:186`, `pixel/core/living.ts:248`, `pixel/core/ascii.ts:254` | Browser | Catch once, mark unreadable, keep the image |
| U8 | m01-08 | Clicking a combobox row `{ value: 'all', label: 'All statuses' }` does nothing | Moderate | `pickers/combobox.ts:39-84` | Browser | Same fix as S4 |
| U9 | m01-11, m04-u-05, m03-15 | A form holds `'2026-12-17'` or an invalid Date: the date picker throws and stays empty; an invalid chart label throws and blanks every chart in the view; an invalid or empty timestamp throws in relative time and timeline | Moderate | `pickers/date-picker.ts:217-220`, `:228-230`, `:250`; `charts/scale.ts:73`, `:78`; `data/relative-time.ts:19`, `data/timeline.ts:39` | Browser (picker, chart); Node (relative time); Source (timeline) | Accept strings, treat invalid dates as empty |
| U10 | m04-u-06, m03-12 | A `null` or short series draws as 0 and is listed as 0; `NaN` or `Infinity` removes the line and axis ("A: NaN to NaN") | Moderate | `charts/chart.ts:197`, `charts/scale.ts:31-38`, `data/sparkline.ts:62-67` | Browser | Treat non-finite and missing values as gaps |
| U11 | m01-12 | A combobox with an equal but different object shows blank; a multi-select value with no option keeps an invisible, unremovable entry that the form submits | Moderate | `pickers/combobox.ts:105`, `pickers/multi-select.ts:124-128`, `pickers/combo-parts.ts:90` | Browser | Add `compareWith`, show unknown values as chips |
| U12 | m01-06 | With `rubySearch="mod+k"` on the page, Chrome autofill (a keydown without `key`) throws a TypeError | Moderate | `fields/shortcut.ts:90`, also `pickers/option.ts:67` | Browser | Guard `!event.key` |
| U13 | m01-07 | Click the focused segment, then arrow keys move focus but no longer select | Moderate | `choice/toggle.ts:40`, `:70-73` | Browser (Chromium); Safari unconfirmed | Clear the flag on `pointerup`, `pointercancel`, `click` |
| U14 | m01-10 | Pasting a code while the OTP is `busy` replaces it and fires `(complete)` again | Moderate | `fields/otp.ts:57` | Browser | Ignore paste and changes while busy |
| U15 | m01-09 | Pasting a file into the dropzone does nothing, though the guide promises paste | Moderate | `fields/file-upload.ts:80-88` | Browser | Pass `paste`, or remove the claim |
| U16 | m03-07 | Pasting 1 000 comma-separated tags emits 1 000 value changes and blocked the page 64 s | Moderate | `extras/tag-input.ts:142-152`, `:176` | Browser | Commit and announce once per paste |
| U17 | m03-08 | Each streamed token reparses the whole answer: 17 ms a frame at token 500, 71 ms at token 2 999 | Moderate | `ai/streaming-text.ts:149`, `data/code-block.ts:102` | Browser | Parse and highlight only the tail |
| U18 | m04-u-08 | Picking an option in a select inside a morph popover closes the popover | Moderate | `showpiece/morph/morph-popover.ts:206-208` | Browser (select); Source (menu, date picker, combobox) | Ignore pointer downs in overlays opened from inside |
| U19 | m04-u-07 | A chart of 0.001 to 0.004 with `format` reads "0, 0, 0, 0, 0" on the axis; percent format is ignored | Moderate | `charts/chart.ts:218-220`, `charts/scale.ts:50-52`, `charts/frame.ts:94` | Browser | Build the axis formatter from `format`, track ticks by value |
| U20 | m04-u-11 | With `LOCALE_ID` `de-DE` in an en-US browser, the donut centre and its table use different number formats | Moderate | `charts/scale.ts:45`, `:67` | Browser | Inject `LOCALE_ID` in chart formatters |
| U21 | m04-u-09 | `rubyLayout` on 400 items makes 160 400 `observe` calls; one width change takes 1 239 ms | Moderate | `effects/layout.ts:122-128` | Browser | One shared observer per parent via `rubySizes` |
| U22 | m04-u-10 | Content that grows by style change in a scroll area gets no thumb and no `data-overflow` until scrolled | Moderate | `layout/scroll-area.ts:99-100` | Browser | Observe added children, as `scroll-fade.ts` does |
| U23 | m02-05 | Finish on a linear stepper's invalid last step still emits `finish` | Moderate | `navigation/stepper/stepper.ts:162` | Source | Check the last step's `stepControl` |
| U24 | m02-06 | A breadcrumb with `href` always reloads the page; the guide's own example routes with `(navigate)` | Moderate | `navigation/breadcrumbs/breadcrumbs.ts:169-178`, `:220-224`, `:240`; `breadcrumbs.md:62-79` | Source | Emit the event too, or add `routerLink` |
| U25 | m02-07 | `toaster.promise` with a `success` function that throws leaves the loading toast up for good | Moderate | `feedback/toast/toaster.ts:127-138` | Source | `try` around the message call |
| U26 | m04-u-12 | The package ships a 6.56 MB shared icon chunk and 10.4 MB of source maps; `exports` lacks `./styles` | Moderate | package, `angular.json` | Tarball measured; app bundle effect unconfirmed | Split icons, test an optimised build, add `./styles/*` |
| U27 | m01-13 | `minLength="16"` gives `--ruby-strength-level: NaN` and no bars; above 16 "very" is unreachable | Minor | `fields/password.ts:125-132` | Browser | Goal as `minLength` plus a fixed margin |
| U28 | m01-14 | `<ruby-file-item [size]="-1">` throws in `Intl.NumberFormat`; 5 TB prints "5,000 GB" | Minor | `fields/file-upload.ts:97-106` | Browser | Treat negative as no size, add terabyte |
| U29 | m01-15 | `maxFileSize="5MB"` means no limit, silently | Minor | `fields/file-upload.ts:71` | Browser | Dev-mode warning, "bytes" in the guide |
| U30 | m01-16 | Time field shows `99:99` with `aria-valuenow` above max, shows `9:5` as empty, drops seconds of `09:30:15` on edit | Minor | `pickers/time-field.ts:33-38` | Browser | Range-check, accept `H:mm`, document `HH:mm` |
| U31 | m01-17 | A filled OTP's hidden input fails its own `pattern`; a form without Angular forms may refuse to submit | Minor | `fields/otp.ts:98` (pattern from ng-primitives) | Browser (invalid state); blocked submit unconfirmed | Remove the attribute or report upstream |
| U32 | m01-18 | Clicking a link inside a checkbox's `<label>` toggles the checkbox | Minor | `choice/wrapping-label.ts:34-36` | Browser | Return early on interactive targets |
| U33 | m01-19 | OTP with `pattern="\\d"` gets a text keyboard on phones | Minor | `fields/otp.ts:124` | Source | `inputMode` input |
| U34 | m01-20 | Date and range pickers have no `min`, `max`, `dateDisabled`; range and colour pickers fail with `formControlName` | Minor | `pickers/calendar.ts:308-316` | Source | Pass inputs through, extend `RubyFormControl` |
| U35 | m01-21 | Time and date segments are spans, so a phone may show no keyboard | Minor | `pickers/segments.ts:124-129` | Source, unconfirmed, needs a real device | Test on a device; hidden input per segment if true |
| U36 | m01-22 | Every textarea, field and Kbd chip does work on every render or key press app-wide (30 hints add 60 listeners) | Minor | `fields/field.ts:67`, `:132-137`, `fields/kbd.ts:24-26` | Source | Version key; one shared key listener |
| U37 | m01-23, m04-u-14, m04-u-25 | Two equal option values, two chart series named "Revenue" or two equal block entries share a key: wrong highlight, one legend click hides both | Minor | `pickers/listbox.ts:56`, `pickers/select.ts:140`, `pickers/combo-parts.ts:121`, `pickers/multi-select.ts:57`, `pickers/color-picker.ts:120`; `charts/chart.ts:140-145`, `:187`, `charts/frame.ts:52`; `blocks/project-grid.ts:123`, `blocks/pricing.ts:76`, `:137`, `blocks/quotes.ts:39`, `:78`, `blocks/site-footer.ts:37`, `:41` | Browser (chart); Source (pickers, blocks) | Track by index, or document unique values |
| U38 | m04-u-15 | `currency="euro"` throws "Invalid currency code"; the price is empty | Minor | `blocks/pricing.ts:104`, `effects/sliding-number.ts:135` | Browser | Catch, fall back to a plain number |
| U39 | m04-u-16 | `[rubyDither]="undefined"` or `cell="abc"` throws on load and on every pointer move | Minor | `pixel/dither.ts:20`, `pixel/pixel-fx.ts:19`, `pixel/ascii.ts:16`, `:49` | Browser | Default when NaN |
| U40 | m04-u-17 | Text loop with `[interval]="0"` makes 4 142 DOM changes in 2 s | Minor | `effects/text-loop.ts:43` | Browser | Clamp, or treat 0 as paused |
| U41 | m04-u-18 | Counter preloader with progress 0/0 shows "NaN%" and covers the page for good | Minor | `showpiece/preloader/preloader.ts:62` | Browser | Treat non-finite as 0 |
| U42 | m03-09 | `<ruby-marquee [speed]="0">` or `-10` throws an uncaught error | Minor | `media/marquee.ts:169-176` | Browser | Treat `speed <= 0` as hold still |
| U43 | m03-10 | Carousel `index` 7 of 3: peek shows no slide and disables Next; deck reads "8 / 3" with enlarged cards | Minor | `media/carousel.ts:194-202`, `media/carousel-deck.ts:42-50` | Browser | Clamp or wrap in the sync effect |
| U44 | m03-11 | Avatar for "😀 Bob" draws a replacement box | Minor | `display/avatar.ts:22`, `:28` | Browser | First grapheme via `Intl.Segmenter` |
| U45 | m03-13 | An image URL that returns 404 shimmers forever with no output; a live video prints "Infinity:NaN"; `video.playing.set(true)` fakes playback | Minor | `media/image.ts:44`, `media/video.ts:24`, `:66`, `:129-130` | Browser (image); Node (clock); Source (signals) | `errored` output; hide total when not finite; `asReadonly()` |
| U46 | m03-14 | The relative time pipe builds a formatter per call: 500 timestamps cost about 27 ms per change detection | Minor | `data/relative-time.ts:22` | Node | Cache per locale and style |
| U47 | m03-15 | Documented traps the code could remove: tree `open` read once; table selection holds stale rows after refetch; `lazy="false"` stays lazy; negative `maxLines` throws; virtual and sortable lists render empty rows without a template; copied code has tabs turned to spaces | Minor | `data/tree.ts:95`, `:98`, `data/table.ts:222`, `media/image.ts:57`, `data/code-block.ts:19`, `:85`, `:110-113`, `data/virtual-list.ts:61`, `data/sortable-list.ts:115` | Source (tabs in Node) | Key function for tree; `trackBy` for selection; `booleanAttribute`; guards |
| U48 | m02-08 | Hold button with `duration` 0 or `NaN` confirms on a plain click; click-only activation never confirms except at Instant | Minor | `actions/hold-button.ts:95`, `:119` | Source | Floor the duration; two-step confirm for bare clicks |
| U49 | m02-09 | Instant nav: a link skipped while disabled is never loaded again; `queued` and `dataRuns` grow without bound; a throwing `matcher` gives an unhandled rejection | Minor | `navigation/instant-nav/instant-nav.ts:178`, `:185`, `:194`, `:215-219`, `:246`, `:310`, `:319`, `:355-367` | Source | Unqueue skipped URLs, cap maps, `try` in `prefetch` |
| U50 | m02-10 | Drawer with `snapPoints` `[]`, unsorted or outside 0 to 1 writes `undefined` offsets or opens past the screen | Minor | `overlays/drawer.ts:80`, `:143-146`, `:203-226` | Source | Filter, clamp, sort, default `[1]` |
| U51 | m02-11 | `<a rubyLink rel="nofollow ugc">` without `external` loses its `rel` and `target` | Minor | `actions/link.ts:18-19` | Source, unconfirmed | Bind only when `external` is set |
| U52 | m02-12 | The last tooltip, hover card or menu keeps a clone of its content and its trigger in memory for the life of the page | Minor | `overlays/float-glide.ts:84-97`, `overlays/tooltip.ts:107`, `overlays/hover-card.ts:39`, `overlays/menu.ts:134` | Source | Clear `last` after the cooldown |
| U53 | m02-13 | Kept pages never get `ngOnDestroy` when the app is destroyed; up to 200 expired nav cache entries stay in memory | Minor | `navigation/instant-nav/keep-alive.ts:53-141`, `navigation/instant-nav/nav-cache.ts:28` | Source | `DestroyRef.onDestroy`; expire on `get` |
| U54 | m02-14 | `[rubyTooltip]="''"` opens an empty bubble | Minor | `overlays/tooltip.ts:65-78` | Source, unconfirmed | Disable when label and description are empty |
| U55 | m02-15 | `RubyThemeWatch` is dead code that throws if injected on a server; `RubyScrollRoot` is not exported, so a custom shell cannot set the scroll element | Minor | `services/theme-watch.ts:18`, `services/index.ts` | Source | Delete or guard; export `RubyScrollRoot` |
| U56 | m04-u-19 | Dither and pixel fx redraw on every scroll of any element | Minor | `pixel/core/surface.ts:104` | Source | Listen on scroll parents only |
| U57 | m04-u-20 | View transitions use Angular private fields `ɵproviders` and `_loadedRoutes` | Minor | `effects/view-transitions.ts:74`, `:418` | Source | Feature check and fallback |
| U58 | m04-u-21 | Two different two-character CJK keys get the same transition name | Minor | `effects/view-transitions.ts:98` | Source | Hash the key |
| U59 | m04-u-23 | The lazy `heights` map never shrinks and `observers` keeps panel elements | Minor | `layout/lazy.ts:97-98` | Source | Cap, delete on destroy |
| U60 | m04-u-24 | `injectMorph(bounce)` and `RubyMorphLayerConfig.bounce` are accepted and ignored | Minor | `showpiece/morph/morph.ts:72`, `:139` | Source | Wire or remove |
| U61 | m04-u-26 | The hero stage is `aria-hidden`, so the `label` the guide passes to its art is never read | Minor | `blocks/hero.ts:26` | Source | Fix the example or make `aria-hidden` an input |
| U62 | m04-u-27 | The site footer always renders appearance settings | Minor | `blocks/site-footer.ts:51` | Source | Input or slot |
| U63 | m04-u-28 | An out-of-range `active` in the expand gallery is not guarded; the donut accepts negative slices | Minor | `signature/expand-gallery.ts`, `charts/donut-chart.ts:96`, `:188`, `:194` | Source | Clamp |

### Forms and pickers (m01)

- U2 (m01-04): `<ruby-number-field [(value)]="num" [step]="0.5" />`, typed `2,5`, Tab: value `25`. `0x10` became `10`. Every
  character that is not a digit, dot or minus is removed without a sign. With `format` set the display shows `12,50 €`,
  which invites a comma. Evidence: `m01-forms/repro.log` case `number`, `number.png`.
- U9, picker part (m01-11): `new FormControl('2026-12-17')` gives `TypeError: d.getMonth is not a function`; `new Date('nonsense')`
  gives `RangeError: Invalid time value`. Dates from JSON arrive as ISO strings, so this is the first thing a CRUD form meets.
  Evidence: `repro.log` cases `date-string`, `date-invalid`.
- U11 (m01-12): select already has `compareWith` (`select.ts:162`) and its guide recommends it; combobox and multi-select do not.
  Evidence: `repro.log` cases `combo-object`, `multi-unknown`.
- U13 (m01-07): clicked "Day" twice, ArrowRight (Week picked), ArrowLeft: focus on Day, value still `week`. Safari does not
  focus buttons on click, so there the flag would be stale after every click (not tested in Safari). Evidence: `segmented.png`.
- U14 (m01-10): typed `123456` (the app sets `busy`), pasted `999999`: two overlapping verification calls; the second can use
  up a rate-limited attempt. Evidence: `otp.png`.

### Overlays, navigation and save bar (m02)

- U1 (m02-04): on the showcase `/save-bar` at Instant, changed Name to "changed by the user", opened "Stage background",
  Escape, opened it again within four seconds, Escape: the field was back at "Ruby Labs". ng-primitives closes menus,
  popovers, selects and tooltips on Escape without `preventDefault`, and `RubyHotkeys.dispatch` only skips prevented
  events. Dialogs are safe because they push a modal scope. The guide warns keys are not scoped to the bar
  (`save-bar.md:98`) but not this. Evidence: `m02-overlays-services/proofs3.cjs`, `proofs3.log`,
  `save-bar-armed-by-menu-escape.png`, `save-bar-discarded-by-menu-escape.png`. Known across the run (c); see p11 in `user-testing.md`.
- U3 (m02-03, m04-u-22): appended two native radios with one name and an iframe to the active `/tabs` panel at speed 3,
  clicked another tab: `a.checked` went `true` to `false` two frames later and stayed. No `change` event fires, so forms
  submit the wrong value, and at Instant it does not happen, which hides it. The stepper strips nested ids
  (`stepper.ts:187-188`), tabs strip only the root id. m04 found the same id doubling in the content swap from source.
  A second m02 instance (`proof1.cjs`, `proof1.json`) agrees and adds that the radio stays checked at Instant.
  Evidence: `m02-overlays-services/proofs.cjs`, `proofs.log`.

### Effects, pixel, charts and package (m04)

- U4 (m04-u-01): `+token.text` is NaN for these digits, so the strip transform is `translateY(calc(NaN * ...))`. Evidence:
  `m04-visual-and-package/proofs.log` sections "04", `04-sliding-number-locales-1234.png`, `04-sliding-number-locales-5678.png`.
  Known across the run (d); see p13 in `user-testing.md`.
- U5 (m04-u-03): control 300px above the bottom reached opacity 1; the 140px one stayed at 0 with its animation paused
  after 3.4 s. A short landing page, a footer block on a tall screen or a dialog body loses its last section.
  Evidence: `proofs.log` sections "05", `05-inview-gap-140.png`, `05-inview-gap-300.png`.
- U6 (m04-u-02): text, tel, url, search and password work; email and number have a null `selectionStart`. Evidence:
  `proofs-caret.log` section "02", `02-caret-email.png`, `02-caret-text.png`.
- U7 (m04-u-04): 4 errors on load, 23 more from one scroll and four pointer passes. Only `living-maps.ts:63` catches; only
  the living ASCII guide mentions CORS. Evidence: `proofs.log` sections "01", `01-pixel-cross-origin.png` (second slot blank).
- U9, chart part (m04-u-05) and U10 (m04-u-06): the bad chart stops change detection for the view, so the good chart beside
  it has no line either. Evidence: `16a-chart-invalid-date.png`, `16b-chart-nan-infinity-null.png`. The sparkline shows the
  same `null` dip and `NaN` wipe (m03-12, `m03-content/sparkline-nan.png`).

### Content (m03)

- U16 (m03-07): 200 tags gave 200 `valueChange` events and 1.3 s to the next paint; 1 000 gave 64 s. Each tag is also
  announced on its own (source). A bound form validates 1 000 times; an app that saves on change sends 1 000 requests.
  Evidence: `m03-content/browser.json` key `tag input paste`.
- U17 (m03-08): 3 000 tokens, one per frame; a fenced `ts` block went from 17 ms to 75 ms a frame. Each word is a `<span>`.
  Evidence: `browser.json` keys `stream prose …`, `stream code …`.

## Verdict per folder

All 24 folders under `projects/ui/src/lib` were covered. Every reviewer is a Mythos 5.2 instance.

| Folder | Reviewed by | Security result | Usage result | Clean |
| --- | --- | --- | --- | --- |
| actions | m02 | None found | U48, U51 | No |
| ai | m03 | S1 (markdown fence), S2 via streaming text, S10 (attachment, message buttons) | U17 | No |
| blocks | m04 | None found | U5 via `ruby-block`, U37, U38, U61, U62 | No |
| charts | m04 | S13 (large series) | U9, U10, U19, U20, U37, U63 | No |
| choice | m01 | None found | U13, U32 | No |
| data | m03 | S1, S2 (highlighter), S13 (code block, sparkline) | U9 (relative time, timeline), U10 (sparkline), U46, U47 | No |
| display | m03 | S12 (avatar), S14 (collapsible) | U44 | No |
| effects | m04 | S10 (view transitions, route swap) | U3 (content swap), U4, U5, U21, U40, U57, U58 | No |
| extras | m03 | None found | U16 | No |
| feedback | m02 | None found | U25 | No |
| fields | m01 | S15 (file upload guide) | U2, U12, U14, U15, U27, U28, U29, U31, U33, U36 | No |
| foundations | m02 | None found | None found (shape and fuse code scanned, not read line by line) | Yes |
| gradient | m04 | None found | None found | Yes |
| icons | m03 | None found | None found (one of 4 901 generated set files opened; `morph.ts`, `hints.ts` scanned) | Yes |
| layout | m04 | None found | U22, U59 | No |
| media | m03 | S12 (image, lightbox, video) | U42, U43, U45, U47 (image `lazy`) | No |
| navigation | m02 | S6, S7 | U3 (tabs, stepper, nav menu), U23, U24, U49, U53 | No |
| overlays | m02 | None found | U1 (floats push no hotkey scope), U50, U52, U54 | No |
| patterns | m02 | None found | U1 (save bar) | No |
| pickers | m01 | S3, S4, S5 | U8, U9, U11, U30, U34, U35, U37 | No |
| pixel | m04 | None found | U7, U39, U56 | No |
| services | m02 | None found | U55 | No |
| showpiece | m04 | None found | U18, U41, U60 | No |
| signature | m04 | S11 (smooth caret, auto-fit) | U6, U63 (expand gallery) | No |

## CSP and SSR

Merged from the four reviewers' tables. CSP results were measured in Chromium by m03 and m04; SSR was never run by any
reviewer, so every SSR line is read from source.

### What a strict policy needs

| Area | Policy it needs | Measured |
| --- | --- | --- |
| Every component | `script-src 'self'`; `style-src 'self'` plus Angular's nonce (`ngCspNonce`) or `'unsafe-inline'`, because Angular adds component styles as `<style>` elements. No `unsafe-eval`, inline script, `blob:`, `data:`, worker or WebGL need. Styles set through the CSSOM or `element.animate` are not blocked. | m03: 42 `style-src-elem` violations without a nonce, styles load with it. m04: 19 style elements blocked without a valid nonce, 0 violations with it |
| Trusted Types | `require-trusted-types-for 'script'; trusted-types angular angular#bundler` passes: no HTML or script sinks | m03 and m04: no violation |
| `ruby-attachment`, `ruby-message-buttons` | `style-src-attr 'unsafe-inline'` until S10 is fixed | m03, browser |
| View transitions, route swap | `'unsafe-inline'` until S10 is fixed (style element without nonce, `setAttribute('style')`) | Source only (m02, m04); m04's test app had no router |
| Shape engine, motion blur | Nothing extra: SVG built with `createElementNS`, referenced as same-document `url(#id)` | m01, m02, m03 |
| `ruby-color-picker` | `img-src` decides where an injected `url()` goes until S3 is fixed | m01 |
| Image, avatar, lightbox, compare | `img-src` for the app's image hosts | m03 |
| Video | `media-src` for the clip, `img-src` for the poster; requests metadata on render (`preload="metadata"`) | m03 |
| Pixel effects | `img-src` for the image host, which must send CORS headers with `crossorigin` on the image (U7) | m04 |
| Prompt composer dictation | `Permissions-Policy` allowing `microphone`; Chrome speech recognition sends audio to a server (in the guide) | m03 |
| Instant navigation | `script-src 'self'` for the app's own lazy chunks | m02 |
| Storage | `RubyMotion` and `RubyTheme` use `ru-speed`, `ru-theme`, `ru-speed-chosen` (validated, wrapped in `try`); the command menu's `ru-command-recent` holds ids only and is shared by every user of the browser profile | m02 |
| Docs | No guide mentions CSP or `ngCspNonce`; m04 suggests one line in `docs/README.md` | m04 |

### What breaks on the server

| Area | Server behaviour (source) | Reviewer |
| --- | --- | --- |
| Most components | DOM work sits in `afterNextRender`, `afterRenderEffect` or handlers, which do not run on the server | m01, m02, m03, m04 |
| Collapsible content, reasoning | `new MutationObserver` in the constructor; expected `ReferenceError` (S14, unconfirmed) | m03 |
| `RubyThemeWatch` | Would throw if injected on the server; it is unused (U55) | m02 |
| Dialog, toast | `new MutationObserver` in constructors; safe only because they are never created on the server | m02 |
| Shaped surfaces | No paint until hydration (open decision 6 in `docs/decisions.md`); CSS fallback paint until then | m01, m02 |
| Ids | Module-level counters (`shape.ts:51`, `menu-fuse.ts:87`, `effects.ts:8`, `fieldset.ts:3`, sparkline, sortable list, model picker, live blur, ng-primitives `uniqueId`) keep counting across requests, so server and client ids differ. No user data is held there | m01, m02, m03 |
| Auto skeleton | Nothing marks the region as loading, so sample rows from `skeletonSamples` are server HTML text until the client takes over | m02 |
| Theme | Applied after bootstrap, so a stored theme that differs from the device flashes on first paint | m02 |
| Date pickers | `matchMedia` guarded; server renders the popover form, client switches to the sheet below 560px | m01 |
| `ruby-kbd`, `rubySearch` | `navigator` guarded; server renders Ctrl, Apple clients swap to ⌘ after hydration | m01 |
| `ruby-dropzone` | `document.createElement` through the injected `DOCUMENT`; works with the server DOM | m01 |
| `ruby-otp` | Fine on the server; an invalid `pattern` throws on the first key press, not at startup | m01 |
| Instant navigation, keep-alive, nav cache | `start` returns on the server; caches are root-scoped, so per request | m02 |
| Prompt composer | `globalThis.navigator?.` guarded | m03 |
| Pixel effects | Canvas and WebGL are browser only; the plain image is the server output | m04 |
| Charts | Formatters use the server's locale and time zone, so date labels can differ from the browser's (unconfirmed) | m04 |
| Lazy | Off on the server (`lazy.ts:89`); no cross-request state | m04 |

The wider SSR failure (prerendered pages lose their content) is known across the run as (e); see p09 in `user-testing.md`.

## Package, dependencies and workflows

From m04 only.

| Item | Finding |
| --- | --- |
| Publish workflow | S9: one job with `id-token: write` runs `npm ci` with scripts, builds and publishes; starts on `release` and on `workflow_dispatch` from any branch; no reviewers, no tag check, no tests |
| Other workflows | S16: actions pinned to major tags; `pages.yml` gives `pages: write` and `id-token: write` to the build job; checkout keeps credentials; no Dependabot or Renovate. `check.yml` and `bombadil.yml` are fine: read-only permissions, `pull_request`, no credential persistence, untrusted values through `env` |
| Dependencies | S17: one moderate advisory, `css-what`, build-time only. `projects/ui/package.json` peers and the single `tslib` dependency are right. `@floating-ui/dom` in the root `package.json` is not imported by the library but is a peer of ng-primitives, so it stays |
| Package contents | U26: `fesm2022` is 19.7 MB; `icons-CGLSXPl8.mjs` is 6.56 MB and about 30 entry points import it; source maps add 10.4 MB with full TypeScript source; `exports` has no `./styles` although the README uses `@reazndev/ruby-ui/styles/ruby`. Built files contain no external URL beyond the SVG namespace and import only Angular, ng-primitives, rxjs and the package itself. There is no `projects/ui/ng-package.json`; packaging lives in `angular.json` |
| Fonts | Ship with their OFL texts; the "Figtree Round" name is allowed (no Reserved Font Name) |
| Licence note | `signature/hover-expand-gallery.ts:14-15` says it is "inspired by Skiper UI's ExpandOnHover"; m04 did not check that project's licence |
| Palette Worker | S8 and S18. On the good side: it validates output as `#rrggbb`, refuses credentials, ports, IP literals and local names, applies that to redirects, caps time and pins exact dependency versions |

## What works well

- No injection sink anywhere: chat text, code, file names and labels reach the DOM as text; URL bindings go through
  Angular's sanitizer, so a `javascript:` crumb is neutralised (m01, m02, m03, m04).
- The markdown parser produces no links, images or HTML, so a model cannot inject markup or a tracking URL; 1 MB of prose parses in under 0.5 s (m03).
- Cleanup is consistent: every listener, observer, timer and frame loop traced has a release on destroy. No leak of that
  kind was found (m01, m02, m03, m04).
- Scroll locks and focus traps cannot stick: the dialog, lightbox, sidebar drawer and morph dialog all release them, also when destroyed while open (m02, m03, m04).
- `RubyHotkeys` scopes are a stack and `ruby-dialog` pushes a modal one, so page shortcuts cannot fire under a dialog (m02).
- Instant navigation shares the router's own loaders, so a prefetch and a real navigation make one request, and other-origin, download and new-tab links are filtered (m02).
- Stored theme, speed and recents are validated and wrapped, so poisoned `localStorage` cannot break startup (m02).
- `RubyFormControl` keeps one path for user changes and one for form writes; model, form and view stayed in sync outside the listed cases (m01).
- Autocomplete handles IME composition and already avoids the reserved `all` value; the language icon lookup already uses a `Map` (m01, m03).
- Missing companions fail loudly: `rubyToggle` outside a group and `ruby-radio` outside its group throw injector errors (m01).
- A strict nonce CSP with Trusted Types runs the tested pages with 0 violations, apart from S10 (m03, m04).
- WebGL context loss and restore are handled (m04, source). The roster `hue` input did not fetch a crafted URL (m04).
- The guides' Gotchas sections already name most traps (tree, table selection, relative time, password meter) (m01, m03).

## Not covered

| Reviewer | Not run or not checked |
| --- | --- |
| m01-forms | Six findings read only (S15, U33 to U36, and the picker part of U37). Safari (U13). A real touch device (U35). Whether a native form blocks submit on the OTP input (U31). No server was started; Playwright served the build through request interception |
| m02-overlays-services | Not allowed to build; the showcase cannot change component inputs, so 12 of 15 findings are read only (S6, U23 to U25, U48 to U55). `foundations/shape/*`, `foundations/fuse/fuse.ts`, `indicator.ts`, `measure.ts`, `pagination.ts`, `toc-rail.ts`, `button*.ts`, `fab.ts`, `split-button.ts`, `toggle-button.ts`, `toolbar-group.ts`, `patterns/settings`, `patterns/appearance`, `command-menu.ts` template and `sheet-drag.ts` scanned for sinks only. `view-transitions.ts` nonce and Trusted Types not checked |
| m03-content | A real server render, Firefox, WebKit, ng-primitives and CDK internals. Sparkline spread, referrer policy, collapsible SSR, video signals and most of U47 are read only. `icons/morph.ts` and `hints.ts` scanned; one of 4 901 generated icon files opened. Timings taken at load average near 78 |
| m04-visual-and-package | The live Worker (no requests sent by rule), view transitions and route swap under CSP (no router in the test app), an optimised consumer build for bundle size, any SSR run, and the Skiper UI licence. U19 to U28 read only |

Known across the run but not hit by these four reviews: (a) the sidebar build failure NG3004, (b) the unstyled body,
(f) the custom brand colour in system dark mode, (g) a menu that opens a dialog staying on top. See `user-testing.md`,
`showcase-qa.md` and `docs-audit.md` in this folder.
