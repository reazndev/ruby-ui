# G2 path benchmark

Run `node tools/perf/shape-bench.mjs` from the repository root with Playwright Chromium installed.
The script compares the working tree with commit `37c450e9`. Pass another Git revision as the
first argument to change the baseline. Set `CHROMIUM_PATH` to use a local Chromium executable.

## Baseline and results

Each column gives the median of three runs in Chromium 156.0.8078.4, in microseconds per call.
Lower is faster.

| Workload                       | 37c450e9 | Optimized |
| ------------------------------ | -------: | --------: |
| Resizing card                  |   13.965 |     6.738 |
| Resizing pill                  |    7.617 |     3.027 |
| Chart bar                      |    4.541 |     3.564 |
| Moving tab                     |   30.176 |    20.898 |
| Edge notch                     |   31.250 |    22.949 |
| Cache hit, 16 sizes            |    1.102 |     0.430 |
| Cache hit, same size           |    1.151 |     0.095 |
| Cursor resizing and moving     |    9.912 |     8.447 |
| Cursor moving at fixed size    |    8.398 |     1.009 |
| Unchanged cursor outline alone |    7.129 |     0.028 |

The first five rows measure SVG path generation with smoothing set to 0.6. Shapes include
a focus ring at a 2px offset except for chart bars. Each batch uses 1,024 changing outlines.
The cache rows measure key construction and lookup in the warm 256-entry drawing cache.
They cycle through 16 card widths or repeat one pill size for 32,768 calls per batch.

The cursor tests update an SVG path attached to the document. Each batch has 2,048 updates.
The first two tests include the SVG transform that moves the cursor. The last isolates the
outline update when width, height and radius stay the same. The original cursor rebuilt
the path and wrote the same attribute every time. The optimized cursor checks three numbers
and returns. That shortcut saves about 7 µs per update. It only applies to unchanged outlines.

The benchmark rotates which version runs first, discards three warm-up samples and takes
the median of 13 timed samples. Each sample repeats whole batches for at least 5 ms.
For path generation it reads a character near the end of each result to resolve the string.
It checks path equality, fractional and collapsing focus rings, drawing key collisions and
whether an unchanged cursor writes to the DOM.

These timings exclude Angular, spring animation, pointer tracking, layout and browser paint.
The benchmark reads the final cursor bounds outside the timed loop.

## How much time do SVG writes take?

The `card-svg` and `tabs-svg` cases write the outline and focus ring to two attached SVG paths.
Each batch uses 1,024 different shapes. The third version prepares all strings before timing
so the loop only fetches them, writes them and reads a character for the checksum.

| Median µs per update across three Chromium runs | 37c450e9 | Optimized | Precomputed | Budget for 1,000× |
| ----------------------------------------------- | -------: | --------: | ----------: | ----------------: |
| Resizing card                                   |   19.043 |     8.496 |       0.488 |             0.019 |
| Moving tab                                      |   33.301 |    25.488 |       0.518 |             0.033 |

Even with all geometry prepared in advance, the two writes and loop overhead took about
26 times the card budget and 16 times the tab budget. This control can benefit from browser
caching of repeated strings. It does not measure paint or set a limit on other rendering methods.

## Predicting joined tab paths

Run the prototype on the development build. Playwright reads the build from disk and
instruments the drawing cache in the test page. It leaves the build and the library untouched.

```sh
bun run ng build showcase --configuration development --source-map=false
node tools/perf/tabs-bench.mjs
```

Pass the browser build directory as the first argument for a custom output path.
Set `SPEED` to 0 for Instant, 1 for Swift, 2 for Default or 3 for Calm.

The test clicks between Overview and Settings on the Tabs page. Both panels have the
same height. Only the tab position and width change. At click time the prototype samples
the indicator's easing at 60 Hz for the CSS transition duration. It retains up to 32
drawings for the switch, then clears them. The shared cache gets the first lookup.
On a miss the prototype checks the full drawing key and falls back to live geometry.

After each switch the test regenerates every requested drawing from the measured
geometry and compares the outline, focus ring and inset strings. It also counts how
often a prediction would have matched the final SVG despite a different key.

Each run discards four warm-up switches, then balances both directions across eight
switches per version. Shape time includes preparation, measurement and SVG writes.
Chromium's TaskDuration with threadTicks measures main-thread CPU across the page,
including unrelated work. The sample starts before pointer down and ends 150 ms past
the CSS duration. Frame intervals come from requestAnimationFrame. These measurements
use a development build and exclude the cost of the post-run comparisons.

### Results in Chromium 156.0.8078.4

Times are means in ms per switch. Default combines three runs. Each other speed has one.
The baseline uses the optimized engine already in the working tree.

| Speed   | Switches per version | Live shape time | With predictions | Live page CPU | With predictions |
| ------- | -------------------: | --------------: | ---------------: | ------------: | ---------------: |
| Instant |                    8 |            1.48 |             1.96 |         39.37 |            41.34 |
| Swift   |                    8 |            8.24 |            10.09 |        152.43 |           151.56 |
| Default |                   24 |           11.93 |            14.17 |        200.23 |           204.96 |
| Calm    |                    8 |           18.30 |            22.18 |        286.02 |           291.10 |

At Default, preparing 14 drawings took 2.39 ms per switch. The 95th percentile frame
interval stayed between 33.3 and 33.4 ms in both versions. Instant still paid for the
initial measurement before the prototype detected the zero duration and skipped prediction.

Across the animated speeds, 584 predictions covered zero of the 422 shared-cache misses
by exact key. Five misses had an identical SVG among the predictions. Every returned
drawing matched the live geometry. The largest batch held 22 drawings and 39,181
characters of keys and paths. That count excludes object overhead and temporary allocations.

Keep live geometry for joined tabs. The earlier precomputed SVG test supplied every
future drawing ahead of time. The browser sampled the real CSS transition at different
times and positions, so the prototype spent more time preparing paths than it saved.

## CSS controls on production pages

Both builds used `7a2e7057` with the SVG and cursor optimizations above. The candidate
used CSS faces and focus rings on simple controls. Cards and joined tabs kept SVG.
The [navigation benchmark](content-bench.md) ran in Chromium 156 with default motion,
ten cold visits per build per route, alternating order, no CPU throttling and frame capture.
Use `--pages table,tabs --modes cold --cpus 1 --runs 10 --pixels` with the two builds.

| First matching frame after click | SVG median | CSS controls median |  SVG p90 | CSS controls p90 |
| -------------------------------- | ---------: | ------------------: | -------: | ---------------: |
| First populated table row        |   423.5 ms |            415.3 ms | 456.9 ms |         438.0 ms |
| Active tab panel                 |   340.1 ms |            339.7 ms | 353.2 ms |         357.3 ms |

All 40 captures matched the intended content. CSS won five table pairs and six tab pairs.
The differences are within the variation between visits. The clearer saving was in DOM size.
On the Table page 108 of 169 surfaces skipped SVG and resize observation. Each replaced
20 SVG elements with two spans. The light page had 6,062 elements with SVG and 4,164
with CSS controls in separate snapshots taken after fonts loaded.

At 2× pixel density the sampled card, tab and regular button crops matched in both themes.
On the table crops, 0.065% of light pixels and 0.056% of dark pixels changed by more than
eight levels in any RGB channel. CSS uses circular arcs for checkbox corners and a CSS
outline for focus. A generated G2 clip on cards would also need a matching inner rim and
an unclipped shadow. Keep the SVG paint there.
