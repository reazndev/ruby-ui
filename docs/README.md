# ruby-ui docs

| Doc | What it covers |
| --- | --- |
| [components/](components/README.md) | **Start here to use a component.** One usage guide per component (when to use, quick start, API, options, patterns, design advice, a11y, gotchas) and an index with "Which one?" tables. |
| [configuration.md](configuration.md) | Set component defaults for the app or a subtree. Configure the theme, motion, labels, icons, overlays, dates and opt-in features with `provideRuby()`. Includes server rendering and CSP. |
| [design.md](design.md) | Colors, type, the lowered-first layers, the shape engine, inverted corners and the current knob values. |
| [motion.md](motion.md) | Speed setting, easing and the motion rules every component follows. |
| [labels.md](labels.md) | Translating the text components show and announce with `provideRubyLabels`. |
| [restyling.md](restyling.md) | The public `--ruby-*` variables each component reads, the global tokens, and the stable hooks. |
| [api.md](api.md) | Selectors, bindings, payloads and defaults. |
| [maintaining.md](maintaining.md) | Build the docs, update examples and review project decisions. |

You can import a component by name (`@reazndev/ruby-ui/line-chart`) or by category
(`@reazndev/ruby-ui/charts`). Both paths export the same `RubyLineChart`.
The theme follows the device until a user picks a mode. Read `RubyTheme.mode()`
or set the initial mode in `provideRuby`. The root element carries `data-theme`.

For a coding assistant, start with [llms.txt](https://ui.rubylabs.design/llms.txt).
The package includes the same index and a single-file reference, `llms-full.txt`.

Treat the pixel, effects, showpiece, signature, gradient and AI entry points as
experimental. Check their changes before upgrading. The showcase has Chromium
screenshot tests. These cover rendering, not accessibility conformance. See the
[accessibility audit](research/night-2026-11-20/a11y-audit.md) for the scope of manual checks.

## License and compatibility

Ruby UI 0.1.0 uses the [MIT license](../LICENSE). Keep the copyright and permission notice
with copies. The bundled fonts and icons keep their own licenses.

The examples target 0.1.0. Follow the [local package instructions](../README.md#install)
until that version is available on npm. For supported Angular versions and breaking changes,
see the [release policy](changelog.md#release-policy).

## Browsing components

Install ruby-ui once per app. The Installation page covers npm, the global SCSS import and the
`provideRuby()` call.
Try the controls on the homepage. Select a component name to open its examples.
The Template and TypeScript tabs show the first 12 lines of each file. Choose **Show more**
to reveal the remaining lines. Copy takes the entire selected file, even when the example is
collapsed. The settings above each preview stay out of the code.

Under API reference, a `?` marks an optional input. Expand a property to see its full type,
default value and a copyable Angular example when one is available.

Import a component family such as `RubyCardImports` once in your component's `imports` array.
It includes `RubyCard` and `RubyCardAction`. You can still import each part separately.

### Migrating existing apps

The prefix changed from `ru` to `ruby` without aliases. The npm package stays the same.
Update Angular templates (`ruButton` to `rubyButton`, `<ru-card>` to `<ruby-card>`), TypeScript
(`RuCard` to `RubyCard`, `ruPlus` to `rubyPlus`), providers (`provideRuToaster` to
`provideRubyToaster`) and constants (`RU_SPEEDS` to `RUBY_SPEEDS`). Old import arrays such as
`RU_TABS` become `RubyTabsImports`. Update CSS selectors, custom properties and data attributes
that target the old prefix. The saved theme, motion and command history keys stay the same.

These components and their import groups have been removed. Update the imports and templates together.

| Removed | Replacement |
| --- | --- |
| `RubyWell`, `RubySurfaceImports` | Import [RubySurface](components/surface-and-well.md), set `rubySurface="-1"` and add 6px padding for the old spacing. |
| `RubyToolbarSeparator` | Import `RubySeparator` and use `<ruby-separator orientation="vertical" />` in a horizontal [toolbar](components/toolbar.md). Use a horizontal separator in a vertical toolbar. |
| `RubyStateView` | Use [RubyEmptyState](components/empty-state-block.md) with `variant="row"` and project the action. Add `role="alert"` for a failed request. |
| `RubyPageHeader`, `RubyPageAction`, `RubyPageHeaderImports` | Put the heading, button and [overflow menu](components/menu.md) in a `<header>`. |
| `RubyTopBar` | Give a `<header>` sticky positioning and use a raised surface for the controls. |
| `RubyMeta`, `RubyMetaItem`, `RubyMetaImports` | Group inline text and icons with flexbox. [Relative time](components/relative-time.md) still works on its own. |
| `RubyFaq`, `RubyFaqItem` | Put an [accordion](components/accordion.md) inside a [block](components/block-frame.md). |
| `RubyBento`, `RubyBentoItem`, `RubyBentoImports` | Use [RubyGrid](components/stack-cluster-grid.md) for equal tiles or CSS Grid for mixed spans. |
| `springEasing()`, `springCurve()`, `RUBY_BOUNCE` | They only returned the ease-out curve. Use `RUBY_EASE.out` as the CSS easing, drive moves in script with `RubySpring`, and drop `RUBY_BOUNCE` arguments: `new RubySpring(0)`. |
| `RubyShowcaseFrame`, `RubyShowcaseLook` | Put the preview and [code block](components/code-block.md) in [tabs](components/tabs.md) or side by side. |

### Navigating the docs

Use **Copy for AI** at the top of a component page to copy setup instructions, the matching
Markdown guides when available and the first Angular example. The button only writes to
your clipboard. Motion speed, theme and site colors are at the bottom of the sidebar.

Press `/` to search and Enter to open the first result.
On phones the search field stays above the grid. Click the npm command at the bottom to copy it.

Core groups related controls under one entry. Use the switcher above a demo to see other versions.
Showpieces includes full examples such as the landing page and sign-up flow, plus Hover roster.
Experimental collects motion and pixel effects. The sidebar lists Foundations separately.
Search covers all collections and opens matching variants directly.
