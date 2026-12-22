# ruby-ui docs

## Using the library

Start with [installation](../README.md#install). Then use these guides.

| Doc | What it covers |
| --- | --- |
| [components/](components/README.md) | **Start here to use a component.** One usage guide per component (when to use, quick start, API, options, patterns, design advice, a11y, gotchas) and an index with "Which one?" tables. |
| [theming.md](theming.md) | Appearance, light and dark, accent, radius, density and per-component variables. |
| [configuration.md](configuration.md) | Every `provideRuby()` option and feature, component defaults and CSP. |
| [forms.md](forms.md) | Reactive forms, error messages, server errors and a form in a dialog. |
| [ssr.md](ssr.md) | Server rendering, hydration and font preloads. |
| [labels.md](labels.md) | Translating the text components show and announce with `provideRubyLabels`. |
| [restyling.md](restyling.md) | The public `--ruby-*` variables, global tokens, stable hooks and SCSS entry points. |
| [motion.md](motion.md) | Speed setting, easing, `RubySpring` and the motion rules every component follows. |
| [terms.md](terms.md) | Short definitions of layers, wells, caps and other words these docs use. |
| [api.md](api.md) | Selectors, bindings, payloads and defaults. |
| [upgrading.md](upgrading.md) | What to change between versions. |

You can import a component by name (`@reazndev/ruby-ui/line-chart`) or by category
(`@reazndev/ruby-ui/charts`). Both paths export the same `RubyLineChart`. Import a component family
such as `RubyCardImports` once in your component's `imports` array. It includes `RubyCard` and
`RubyCardAction`. You can still import each part separately.

The theme follows the device until a user picks a mode. Read `RubyTheme.mode()` or set the initial
mode in `provideRuby`.

For a coding assistant, start with [llms.txt](https://ui.rubylabs.design/llms.txt). The package
includes the same index and a single-file reference, `llms-full.txt`.

The `pixel`, `effects`, `showpiece`, `signature`, `gradient` and `ai` entry points are experimental.
A minor release can change them. The showcase has Chromium screenshot tests. These cover rendering,
not accessibility conformance. See the
[accessibility audit](research/night-2026-11-20/a11y-audit.md) for the scope of manual checks.

Ruby UI 1.0.0 uses the [MIT license](../LICENSE). Keep the copyright and permission notice with
copies. The bundled fonts and icons keep their own licenses. For supported Angular versions and
breaking changes, see the [release policy](changelog.md#release-policy).

## Working on the library

| Doc | What it covers |
| --- | --- |
| [maintaining.md](maintaining.md) | Build the docs, update examples, release, and how the showcase behaves. |
| [design.md](design.md) | Colors, type, layers, the shape engine, inverted corners and the current knob values. |
| [changelog.md](changelog.md) | Commit trailers and the release policy. |
| [icons.md](icons.md) | The icon set, its format and morphing. |
| [decisions.md](decisions.md) | Decisions made so far and the open questions. |
