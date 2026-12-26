# AGENTS.md

ruby-ui is an Angular 22 + SCSS component library (`@reazndev/ruby-ui`, selector prefix `ruby`). Behavior
and accessibility come from ng-primitives and the Angular CDK; we write the visuals and the motion.
The look is decided and lives in the library itself: the existing components are the reference for
every new one.

Read `docs/README.md` first. To use or compose components, start at `docs/components/README.md`
(index plus one usage guide per component). When you add or change a component, update its guide. The rules below are non-negotiable unless the user changes them.

## Workspace

| Path                | What it is                                                                                                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `projects/ui`       | The library (`@reazndev/ruby-ui`). Each folder of `src/lib` is an entry point (`@reazndev/ruby-ui/<folder>`): export every public piece from its `index.ts`. The root (`src/public-api.ts`) exports only the foundations. |
| `projects/showcase` | App that shows the components. `bun run start` serves it.                                                                                                                                                                 |
| `tools/`            | Generators: color and layer tokens (`tokens/`), API docs (`api-docs/`), changelog, icons, favicon, screenshots, README images and films (`media/`).                                                                       |
| `docs/`             | Design rules, motion rules, references, decisions and the v1 component list.                                                                                                                                              |

Commands:

```bash
bun run start                      # ng serve showcase at http://localhost:4200
bun run ng build ui                # build the library
bun run format                 # Format with Bun. Run bun run hooks:install once to check staged files.
bun run lint                   # Bun lint and Angular checks for the library and showcase. Stylelint
                               # rejects hex colors in component SCSS (use a token)
bun run docs:check             # rebuild the shown examples, lint them and compile them
bun run playground:check       # every component's Playground binds each boolean, number and
                               # fixed-choice input; add deliberate gaps to tools/playground/exempt.mjs
node tools/shoot.js <page.html> <light|dark> <width> <out.png> [selector] [setup js]
                               # Playwright screenshot; DPR=2 env for zoom
bun run playwright-core install --with-deps chromium  # install the screenshot browser and Linux fallback fonts
bun run visual:check           # compare every showcase example (light, dark, Instant) with its baseline;
                               # needs `bun run ng build showcase`; new shots and diffs land in dist/visual
bun run visual:update          # rewrite the baselines in tools/visual/baselines after an intended change;
                               # add route names to limit it, e.g. `bun run visual:update -- button tabs`
```

## Design rules

- **Base style:** the Linear base with warm off-white neutrals (dark ground `#161513`, light ground `#eceae6`
  under `#f4f2ee` floats, layers pulled close together), ruby `#a50f18` as the brand color, pill controls, 20px cards,
  Figtree Round only (self-hosted, no Google Fonts). Values: `docs/design.md`.
- **Inverted (concave) corners are a cornerstone.** Tabs melt into their panel, cards have notches
  around corner buttons, fused runs share one shape. Always draw them with the shape engine, never
  with CSS fillers, masks or clip-path hacks.
- **G2 corners everywhere** (smoothing 0.6) through our own SVG shape engine, so they work in every
  browser. Do not use CSS `corner-shape` or third-party squircle libraries. Circles and pill ends
  stay round.
- **Lowkey 3D on every component:** gradient caps with a top highlight, soft wells with an inner
  shadow, subtle drop shadows. Flat "hairline" looks were rejected.
- **Lowered first, four layers:** −1 field is the default surface (cards, panels, fields, triggers,
  trays), −2 is automatic for a well inside a −1, 0 is the ground, +1 is only for floats, knobs and
  primary buttons. Selection markers in lists and nav sink, they never rise.
- **Tokens only.** Every color, radius, shadow and duration comes from a token. Radius (`--r`,
  `--r-card`), smoothing (`--smooth`) and depth knobs stay tokens so they can change later.
- **Light and dark** are both required for every state (hover, active, focus, disabled, loading).

## Motion rules

1. **Origin:** motion starts where the user acted. Popups grow from the element that opened them.
2. **Direction:** swapped content moves in the direction of travel.
3. **Motion blur:** travelling things get a subtle directional blur (SVG `feGaussianBlur` on one axis).
4. **Easing:** item-to-item moves ease in and out; entering and reacting use ease-out or the spring.
5. **No dead zones:** in toolbars, menus and tab bars the nearest item is always hovered.
6. **Push in, never move:** nothing moves up or down on hover or press. Hover brightens and pushes
   the whole control back a little (an eased `scale`); press pushes further and drops the shadow,
   like a finger pushing a physical button. Cards and other large surfaces push only on press.
7. **Popups stay on top** of sibling surfaces.
8. **One global speed:** Instant plus three speeds; every duration is a base value times `--speed`.
   `prefers-reduced-motion` starts at Instant.

Details and values: `docs/motion.md`.

## Quality bar

The existing components (button, split button with menu, action bar with sliding tooltip,
segmented control, switch, tabs, fields, notched card with sliding number, toast stack) show the
expected quality. Match it for every new component: check it in both themes, at Instant and at a
slow speed, with keyboard focus, and with the pointer moving between items. Take Playwright
screenshots to verify instead of assuming.

## Commits

Every commit ends with a `Changelog:` trailer (`Added`, `Changed`, `Fixed`, `Removed` or `skip`)
and, when it changes components, a `Component:` trailer with their guide names. Subject and body
become the changelog entry, so write them for library users. Then run
`node tools/changelog/build.mjs` and commit its output. Details: `docs/changelog.md`.

## Code

- Angular standalone components, signals, `ChangeDetectionStrategy.OnPush`, inputs via `input()`.
- Build on ng-primitives directives (host directives or composition); never re-implement keyboard
  and ARIA logic that ng-primitives or the CDK already provide.
- One overlay positioning stack for every floating element (see `docs/decisions.md`).
- Keep components small; shared logic (shape engine, motion helpers, hover zones) lives in the
  library's foundations, not copied per component.

## JavaScript tooling

Use Bun 1.5.0 and install with `bun install --frozen-lockfile`.
Run `bun run lint:fast` after edits for quick JavaScript and TypeScript feedback.
Before committing or handing off changes, run `bun run check:commit` for full lint, strict review and regression tests.
Run `bun run lint:booleans` separately to flag consecutive boolean arguments.
For a single file, use `bun lint --no-script --type-aware --config=bun-lint-review.json path/to/file.ts`. Check each promise rejection and narrow unknown values
before use. Avoid casts or `void` just to silence a diagnostic.

`bun run compile:serve` builds the local benchmark server. Run `dist/serve dist/showcase/browser`
after building the showcase. Keep `bun run build ui` for the Angular package.

## UI checks

Run `bun run ui:install` once per checkout. Before adding a control, run
`bun run ui find "save changes" --from <source-file>` and check the local guide or source.
Use `bun run ui token --property gap --value 8px` to check a design value in that scope.
Pass the same `--from` path. Check theme and density before replacing a literal.
Run `bun run lint:tokens --changed` for style feedback and `bun run check:affected` for the
verification plan. Review design.config.json and scripts before using `--run` on a trusted checkout. Report skipped checks and dynamic styles.

## Before pushing

Run `bun run check:push` to repeat the commit checks, check for new Knip findings and build the library and showcase in production mode. The command does not push code.

Run `bun run check:knip` for the baseline comparison or `bun run knip:full` for the complete scan. The full scan exits nonzero while known findings remain. Each entry in `knip-baseline.json` identifies a category, file and symbol. Remove entries as you fix them. Review new findings individually and keep the baseline out of automatic updates.

Knip treats the library entry points, generators and benchmark scripts as roots. The scanner disables raw AST transfer because the parser crashes on the generated icon collection with that optimization enabled. The design tools have their own manifest under `tools/ui`. The independently installed site-palette worker uses Wrangler for its dev and deploy scripts. Knip cannot resolve its binary from a root-only install.
