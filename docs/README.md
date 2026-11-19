# ruby-ui docs

| Doc | What it covers |
| --- | --- |
| [design.md](design.md) | Colors, type, the five layers, the shape engine, inverted corners and the current knob values. |
| [motion.md](motion.md) | Speed setting, easing and the motion rules every component follows. |
| [components-v1.md](components-v1.md) | The v1 component inventory with status, showcase routes, bases, references, priorities and build order. |
| [api.md](api.md) | Selectors, inputs, models and outputs of every component, and which inputs only switch versions. |
| [icons.md](icons.md) | The icon set: format, morphing and how to add an icon. |
| [sketch.md](sketch.md) | How the HTML prototype is organised and how to build and screenshot it. |
| [references.md](references.md) | Everything collected as inspiration, with licenses. |
| [decisions.md](decisions.md) | Decisions made so far and the open questions. |

## How to review the night run

1. Run `npm start` and open http://localhost:4200/picks.
2. Press "Scan all pages" so every page with versions shows up.
3. Open each page from the list and pick a version (A, B, C…) in its version switcher.
4. Press "Copy as markdown" and paste the result into a chat with the agent.
5. The agent then removes the losing versions and the ★ inputs listed in `api.md`.

History: the direction was chosen in a long design session on 2026-11-19 that tried about 15
directions and narrowed them to the Linear base with pill controls. The earlier plan doc lives at
https://claude.ai/artifact/PDoz7TD9XFhgpc9cigMCNK and the published sketch at
https://claude.ai/artifact/72jZu45dDZ82NNRyyhAU11. The repo docs here are now the source of truth.
