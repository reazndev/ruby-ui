# Performance review, 2026-12-14

An independent check of three production builds of the showcase:

| Commit | What it is |
| --- | --- |
| `48dfa141` | Astra's starting point. It already contains the five workstreams of `perf/render-pipeline`. |
| `08cfd213` | `perf/render-pipeline`: frame-batched measuring, shape engine, smaller DOM, route swap with keep-alive, `*rubyLazy` |
| `894ffe7` | `perf/astra`, Astra's pushed result. `perf/next` starts here. |

All runs used Chromium 156 headless at 1440×900, with default motion. Each wave ran the three
builds at the same moment, so machine load hit them equally. The raw JSON is in `raw.tar.gz`; the
scripts are in `scripts/`.

## Findings

- **Keep-alive only worked after Astra's fix.** In `08cfd213`, only the page you land on was
  kept: Angular puts the bootstrapped app on the root route, and the check treated it as a routed
  parent. In `48dfa141` and later, every top-level page is kept (3/3 pages reused instead of 1/3).
  This is the largest Table gain.
- **The highlighter rewrite is safe.** Its token output matches the old highlighter on every
  source file in the repo in six languages, and it runs 2.5× faster.
- **The docs index now loads once.** Before, it was fetched again after every visit to
  Installation or the changelog.
- **Keyboard behavior is unchanged.** Table select-all, row selection, and sorting with Enter and
  Space (ascending, descending, none) behave the same in all three builds.
- **Visuals are unchanged.** Settled Table screenshots are pixel-identical in light and dark.
- **The frame proxy is optimistic.** The browser's presentation time (soft navigation and Event
  Timing) lands 80–100 ms after the rAF frame proxy on these pages. Headless Chromium rasterizes on
  the CPU, so the truth on a GPU desktop lies somewhere between the two.
- **`data-exit` stays on a closed collapsible after its animation ends.** This bug is in all
  three builds and is not fixed yet.

## The 20-page benchmark (frame proxy, 10 runs, 200 samples per build)

| | 48dfa141 | 08cfd213 | 894ffe7 |
| --- | --- | --- | --- |
| Median of page medians | 119 | 122 | 148 |
| p90 | 185 | 180 | 214 |
| Pages under 100 ms | 3 | 5 | 0 |
| Browser presentation, median / p90 | 198 / 275 | 198 / 271 | 246 / 323 |

`894ffe7` looks slower because of the benchmark's fixture: between targets it bounces through
`/installation`. In the older builds that bounce dropped the docs index, so the next page
painted before its code examples existed. `894ffe7` keeps the index and draws the examples in the
first frame. When the bounce page is a component page, all three builds land at about 180–190 ms.

## Table, time to a real row (12 samples per cell, 0 misses, every ready row audited as real content)

Click → row, median / p90 in ms:

| Condition | 48dfa141 | 08cfd213 | 894ffe7 |
| --- | --- | --- | --- |
| Cold, 1× | 450 / 537 | 460 / 524 | 436 / 466 |
| Cold, 4× | 1407 / 1596 | 1429 / 1695 | 1344 / 1444 |
| First hover, 1× | 337 / 374 | 329 / 377 | 354 / 418 |
| First hover, 4× | 1138 / 1451 | 1029 / 1385 | 1078 / 1271 |
| Keep-alive revisit, 1× | 420 / 443 | 532 / 589 | 394 / 423 |
| Keep-alive revisit, 4× | 1662 / 2022 | 2059 / 2452 | 1545 / 1728 |

Pointer-down → row is within 10 ms of these numbers.

## Where the time goes on Table (trace, 1×)

- **First visit:** about 200 ms of script. The whole page is built before the first frame. Style
  and layout take another ~70 ms.
- **Keep-alive revisit:** script falls, but layout (~110 ms) and paint (~50 ms) grow. The kept page
  comes back whole, with the sections `*rubyLazy` had deferred.

## Next leads

1. `content-visibility: auto` with `contain-intrinsic-size: auto` on rendered lazy blocks and kept
   pages. Paint containment clips, so never put it on a component host that has a shadow.
2. Heavy components defer their own offscreen work: table rows, highlighting, chart paths, shapes.
3. Remove the universal selectors that test every SVG node, and the restyle of `<html>` caused by
   `data-ruby-vt`.
4. Prebuild the next route during the hover, so the click only attaches it.
5. One provider that makes prefetch, keep-alive and the route swap the default.

## Rerun

```bash
# Serve three production builds on 4301–4303 with tools/perf/serve.mjs, then from the repo root:
tools/perf/reviews/2026-12-14/scripts/run.sh /tmp/perf-out "4301=a 4302=b 4303=c"
```
