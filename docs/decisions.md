# Decisions

## Made (2026-12-20, live localization and dismissal)

Angular's `LOCALE_ID` supplies the initial formatting locale on the server and in the browser.
An app can change both formatting and built-in labels while components stay mounted. This
supersedes the static locale and label behavior in the central configuration decision. Keep
translations scoped to the app injector. A subtree's label overrides and explicit component
inputs still win. Other component defaults remain initial values.

Dialogs and drawers consult the app's dismissal guard when the user presses Escape, clicks
outside, swipes to dismiss or uses a close control. Keep the panel open while the app decides.
A dragged drawer settles back into place. One attempt can be pending at a time. A rejected
promise leaves the panel open. An explicit programmatic close, for example after saving,
bypasses the user dismissal guard.

## Made (2026-12-20, component API review)

Each component guide should say which behavior the app can override, which content it can
replace and which interactions Ruby handles. Check these boundaries before shipping a new
component. Keep existing behavior when the app leaves new options unset.

Ruby exposes state and events for search, pagination, editing and selection. The app owns
requests, cancellation, caching, URL state, permission checks, validation rules and draft
storage. The same division applies to file uploads. Ruby reports what the user chose and
shows the progress or error the app supplies.

## Made (2026-12-20, component behavior and content)

Use `provideRuby({ defaults })` for behavior that an app repeats across instances of a
component. Use `provideRubyDefaults` in a subtree to override individual settings. An explicit
input wins, followed by the nearest provider that sets that property, the app setting and the
built-in value. An override of `false` or `0` counts. Components read these defaults at creation.

Keep each setting in one place. Existing date, overlay, transition and label settings keep
their keys. Data, selection, loading state and callbacks belong to the component instance.
Keep the config types in foundations so an app can configure a component without importing it.
The [configuration guide](configuration.md) lists the supported settings.

For components that render data, let callers replace content with a named `ng-template`.
Use the same directive when components share a part and its template context. Keep existing
markup as the fallback. Ruby owns the interactive element, focus, accessible name and keyboard
handling. Keep buttons and links out of templates inside interactive elements. Use the data
label for typeahead and keep loading samples out of consumer templates.

Use existing content projection when callers already own the markup. Add a second way to
assemble a component only when a concrete use case requires control of its structure.

## Made (2026-12-20, appearance)

Base is the default for the library. Ruby preserves the original warm palette, pill controls
and Figtree Round. Both share the shape engine, surface layers, motion and component APIs.
The showcase starts in Ruby and remembers its own selection. Apps choose their preset in
`provideRuby` and can switch through `RubyConfig`. App overrides take precedence over presets.

## Made (2026-11-19)

| Decision | Choice |
| --- | --- |
| Name, package, prefix | `ruby-ui`, `@reazndev/ruby-ui`, `ruby-` |
| Stack | Angular 22, standalone, signals, SCSS; ng-primitives 0.132 + Angular CDK 22 for behavior |
| Workspace | Angular CLI: library `projects/ui` + app `projects/showcase` (no Nx, no Storybook yet) |
| Style | Superseded by the appearance decision on 2026-12-20. Ruby keeps pill controls, 20px cards, Linear colors, ruby primary |
| Corners | SVG with G2 smoothing 0.6 for custom outlines, cards and joins. Simple controls use CSS `border-radius`. No CSS `corner-shape` or CornerKit. |
| Inverted corners | Core shape, drawn by the engine |
| Depth | Lowkey 3D on every component. Superseded on 2026-12-11: lowered first, four layers −2, −1, 0, +1. −1 is the default surface, −2 is automatic for a well inside a −1, and +1 is only for floats, knobs and primary buttons (float and raised merged) |
| Nesting | Superseded on 2026-12-11: cards are −1 wells, and wells inside them sink to −2 on their own |
| Hover | Brighten and push in (eased scale); press pushes further. Nothing moves up or down |
| Motion | One global speed; origin, direction, motion blur and no-dead-zone rules (see motion.md) |
| Toast | Notched-badge version |
| Overlay engine | ng-primitives' floating-ui positioning for every floating element; CDK only for a11y, layout, scroll lock, drag-drop, table, tree, stepper |
| Card paint | Superseded on 2026-12-11: `--s1-*` is gone; cards use the −1 field paint |
| Icons | Our own morphable set: Lucide (ISC) and Hugeicons free (MIT) redrawn with round caps and joins, normalized to one fixed anchor count so any icon morphs into any other. Each icon pairs one drawing per set, tagged with its source; Lucide is the default set. Pixel-dot icons are a separate set on one fixed grid |
| Pixel art | Dot-matrix components (Nothing-style): every dot the same size, animated per dot, for loaders, progress and icons |
| Positioning exceptions | Morphing popover/dialog the navigation menu panel and the chart crosshair tooltip place their own boxes (they morph out of the trigger or live inside the bar); every other floating element uses ng-primitives' floating-ui |
| Control heights | One scale for every control: `--h-sm` 28px, `--h-md` 34px, `--h-lg` 40px, each × `--density` |
| Trigger vs field | Superseded on 2026-12-11: triggers (select, combobox, date, time, color) are −1 fields with a chevron, like the fields you type into |
| Ruby on gray | `--accent-fg` for every ruby text, icon and mark on a neutral surface; `--accent` only for ruby fills |
| Layer stacking in apps | App chrome behind a sidebar is −1, the main panel is ground (0), cards inside it are −1 |
| Contrast | Text roles pass 4.5:1 in both themes (`--fg-3` darkened in light); checkbox, radio and switch outlines reach 3:1 everywhere (the edge is their only cue); soft field wells stay soft by default and get 3:1 edges under `prefers-contrast: more` |
| Reduced motion | `prefers-reduced-motion` always wins over a stored speed until the user changes speed on purpose; countdown rings hold still; timers pause on hover and focus |
| Icon buttons | A ghost G2 square is the default; `round` gives a circle. Superseded on 2026-12-11: the `raised` variant is gone; over photos and video use `variant="float"` |
| Buttons | 2026-12-11: only primary and danger are raised; secondary is a quiet flat fill; the `raised` variants of button, button group, copy button, chip, tabs and auth form are removed, and `raised` looks of select, listbox, option list and selectable list are renamed (`field`, `thumb`) |
| Selection | 2026-12-11: the marker on the current item in lists and nav (sidebar, breadcrumbs, pagination, listbox, option list, selectable list, list, accordion tray) is a sunken −1 pill, never raised. Knobs and thumbs of switches, sliders, segmented controls, pill tabs and toolbar toggles stay raised |
| Control labels | 500 14px for every control label (switch, checkbox, radio, settings row), not the prototype's 400 13px |
| Colors from a site (showcase) | A Cloudflare Worker (`tools/site-palette`) renders the page with Browser Rendering and picks the ground by painted area and the accent by where it is used; the showcase rebuilds the ruby scale from the accent and tints the neutrals toward the ground in a runtime stylesheet. The library's tokens stay as they are. Superseded in part on 2026-12-18: the palette math moved into the library (`withRubyPalette`, `RubyPalette`) and the showcase uses it |
| Font | Figtree Round by default, our own rounded cut of Figtree (2026-12-10). It and plain Figtree ship with the library as woff2 files, so no page loads Google Fonts; privacy browsers such as Helium block it and the fallback font threw centring off |
| Monospace | Figtree Round everywhere except code blocks, diffs, kbd-free ASCII art and ASCII renderers, which need a monospace font to align |
| Versions | New components ship 2–3 versions side by side in the showcase; the user picks later (done on 2026-11-20, see below) |
| Removed | All other directions (A–I, Carved/Studio iterations, Notch, Socket, Soft) and their component versions |

## Made (2026-11-20, applying the picks)

| Decision | Choice |
| --- | --- |
| Picks | Every component has its picked version. Losing versions, their inputs and the version-switch classes are deleted; the `/picks` page and the ★ inputs are gone. `picks.md` is the record. |
| Kept options | Where several versions were kept they are named options of one component (`look="tray"`, not `look="B"`), on a shared base, never a second copy. The picked version is the default. |
| Button paint | `secondary` (the default) is the quiet neutral fill everywhere; `primary` and `danger` wear the pillow cap and are the call to action; `raised` is the +1 control cap for triggers, toolbars and icon buttons on a tray. Use these names, not new paints. |
| Fused shapes | One primitive, `ruby-fuse` in `foundations/fuse`, fuses neighbouring "on" items with concave joins (toggle group, rating, toolbar, selectable list, number field, table pills). Do not hand-roll fused groups with `groupShape`. |
| Submenus | An open submenu is part of the parent menu's surface, joined with a concave corner. On phones it opens under its row inside the menu. |
| Accordion | One accordion: `ruby-accordion` with `look` stack (default) or tray, on the split-stack engine. The separate split accordion is gone. |
| Key-value inline | One component (`ruby-meta`) and one page (`/disp-meta`). |
| Loading | The auto skeleton (`[rubySkeleton]`) is the default loading state. Components that load take `loading` and forward it; write no per-component skeleton markup. |
| Instant navigation | `provideRubyInstantNav()` is the prefetch layer: a preloading strategy that hands Angular's own route loaders to a document-wide link watcher (viewport in idle time, hover/focus/press). Optional, on by default once provided; the showcase uses it. Data prefetch is opt-in per route (`rubyPrefetch` + `RubyNavCache`), and pages render at once with `[rubySkeleton]` instead of blocking on resolvers. |
| Scroll fade | One directive, `[rubyScrollFade]` in `layout`, fades scroll edges everywhere (scroll area, option lists, tab rows, dialogs, drawers). |
| Overlay settings | `provideRubyOverlays({ scrollBehavior })` sets what open floats do on page scroll for its part of the app. Menus and other triggers read it instead of replacing it with their own config; unset, menus block and context menus close. Floats keep 8px from the screen edge. |
| Week start | Calendars and date pickers start on Monday. An app-level `provideDatePickerConfig({ firstDayOfWeek })` wins, and each calendar also takes a `firstDayOfWeek` input. |
| Touch targets | On coarse pointers every control's hit area is at least 40px through the shared `touch-target` mixin or the `ruby-touch` class, without changing its look. |
| Off screen | Canvases, marquees, text loops and other loops pause off screen and in hidden tabs. Showcase previews return to their resting state when their card leaves view. |
| Text selection | `::selection` uses the `--selection-bg` / `--selection-fg` tokens (ruby tint), set per theme. |
| Screen readers and rolling numbers | A sliding number announces by default; turn `announce` off where a slider, spinbutton or divider already exposes the value. The slider's `valueText` sets what is read. |
| Curves | Sparkline and charts share the charts' monotone curve; the separate `smoothLinePath` export was removed. |
| Status colours | Set A (green, amber, blue, tomato-red danger) is the only set. |
| Cut | Glyph widgets, device mockup, `ruby-deck` (merged into the carousel as `look="deck"`), split accordion, the dot headline block, magnetic hover, the icon `draw` morph style and the duplicate key-value page. |
| Blocks | Every block with a heading takes `layout` stacked or aside. Blocks stay thin and are built only from library pieces. |

An earlier start of this project (Sep 2026, CornerKit-based) was archived to `~/Projects/ruby-ui-old`.

## Made (2026-12-13, library quality)

| Decision | Choice |
| --- | --- |
| Entry points | One per folder of `projects/ui/src/lib` (`@reazndev/ruby-ui/actions`, `/pickers`, …), listed in the `exports` map of `projects/ui/package.json`. The root keeps only the foundations. The builder bundles all entries in one pass with shared chunks, so services stay singletons. |
| Forms | Value controls (select, combobox, multi-select, tag input and the existing fields) work with reactive, template and signal forms through the shared `RubyFormControl` base. |
| Labels | Every built-in string comes from one `RubyLabels` object; `provideRubyLabels()` overrides any part of it. |
| Restyling | Each component reads `--ruby-<component>-<knob>` variables for size and color, with today's value as the fallback. The variables are public API; other custom properties stay internal. |
| Lint | Bun runs JS and TS lint rules. The Angular compiler checks templates and the TypeScript compiler checks Angular APIs. CI runs lint, tests, both builds and the docs check on every pull request. Consumers can keep their own ESLint setup. |

## Made (2026-12-18, central configuration)

| Decision | Choice |
| --- | --- |
| Central entry point | `provideRuby(config, ...features)` in `@reazndev/ruby-ui` is the single app-wide setup call. Passive defaults (`theme`, `motion`, `style`, `iconSet`, `labels`, `overlays`, `dates`, `transitions`) live in one lightweight `RUBY_CONFIG` token; opt-in subsystems (`withRubyPalette`, `withRubyInstantNav`, `withRubyKeepAlive`, `withRubyToaster`, `withRubyPanelScrolling`) are tree-shakable feature functions exported from their own entry points. `withRubyViewTransitions()` stays in `provideRouter(...)` and reads `RUBY_CONFIG.transitions`. Existing `provideRuby*` functions stay supported as the underlying pieces and for subtree overrides. Locale stays Angular's `LOCALE_ID` (now also read by charts). |
| Style tokens vs API | Global cross-app knobs (radii, smoothing, density, float/card padding, depth, font, focus ring) can be set in `provideRuby({ style })` and updated live via `RubyConfig`, which writes a managed `<style id="ruby-config">` tag (SSR-serialized, stamped with Angular's `CSP_NONCE` when provided) and triggers `RubyShapeAnimator.redrawAll()` on geometry changes. Per-component `--ruby-<component>-<knob>` variables stay in CSS (`restyling.md`). Build-time-only choices (`$fonts` to skip `@font-face` rules, media/container breakpoints, touch-target floor, font preloading in `index.html`) stay outside TypeScript. Subtree derived heights/radii recompute via CSS (`[data-ruby-scope]` / `@mixin tokens.derived`). |
| Runtime colors | Supersedes the showcase-only part of the 2026-12-11 "Colors from a site" decision: the pure OKLCH palette derivation moves into `@reazndev/ruby-ui` behind opt-in `withRubyPalette({ accent, ground })`, `RubyPalette`, and `paletteCss()`, backed by generated static base tokens so it runs without DOM probing on SSR, emits all brand tokens (including `--ruby-bright`, `--ruby-deep`, `--pri-ink`) and all neutral/layer bundles (including `--ink`), and matches `_theme.scss`'s `:root:not([data-theme='light'])` specificity so system dark mode works. The Cloudflare Worker URL scraper stays in `tools/site-palette` and the showcase. |

## Open questions

1. **v1 scope:** keep all 157 rows in `components-v1.md` or drop the 38 P2 rows (→ 119)?
6. **SSR:** how shaped elements look before hydration (CSS fallback paint).
8. **Themes:** ship only light and dark, or also the portfolio's other themes (sakura, mocha,
   evergreen)?

## Package imports and dependencies

Consumers can import a component by name or from its category. Both paths export
the same class. Run `node tools/api-docs/component-paths.cjs` after changing public
component exports. Keep existing import paths when moving an implementation.

Since 2026-12-21 the docs show component paths (`@reazndev/ruby-ui/button`): guides, READMEs,
generated showcase examples and the Import section on each component page. Icons stay on
`@reazndev/ruby-ui/icons`. Ruby UI stays one npm package: tree shaking already leaves unused
components out of an app, and one package per component would let apps load two versions of the
foundations. Install commands appear only on the Installation page, bun by default with npm in the
code tab's menu.

Foundations own shared types, geometry and motion. Services and icons build on
foundations. Layout and effects provide building blocks for overlays, then actions,
fields and pickers. Navigation and composed patterns use those controls. The lint
command checks every folder for cycles, including type imports and re-exports.

When reviewing an overlay wrapper, compare its primitive inputs and outputs with
the wrapper and the guide. List the forwarded names and defaults. For each fixed
option, record what behavior or accessibility guarantee depends on it. Check
keyboard opening, Escape, outside clicks, focus return and viewport collisions.
