# Explore the showcase with Bombadil

Run `npm ci` and `npx ng build showcase` first. Use Node 26 and put Chrome or Chromium on
your PATH. The pinned Bombadil package includes the CLI for Linux x64 and arm64 and macOS arm64.

```sh
npm run bombadil
npm run bombadil -- dialog
npm run bombadil:overnight
npm run bombadil:replay -- /absolute/path/to/trace-0.bin
```

The runner serves a copy of the build on 127.0.0.1 port 43792. Run one command at a time.
Rebuild after changing a component. The copy sets the theme and speed before Angular starts.
The source and the production build stay unchanged.

The first command explores the site for two minutes. A route name focuses clicks on examples
and open overlays. The overnight command rotates through four-minute batches with a single
browser worker and 45-second sessions. It checks elapsed time and output size between batches
and stops after five hours or 8 GiB. Allow room for the last batch to finish.

Each batch prints its directory under `~/.cache/ruby-ui/`. Keep the trace, run.log and
scenario.json together. Only replay traces you created locally. Replay needs the same build,
specification and browser version and can diverge if timing changes.

```sh
npx bombadil browser inspect /absolute/path/to/trace-0.bin
npx bombadil trace /absolute/path/to/trace-0.bin --json
```

Inspect the first violation and the actions before it. Confirm the behavior in the demo,
then add a deterministic regression test before fixing it. A browser launch failure or a
divergent replay does not establish a component bug.

## Checks

All suites include Bombadil's exception, rejection, console and HTTP checks. Component suites
add keyboard input and allow animations to finish before reporting a persistent problem.

- Overlays check modal focus, dialog backdrops and page scroll locking.
- Pickers check active option references and single selection.
- Navigation checks that a tab list has at most one selected tab.

Use the action log to confirm the run reached the control you wanted to test. A narrow
Chromium viewport covers layout, not physical touch gestures.

## Check interrupted height animations

Build the showcase and run `node tools/perf/serve.mjs dist/showcase/browser 43792`.
In another terminal, run `node --test tools/bombadil/animate-height.test.mjs`.
Set `CHROMIUM_PATH` if you use a separate Chromium binary. The tests switch account modes
and remove several files while rows are moving. They fail if Chromium reports a resize loop.

## Pull requests and scheduled checks

GitHub Actions runs the Bombadil workflow on pull requests. After the workflow lands on
the default branch, it also runs at 01:17 UTC daily and 04:17 UTC on Sundays. The Actions
tab lets you start either scheduled check manually.

| Run                                         | Browser time                                              | What it exercises                                            |
| ------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------ |
| Pull request                                | 5 minutes for one target, 10 for two to four, 15 for more | Changed pages, examples and components, then their consumers |
| Shared foundations, tokens or global styles | 30 minutes                                                | Direct consumers first, then broader coverage                |
| Nightly                                     | 2 hours                                                   | Edits from the past 24 hours, then common interaction flows  |
| Weekly                                      | 8 hours                                                   | Every registered page across two parallel four-hour jobs     |

Builds, trace decoding and comparisons add time. Each job rotates theme, viewport and speed.
If the time limit expires before the first browser state, the runner retries once in a
`retry/` subfolder with twice the time or 30 seconds, whichever is longer. A second timeout
or an unreadable trace fails the job.

A narrow viewport exercises layout. The context menu action dispatches a synthetic event.
Neither covers a physical long press.

Run these commands from the repository root. The plan needs Git history and dependencies.
The browser commands also need a current production build.

```sh
npm run bombadil:plan
npm run bombadil:changed
npm run bombadil:nightly
npm run bombadil:weekly
```

Local changes include staged, unstaged and untracked source files. The planner compares
against the merge base with `origin/main` by default. Set `BOMBADIL_BASE` to use another
Git ref. CI uses the PR base SHA. The planner follows named TypeScript imports through
exports, component templates and styles, and the routes in the component guides. It uses
section anchors for changed examples with static titles. Pages with dynamic examples use
the page route. Documentation, generated changelog data, tests and individual icon assets
alone skip browser exploration.

### Read the results

Check the Actions summary for interactions on each target, observed states and coverage
gaps. A page load alone does not count. A gap means the run missed that target or ran out
of time. The report counts observed interactions, not every state a component supports.

For a PR, the workflow saves a trace on the first failure and replays up to three distinct
failing traces against the candidate and the base build. It fails the comparison only when
the same issue repeats on the candidate and the base completes the replay without a
violation. Both must exercise the target. Failures on both builds count as existing.
Divergence, missing coverage and findings beyond the replay budget remain unconfirmed.
Build and tool errors can still fail the job. Scheduled exploration reports findings without
a base comparison. The deterministic animation tests run separately on scheduled builds.

To compare locally, set `BOMBADIL_BASE_BUILD` to the matching base build's browser folder.
Without it, local runs report observations. The weekly command runs all eight hours locally.

The workflow keeps summaries, logs and the first trace for each distinct issue for seven
days. Treat fork artifacts as untrusted. Recreate the finding locally before replaying it.
