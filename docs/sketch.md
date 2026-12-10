# The sketch

A plain HTML/CSS/JS prototype of the look and motion. The Angular library is ported from it.

```bash
node sketch/build.js        # writes projects/showcase/public/sketch/{index,builder}.html
npm start                   # then open http://localhost:4200/sketch/index.html
```

| File | What it holds |
| --- | --- |
| `index.src.html` | The sketch page: foundations (colors, layers, type, motion table) and the base preset's components. |
| `builder.src.html` | Style builder: knobs, corner smoothing, primary style, live preview, config export. |
| `src/base.css` | Layout and base CSS for every component, knob defaults, motion tokens. |
| `src/shape.js`, `src/shape.css` | The shape engine and its paint mapping. |
| `src/layers.js` | Layer tokens and paint bundles for light and dark. |
| `src/shared.js` | Preset, motion helpers (`springEasing`, `motionBlur`, `swapContent`, `hoverZone`, `originFrom`), component markup (`COMPONENTS`) and behavior. |
| `src/sprite.html`, `src/bar.html`, `src/jump.html` | Icon sprite and the top control bar. |
| `variants/*.css|json|shape.js` | Optional component versions. Only the notched-badge toast (`c`) remains. |
| `palette.js` | Generates the 14 color scales (`palette.json`, `palette.*.css`). |
| `tools/shoot.js` | Playwright screenshot helper (uses the Chromium build that matches `playwright-core`; `CHROME=<path>` overrides it). |

`build.js` writes `dist/` too (`index.html`, `builder.full.html`) for publishing the sketch as a
claude.ai artifact; `dist/` and the showcase copy are git-ignored.
