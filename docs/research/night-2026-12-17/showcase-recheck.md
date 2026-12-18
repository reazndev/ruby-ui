# Showcase recheck, 18 December 2026

Follow-up to [the original sweep](showcase-qa.md) for #163 and #164. I ran Playwright against a local production build. The machine shared CPU with other test processes, so timings below are diagnostic.

## The 41 missing routes

I tested the first interactive example on each of the following routes in Chromium. The desktop pass used light mode at 1280 × 900 and speed 3. I moved keyboard focus forward and back, pressed Space or ArrowRight, dismissed with Escape and exercised pointer hover and press. The mobile pass used dark mode at 390 × 900 with touch emulation and Instant motion. I tapped the control. For both passes I sampled the bounding box and untransformed layout for 600 ms and captured the result.

- **Actions and choice** · button, icon-button, button-group, split-button, toggle-button, copy-button, link, hold-button, floating-action-button, toolbar, checkbox, switch, segmented-control, toggle-group, radio-group, slider, rating, tabs, kbd.
- **Fields and pickers** · form-field, input, textarea, search-field, password-field, number-field, otp-input, file-upload, fieldset, tag-input, listbox, select, autocomplete, combobox, multi-select, calendar, date-picker, date-range-picker, time-field, color-picker, currency-conversion, smooth-caret.

All 82 runs completed without page errors or horizontal page overflow. OTP needed a tap on its visible host, and the number field needed focus on the input. I reran both with those targets. Desktop focus returned to each tested control. In tag-input and multi-select the sampled button disappeared when it removed its chip. The other targets kept their layout coordinates and dimensions through the sampled press. These checks would miss a brief change between samples and do not cover every variant or validate the outcome of every shortcut.

## Reproductions and fixes

| Observation | What happened on this build |
| --- | --- |
| E3, Instant | Two upload demos kept firing a combined 50 interval callbacks in four seconds after completion. The demo now schedules another tick only while a file is uploading. The rebuilt page recorded zero timer and animation frame callbacks in both four-second windows. Chat ran a scripted reply on load, then reached zero animation frame callbacks in the second window. |
| E6, narrow layouts | The icons page overflowed a 320px viewport by 60px. Letting the settings grid shrink removed the overflow. Hover roster stayed within the viewport at 1280px and 390px in RTL. |
| E7, segmented labels | Five labels each had 23–25px for 49–52px of text at 320px and 37–39px at 390px in RTL. The example now scrolls as one group. Both rechecks found no clipped labels or page overflow. |
| E12, focus | Scrolling the last variant into view left 3px of its outline outside the scroller. Inline scroll padding restored the clearance on button, icon-button and hold-button. |

## Measurements that need follow-up

- **E1, navigation.** Navigating through 156 paths three times, returning to button and collecting garbage after each pass gave 45,091, 86,529 and 125,373 DOM nodes. Live elements stayed near 3,827 and listeners at 6,719. A separate run without the DevTools DOM agent and with shorter page dwell times gave 45,583, 61,120 and 77,871 nodes. Ruby keeps five recent routes by design. That accounts for some detached views. A heap snapshot showed the document timeline retaining offscreen blocks through paused entry animations. Both entry directives now cancel their animations on destruction. In a smaller probe over the last 20 routes at speed 1, three passes gave 27,912, 54,986 and 71,579 nodes. Applying the cancellation in isolation to the same browser bundle gave 28,221, 40,750 and 38,921. Repeating the 156-route run with the same isolated cancellation, shorter dwell time and no DevTools DOM agent gave 28,765, 28,863 and 28,892 nodes. The earlier growth of more than 15,000 nodes per pass did not recur.
- **E2, overlays.** I ran two warmups and 50 cycles per trigger at Instant, then forced garbage collection. Live nodes and listeners stayed level for dialog, drawer, popover, menu, select, combobox, context menu, tooltip, split button, navigation menu, command menu and toast. Hover card lost 59 live nodes. Date picker finished with no extra live nodes, one extra listener and ten extra detached nodes. The biggest total node delta was 337 on command menu. A single delta cannot establish continuing growth.
- **E4, layouts.** At 4× CPU throttling one interaction triggered 22 forced layouts inside animation frame callbacks on slider, 12 on sliding number, eight on combobox and six each on select and accordion. The corresponding style recalculation counts were 60, 67, 22, 13 and six.
- **E5, loading.** Across the 82 runs the median decoded JavaScript size was 1.83 MB. At 4× CPU throttling the last observed long task ended at 19.2s on hero, 4.7s on ASCII art, 4.7s on icons and 2.3s on installation. Layout shift scores in that order were 0.005, 0.008, 0.031 and 0.152. The static server served uncompressed files.
- **E8–E10, browsers.** The first color picker preview measured 467.75px in Firefox and 462px in Chromium. All 14 navigation menu triggers expanded on click in WebKit and Chromium. A bare autoplay video and the dither, ASCII and shaders pages stayed alive in Linux WebKit. The footer and five chart routes also loaded with no page errors or horizontal overflow. Other WebKit popup positions still need comparison.
- **E11, shape alignment.** A MessageChannel probe after animation frames sometimes measured a different tile width and SVG outline on hover-expand-gallery. A second probe inside ResizeObserver saw the outline match its delivered width to within 0.1px after each update. The first probe alone cannot establish which pixels the browser painted. This still needs a frame capture on a hardware GPU.

## Data and chart spot checks

At 390px in dark mode I exercised table sorting, toggled series in the line, area, bar and donut charts, and toggled reasoning and accordion disclosure. The first legend in chart states sits under the loading skeleton and did not accept a click. The chart states grid overflowed by 18px at 320px. It now stacks cards when the columns would be narrower than 190px. At 320px and 390px the grid, card, table and virtual list rechecks showed no horizontal page overflow.

## Coverage limits

The unfinished checks outside the 41 routes include the remaining browser and preference matrices, toast stacking, chart gestures, effect variants, fuzzing, motion blur, zoom and fractional DPR. I had no physical phone or hardware GPU for iOS input zoom, long press or living ASCII cost.

## Shell, motion and packaging

The production main script measured 1,033,454 bytes before compression and
353,753 bytes with local gzip. The earlier measurement in #136 was 1,454,704
bytes raw. The deployed site's response included `content-encoding: gzip`.
That header check used the live version, while the size check used this branch.

On a 390px viewport I typed `/zzzz` on the button page. At Instant and Calm the
search field held all four letters. Escape returned focus to the drawer trigger.
Both themes showed a not-found message on an unknown route and the catalog link
returned to the home page.

To reproduce the popover measurement, open the site color form on the colors
page at 1280 × 900. Enter an invalid address and record the popover's bottom edge
for 48 frames starting at submit. At Calm it moved from 810 to 815.34 CSS pixels
as the message grew. With the edge pinned, the range was 809.984 to 810.001 at
Calm and 809.985 to 810 at Instant. The browser check used a local page. A
separate mock verified the Turnstile action, token gating, POST and reset.

The 240px profile hover card aligned the name and join date at x = 532 in both
themes. In the split pane, keyboard collapse and restore returned the start pane
to its original 257.59px width. The two scroll thumbs moved independently.
The right sidebar travelled 224px and restored focus on reopening.
