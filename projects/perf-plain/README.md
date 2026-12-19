# Plain Angular performance fixture

A small delivery monitor with three lazy routes and Angular's stock router. It uses the normal
Ruby UI component APIs, has no showcase imports, and does not opt into Ruby route prefetch or
keep-alive. The routes cover card, tabs, code, sortable/selectable data table, and an interactive line chart.

For a quick source-build comparison, run:

```sh
bun install --frozen-lockfile
bun run ng build perf-plain
node tools/perf/serve.mjs dist/perf-plain/browser 4881
```

For the installed-package comparison, use the same method for every revision under test:

```sh
bun run ng build ui
node tools/perf/build-plain-package.mjs dist/ui dist/perf-plain-package
node tools/perf/serve.mjs dist/perf-plain-package/browser 4881
```

The latter packs the Angular library and installs its tarball contents in an isolated Angular
workspace with the same locked peers and no Ruby TypeScript aliases. This tests published entry
points and Sass/assets without fetching the current npm release.

Run `CHROMIUM_PATH=/path/to/chromium node tools/perf/plain-smoke.mjs http://127.0.0.1:4881 screenshots`
to check keyboard interactions in light and dark. For timings use the
[real-content harness](../../tools/perf/content-bench.md).
