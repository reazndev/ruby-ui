# Prompt for the next performance agent

A really cracked engineering friend looked at ruby-ui (@reazndev/ruby-ui, Angular 22 + SCSS,
repo reazndev/ruby-ui) and told me there's a 10x runtime speed improvement in here, and that we're
only seeing a fraction of it. I can't find it. Find it.

The goal isn't faster docs. Somebody random installs this library in their own Angular app,
uses our components, and never reads our docs. Their pages should render, react and change routes
faster than the same app built on any other component library, and close to what a static Astro
page manages. Fast must be the default. Count an opt-in only if a typical app would turn it on.

## Where we are (measured, don't take my word for it)

- Work on the branch `perf/next`. It starts from `perf/astra` (894ffe7), which holds:
  frame-batched measuring (`rubySizes`), a faster G2 shape engine, a smaller DOM, a route swap
  plus keep-alive, `*rubyLazy`, Astra's keep-alive fix, the faster highlighter and the
  docs-index fix.
- Read `tools/perf/reviews/2026-12-14/README.md` first. It has the numbers, the traces, the raw data
  and the scripts.
- The real numbers are worse than the old headlines. The frame proxy says ~120 ms median across
  20 showcase pages. The browser's own presentation time says ~200 ms median, ~270 ms p90, and no
  page under 100 ms.
- Table, time to a real visible row at 1× CPU: ~330 ms first visit, ~400 ms keep-alive revisit,
  ~450 ms cold. At 4×: 1.0–1.7 s.
- From traces: a first visit is about 200 ms of script, because the whole page is built before the
  first frame. A revisit is layout and paint (~160 ms), because the kept page comes back whole,
  with the sections `*rubyLazy` had deferred.
- Known leads, not limits:
  - Universal selectors that test every SVG node.
  - The restyle of `<html>` caused by `data-ruby-vt`.
  - Vendor forced layouts in the CDK table and ng-primitives.
  - `content-visibility` on kept pages. It clips paint, so it never goes on a component host
    that has a shadow.
  - Heavy components that defer their own offscreen work (table rows, highlighting, charts,
    shapes).
  - Prebuilding the next route during the 250 ms hover so the click only attaches it.
  - One provider that makes the fast route layer the default.

Don't stop at the leads. Question the architecture: Angular's rendering path, how the shape engine
draws, whether CSS work can move to the compositor, what runs before the first frame and why.
Profile before you guess. Be ambitious. Try what normal people wouldn't, and throw it away if it
doesn't pay off.

## Hard rules

1. The look doesn't change. Keep the G2 corners and the shape engine (you may rebuild its
   insides), inverted corners, lowkey 3D, tokens, both themes, and the motion rules in
   AGENTS.md and docs/motion.md. Default motion stays as it is. Settled screenshots of every page
   you touch must be pixel-identical in light and dark. Anything visibly different goes to the
   owner for approval and doesn't land without it.
2. Behavior and accessibility don't regress. Keyboard, focus, ARIA, find in page, and state kept
   on revisit. Check Table sorting and selection, menus, dialogs and tabs by keyboard.
3. Measure what users see:
   - Primary metric: the browser's presentation time, or a real content element visibly painted.
     Not a rAF proxy, a heading, a skeleton or an earlier paint. `tools/perf/nav-bench.mjs`
     rejects a ready element that isn't real content.
   - Report cold, first hover (fresh context) and revisit separately, at 1× and 4× CPU.
   - Use production builds and interleave the builds in each wave. Use ≥10 samples per cell,
     report misses, and save the raw JSON.
   - Also test a plain Angular app outside the showcase (a router with three routes using table,
     tabs, card, code block and a chart, no docs kit). That's what a random user gets.
4. No gaming. Never make a page faster by showing less content at the measured moment, changing
   the fixture, or dropping samples. If a fix moves work instead of removing it, measure where it
   went.

## Targets

Real content visible under 100 ms p90 at 1× on every tested page, in both the showcase and the
plain app, with no feature removed and no visible change. If you get there, keep going toward
50 ms.

## Workflow

- Work on `perf/next`, one idea per commit, each with before/after numbers in the body.
- Commit messages: unslop style, a `Changelog:` trailer, and `Component:` where components changed.
  After building, run `node tools/changelog/build.mjs` and commit its output with
  `Changelog: skip`.
- Don't open or merge PRs, and don't touch main.
- When you think you're done, you're not. Profile again and find the next biggest cost.
- Finish with a report under the headings Done / Where to see it / How to test / Needs you, with
  tables for both benchmarks.
- List every public API change, opt-in, and possible visible difference under Needs you.
