# Maintaining Ruby UI

| Doc | What it covers |
| --- | --- |
| [components-v1.md](components-v1.md) | The v1 component inventory with status, showcase routes, bases, references, priorities and build order. |
| [api.md](api.md) | Selectors, inputs, models and outputs of every component, with the values and default of each option. |
| [changelog.md](changelog.md) | Commit trailers that feed the showcase changelog, and how to rebuild it. |
| [icons.md](icons.md) | The icon set: format, morphing and how to add an icon. |
| [references.md](references.md) | Everything collected as inspiration, with licenses. |
| [decisions.md](decisions.md) | Decisions made so far and the open questions. |
| [picks.md](picks.md) | The record of which versions the user kept on 2026-11-20 (applied). |

Reviews from the night run, kept as records: [a11y-audit.md](research/night-2026-11-20/a11y-audit.md),
[consistency-review.md](research/night-2026-11-20/consistency-review.md), [mobile-review.md](research/night-2026-11-20/mobile-review.md).

Records of the user-testing night of 2026-12-17, in [research/night-2026-12-17](research/night-2026-12-17):
[user-testing.md](research/night-2026-12-17/user-testing.md),
[showcase-qa.md](research/night-2026-12-17/showcase-qa.md),
[security-and-usage-review.md](research/night-2026-12-17/security-and-usage-review.md),
[shadcn-comparison.md](research/night-2026-12-17/shadcn-comparison.md) and
[docs-audit.md](research/night-2026-12-17/docs-audit.md).

The central configuration plan, [plans/central-config.md](plans/central-config.md), is approved
and built; [configuration.md](configuration.md) is the guide.

Each demo keeps its route in `projects/showcase/src/app/pages/registry.ts`. List related paths
in the main page's `variants` array, in switcher order. The first page determines the collection.

## Where things stand

The picks in `picks.md` are applied: every component has its chosen version, and where several
were kept they are named options with a default. Run `bun run start` and open
http://localhost:4200 to browse the live examples.

Install the development tools once with `bun run ui:install`. After editing a showcase example,
guide, token or component API, run `bun run docs:check`. It rebuilds
`projects/showcase/public/component-docs.json` and compiles each template and TypeScript pair
with Angular. Run `bun run ui verify` and commit the tracked showcase files and
`projects/ui/design-catalog.json` together. The Pages build also regenerates them.

Edit guides in `docs/components/`. The install and build scripts add complete examples to the
copies in `projects/showcase/public/components/`. Git ignores those copies. If you install with
`--ignore-scripts`, run `bun run docs:guides` before using the Angular CLI directly or running
`bun run ui verify` or `bun run ui show <id> --example`.

`docs:check` also compiles the Quick start of every guide. It reads the first `ts` fence with an
`// imports: [...]` line and the first `html` fence. The lines after `// imports:` become class
members. Types go right after it, before a `// In the component` line.

For consumer checks, build the library first with `bun run ng build ui`. Run
`bun run check:consumers <path-to-fastfm-web> <path-to-daily-guess>` with trusted checkouts.
It builds disposable copies against the pinned package and the candidate. Keep any failures
in the report. The script leaves each original checkout and its lockfile alone.

Keep short templates in `tools/api-docs/usage.mjs`. The generator reads grouped
imports from exported `Ruby…Imports` arrays. It derives the TypeScript from each template
and checks both the short and complete versions with Angular.

The showcase reads examples from `sc-section` and `sc-versions` in each page template. Use a
unique title for each section after the first. The guide's `showcase` and `classes` fields
select which components appear in the API reference.

`api.md` is generated from the `input()`, `model()` and `output()` declarations. After changing
inputs, run `node tools/api-docs/extract.cjs && node tools/api-docs/gen.cjs`. The same
run refreshes the API block of every guide in `components/`, creates a skeleton for a new spec row
and rebuilds `components/README.md` from the guides' frontmatter.

Run `node tools/api-docs/component-paths.cjs` after adding or renaming a public
component, import group or icon. Commit the generated entry points and the package
manifest. The packed consumer check verifies both the runtime and type files.

History: the direction was chosen in a long design session on 2026-11-19 that tried about 15
directions and narrowed them to the Linear base with pill controls. The earlier plan doc lives at
https://claude.ai/artifact/PDoz7TD9XFhgpc9cigMCNK. The repo docs here are now the source of truth.

## README images and films

`tools/media/app` is a small Angular app that shows real components in the Ruby appearance. Its
scenes make the pictures in the README and the trailer films. Build it first, then run what you
need:

```bash
bun run ng build media
node tools/media/readme.mjs images                  # buttons, headings and cards
node tools/media/readme.mjs banner                  # the looping gears
node tools/media/film.mjs take dark dist/media/take.mp4 --stills   # one PNG per second to check
node tools/media/film.mjs take dark dist/media/take.mp4            # 1080p at 60 frames a second
```

`readme.mjs` writes a light and a dark file of each picture to `.github/readme`. Run it again after
a visible change to a component it shows. The film scenes are `take`, `held` and `deck`. `flood.mjs`
joins a dark and a light recording of `take` where the film presses the theme button. Keep the
films in `dist/`, which Git ignores.

The recorder replaces the page's clock and moves it by a fixed step per frame. A slow machine
takes longer to record, but the film stays the same.

## Showcase behaviour

Try the controls on the homepage. Select a component name to open its examples. The Template and
TypeScript tabs show the first 12 lines of each file. Choose **Show more** to reveal the remaining
lines. Copy takes the entire selected file, even when the example is collapsed. The settings above
each preview stay out of the code.

Under API reference, a `?` marks an optional input. Expand a property to see its full type, default
value and a copyable Angular example when one is available.

Use **Copy for AI** at the top of a component page to copy setup instructions, the matching
Markdown guides when available and the first Angular example. The button only writes to your
clipboard. Motion speed, theme and site colors are at the bottom of the sidebar.

Press `/` to search and Enter to open the first result. On phones the search field stays above the
grid. Click the npm command at the bottom to copy it.

Core groups related controls under one entry. Use the switcher above a demo to see other versions.
Showpieces includes full examples such as the landing page and sign-up flow, plus Hover roster.
Experimental collects motion and pixel effects. The sidebar lists Foundations separately. Search
covers all collections and opens matching variants directly.

## Release permissions

Protect the GitHub environment named `npm` with required reviewers and a release
tag rule. Configure the npm trusted publisher for this repository, the
`publish.yml` workflow and the same environment. A release or manual run must
use a tag matching the package version, with or without a leading `v`.
The build job tests and packs the library. Only the publish job can request
an identity token. It downloads the tarball without checking out the repository.

## Overlay review

For each new wrapper, compare its public API with the ng-primitives directive.
List each input and output in the guide as forwarded, configured app-wide or
fixed. Explain any fixed value that protects placement, motion or focus behavior.

## Appearance checks

Run `bun run visual:check` against the Ruby baselines after building the showcase.
For the Base pilot, run
`bun run visual:check --base button tabs switch input select card dialog settings-section`.
Use the same routes and flag with `visual:update` only after reviewing intended changes.
Base screenshots live in `tools/visual/baselines/base`.
