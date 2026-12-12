# ruby-ui docs

| Doc | What it covers |
| --- | --- |
| [components/](components/README.md) | **Start here to use a component.** One usage guide per component (when to use, quick start, API, options, patterns, design advice, a11y, gotchas) and an index with "Which one?" tables. |
| [design.md](design.md) | Colors, type, the lowered-first layers, the shape engine, inverted corners and the current knob values. |
| [motion.md](motion.md) | Speed setting, easing and the motion rules every component follows. |
| [components-v1.md](components-v1.md) | The v1 component inventory with status, showcase routes, bases, references, priorities and build order. |
| [api.md](api.md) | Selectors, inputs, models and outputs of every component, with the values and default of each option. |
| [changelog.md](changelog.md) | Commit trailers that feed the showcase changelog, and how to rebuild it. |
| [icons.md](icons.md) | The icon set: format, morphing and how to add an icon. |
| [sketch.md](sketch.md) | How the HTML prototype is organised and how to build and screenshot it. |
| [references.md](references.md) | Everything collected as inspiration, with licenses. |
| [decisions.md](decisions.md) | Decisions made so far and the open questions. |
| [picks.md](picks.md) | The record of which versions the user kept on 2026-11-20 (applied). |

Reviews from the night run, kept as records: [a11y-audit.md](a11y-audit.md),
[consistency-review.md](consistency-review.md), [mobile-review.md](mobile-review.md),
[sketch-parity.md](sketch-parity.md).

## Browsing components

Try the controls directly on the homepage. Select a component name to open its full demo.
Press `/` to search and Enter to open the first result.
On phones the search field stays above the grid. Click the npm command at the bottom to copy it.

Core groups related controls under one entry. Use the switcher above a demo to see other versions.
Showpieces includes full examples such as the landing page and sign-up flow, plus Hover roster.
Experimental collects motion and pixel effects. The sidebar lists Foundations separately.
Search covers all collections and opens matching variants directly.

Each demo keeps its route in `projects/showcase/src/app/pages/registry.ts`. List related paths
in the main page's `variants` array, in switcher order. The first page determines the collection.

## Where things stand

The picks in `picks.md` are applied: every component has its chosen version, and where several
were kept they are named options with a default. Run `npm start` and open
http://localhost:4200 to browse the live examples.

`api.md` is generated from the `input()`, `model()` and `output()` declarations. After changing
inputs, run `node sketch/tools/api-docs/extract.cjs && node sketch/tools/api-docs/gen.cjs`. The same
run refreshes the API block of every guide in `components/`, creates a skeleton for a new spec row
and rebuilds `components/README.md` from the guides' frontmatter.

History: the direction was chosen in a long design session on 2026-11-19 that tried about 15
directions and narrowed them to the Linear base with pill controls. The earlier plan doc lives at
https://claude.ai/artifact/PDoz7TD9XFhgpc9cigMCNK and the published sketch at
https://claude.ai/artifact/72jZu45dDZ82NNRyyhAU11. The repo docs here are now the source of truth.
