# Real-content navigation benchmark

Serve the production outputs in separate terminals using `node tools/perf/serve.mjs dist/showcase/browser 4881` and port 4882 for the candidate. Use `dist/perf-plain/browser` for both when testing the plain fixture. Do not run builds or another browser benchmark at the same time.

```sh
export CHROMIUM_PATH=/path/to/chromium
node tools/perf/content-bench.mjs --bases http://127.0.0.1:4881,http://127.0.0.1:4882 \
  --app showcase --pages table,tabs,line-chart --modes cold,first-hover,revisit \
  --cpus 1,4 --runs 10 --pixels --out results-showcase
node tools/perf/content-bench.mjs --bases http://127.0.0.1:4881,http://127.0.0.1:4882 \
  --app plain --pages table,installation,chart --pixels --out results-plain
node --test tools/perf/content-pixels.test.mjs tools/perf/nav-stats.test.mjs
```

Each sample gets a fresh 1440×900 context with default motion. The browser stays open; OS file and process caches are not cleared. Trials are serial in alternating AB/BA order. Cold starts on Installation (on Table for Installation), disables Ruby prefetch, and clicks with no intentional hover. First-hover allows normal prefetch and waits 250 ms after hover. Revisit primes the target by a real click and goes back to the neutral page before the measured click. In a plain router, a revisit need not retain the view. CPU throttling is CDP renderer throttling, not a slowed network or whole device. `--smoke --runs 1` checks compatibility only.

Read `results.json` after each sample. Each cell has nearest-rank p90, median and misses, with failed attempts ranked last. For n=10 a single miss can still leave a finite p90; require zero misses before claiming success. A missing metric stays null. Never combine first-hover and revisit. All elapsed times are milliseconds.

- `softPresentation`: browser soft-navigation presentation tied to the destination and click interaction. Not proof that the row painted; a shell can appear first.
- `frameProxy`: second rAF observation after an intersecting nonempty element passes the visibility audit. This and `intersection` are diagnostics, not actual paint times.
- `--pixels`: record full-size PNG screencast frames, not a hidden marker. For the first row, code, tab panel or drawn chart path in the active route, compare its settled rectangle against a pre-interaction screenshot. Require at least 25 new high-contrast edges (channel change ≥45 and local contrast ≥35). `pixelMatch` is the first captured post-click frame matching ≥75% of this mask within 24 channel levels. The timestamp is CDP frame metadata minus event time on the same epoch. Scores, matched PNG, rectangle and DOM audit are retained. `downToPixel` includes pointer-down lead. Review matched PNGs for spurious overlap; this criterion is an approximation, not full-page visual parity or a physical display timestamp. Animation, frame sampling and capture overhead can delay matches or cause misses. Compare captures only against other captures. Omit `--pixels` for a separate uninstrumented soft-navigation series.
- `pointerOverLead` records observed intent before click, which may exceed the requested wait. Pre-/post-click long-task overlaps expose some displaced work, not total CPU cost. Keep separate traces when evaluating precomputation.

These files use the repository's locked Playwright version, including its bundled PNG decoder. The original nav-bench.mjs remains unchanged.

Use `--passive` for a separate cross-check. The harness records the click but performs no polling, intersection observation, geometry reads or visibility checks on the critical path. It waits 2 seconds × CPU rate after input, stops any screencast, then audits the settled content. Pass `--pixels` for target frame matching or omit it to isolate soft-navigation presentation without screencast traffic. No rAF or intersection value is reported in this mode. The post-click long-task window is correspondingly longer. Keep this data separate from the usual series.

The plain fixture uses Angular's stock router directly: no showcase, no Ruby keep-alive or prefetch provider. The plain `installation` route is a tabs/card/code integration demo, not a documentation page. A revisit there is ordinary destruction/recreation unless the tested library itself supplies otherwise. The showcase targets the first Table example under `sc-versions`, not a later empty, loading or deferred demo. In both apps the row must be a populated Ruby data row, not an empty-state row.
