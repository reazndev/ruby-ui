# Explore the showcase with Bombadil

Run `bun install --frozen-lockfile` and `bun run ng build showcase` first. Use Node 26 and put Chrome or Chromium on
your PATH. The pinned Bombadil package includes the CLI for Linux x64 and arm64 and macOS arm64.

```sh
bun run bombadil
bun run bombadil dialog
bun run bombadil:overnight
bun run bombadil:replay /absolute/path/to/trace-0.bin
```

Each run serves its own copy on an available loopback port. Use a separate output directory for each run.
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

Build the showcase with `bun run ng build showcase` and run `node --test tools/bombadil/animate-height.test.mjs`.
Set `CHROMIUM_PATH` if you use a separate Chromium binary. The tests switch account modes
and remove several files while rows are moving. They fail if Chromium reports a resize loop.

## Pull requests and scheduled checks

Add the `major-release` label to run the longer check before merging a release PR.
Adding or removing that label restarts Bombadil with the new budget. Other labels leave
the current run alone. For a local release check, run
`BOMBADIL_MAJOR_RELEASE=true bun run bombadil:changed`.

| Run                                  | Browser time | What it exercises                                           |
| ------------------------------------ | ------------ | ----------------------------------------------------------- |
| Pull request                         | 3 minutes    | Changed examples and pages first, then their consumers      |
| Pull request labeled `major-release` | 30 minutes   | Changed targets first, then the rest of the registry        |
| Nightly at 01:17 UTC                 | 2 hours      | Edits from the past 24 hours, then common interaction flows |
| Sunday at 04:17 UTC                  | 8 hours      | Every registered page across two parallel four-hour jobs    |

Both scheduled checks can also run manually from the Actions tab.

Builds, trace decoding and comparisons add time. Each job rotates theme, viewport and speed.
If the time limit expires before the first browser state, the runner retries once in a
`retry/` subfolder with twice the time or 30 seconds, whichever is longer. A second timeout
or an unreadable trace fails the job.

A narrow viewport exercises layout. The context menu action dispatches a synthetic event.
Neither covers a physical long press.

Run these commands from the repository root. The plan needs Git history and dependencies.
The browser commands also need a current production build.

```sh
bun run bombadil:plan
bun run bombadil:changed
bun run bombadil:nightly
bun run bombadil:weekly
```

Local changes include staged, unstaged and untracked source files. The planner compares
against the merge base with `origin/main` by default. Set `BOMBADIL_BASE` to use another
Git ref. CI uses the PR base SHA. The planner follows named TypeScript imports through
exports, component templates and styles, and the routes in the component guides. It uses
section anchors for changed examples with static titles. Pages with dynamic examples use
the page route. Documentation, generated changelog data, tests and individual icon assets
alone skip browser exploration on ordinary PRs.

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
