# Decisions

## Made (2026-11-19)

| Decision | Choice |
| --- | --- |
| Name, package, prefix | `ruby-ui`, `@ruby/ui`, `ru-` |
| Stack | Angular 22, standalone, signals, SCSS; ng-primitives 0.132 + Angular CDK 22 for behavior |
| Workspace | Angular CLI: library `projects/ui` + app `projects/showcase` (no Nx, no Storybook yet) |
| Style | The Linear base only: pill controls, 20px cards, Linear colors, ruby primary |
| Corners | Own SVG shape engine with G2 smoothing 0.6; no CSS `corner-shape`, no CornerKit |
| Inverted corners | Core shape, drawn by the engine |
| Depth | Lowkey 3D on every component; five layers; no raised-on-raised beyond one step |
| Nesting | Raised cards (the flush, recessed-controls and tray-card options were dropped) |
| Hover | Brighten and sink 0.5px; press 1px down |
| Motion | One global speed; origin, direction, motion blur and no-dead-zone rules (see motion.md) |
| Toast | Notched-badge version |
| Overlay engine | ng-primitives' floating-ui positioning for every floating element; CDK only for a11y, layout, scroll lock, drag-drop, table, tree, stepper |
| Card paint | The card fill (`--s1-*`) is the official +1 surface paint; there are exactly five layers |
| Icons | Our own morphable set: Lucide (ISC) redrawn with round caps and joins, normalized to one fixed anchor count so any icon morphs into any other. Pixel-dot icons are a separate set on one fixed grid |
| Pixel art | Dot-matrix components (Nothing-style): every dot the same size, animated per dot, for loaders, progress and icons |
| Positioning exceptions | Morphing popover/dialog the navigation menu panel and the chart crosshair tooltip place their own boxes (they morph out of the trigger or live inside the bar); every other floating element uses ng-primitives' floating-ui |
| Control heights | One scale for every control: `--h-sm` 28px, `--h-md` 34px, `--h-lg` 40px, each × `--density` |
| Trigger vs field | Click-to-pick triggers (select, date/time/color triggers, menus) are raised (+1); fields you type into are sunk (−1) |
| Ruby on gray | `--accent-fg` for every ruby text, icon and mark on a neutral surface; `--accent` only for ruby fills |
| Layer stacking in apps | App chrome behind a sidebar is one step down, the main panel is ground (0), so +1 cards inside it stay one step up |
| Contrast | Text roles pass 4.5:1 in both themes (`--fg-3` darkened in light); checkbox, radio and switch outlines reach 3:1 everywhere (the edge is their only cue); soft field wells stay soft by default and get 3:1 edges under `prefers-contrast: more` |
| Reduced motion | `prefers-reduced-motion` always wins over a stored speed until the user changes speed on purpose; countdown rings hold still; timers pause on hover and focus |
| Icon buttons | Round (`--r`, pill/circle) everywhere, as in the sketch's `.ibtn`; square icon buttons only as an explicit variant |
| Control labels | 500 14px for every control label (switch, checkbox, radio, settings row), not the sketch's 400 13px |
| Monospace | Figtree everywhere except code blocks, diffs, kbd-free ASCII art and ASCII renderers, which need a monospace font to align |
| Versions | New components ship 2–3 versions side by side in the showcase; the user picks later |
| Removed | All other directions (A–I, Carved/Studio iterations, Notch, Socket, Soft) and their component versions |

An earlier start of this project (Sep 2026, CornerKit-based) was archived to `~/Projects/ruby-ui-old`.

## Open questions

1. **v1 scope:** keep all 157 rows in `components-v1.md` or drop the 38 P2 rows (→ 119)?
4. **Status colors:** set A (green, amber, blue, red-orange danger) ships as the default; sets B and C
   are on the Colors page. Pick one.
5. **Shape engine cost:** plain CSS corners for very small or very numerous elements (table cells,
   virtual list rows), the engine for surfaces?
6. **SSR:** how shaped elements look before hydration (CSS fallback paint).
8. **Themes:** ship only light and dark, or also the portfolio's other themes (sakura, mocha,
   evergreen)?
