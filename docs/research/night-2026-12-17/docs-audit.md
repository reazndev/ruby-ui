# Docs audit, night run 2026-12-17

Sources: d01-docs-audit-a-l and d02-docs-audit-m-z (both complete), the docs findings of p06-ai-coder (complete), and every finding p01 to p14 filed against a doc, guide, the Installation page or the package README. p03-shadcn is a partial report (session log only, no findings written). Evidence paths are relative to `.scratch/night/`.

## Read this first

- Tested: all 266 code blocks of the 79 guides a to l and 176 html examples of the 82 guides m to z, compiled in strict Angular 22 apps on the packed tarball; every API table diffed against the built `.d.ts` and source defaults; 382 and 369 links checked. Thirteen personas then built real screens from the docs, and p06 fed Copy for AI output to an agent.
- After merging: 2 Critical, 10 Serious, 17 Moderate, 6 Minor (35 entries from 111 finding ids).
- The API tables are right: the audits found no wrong input name, default or import path. Users found only type gaps (file-upload `accept`, untyped `(send)`). The problems are in the examples and in what the docs leave out.
- The five that matter most:
  1. Any app with the sidebar fails to build from the package (NG3004), so the sidebar quick start cannot work as written (5 agents).
  2. No user-facing doc tells you to style the page: the one `@use` line leaves `body` in Times New Roman on white (10 agents, code review and usage tests agree).
  3. Ten quick starts and setup snippets do not compile as pasted: toast-card, morphing-dialog, number-field, rating, table, call-to-action, dock, hotkey, theme-and-motion-settings, icons.md.
  4. No guide names the Angular forms import a binding needs, so `formControlName` in the form-field quick start compiles and silently does nothing (5 agents).
  5. The rebrand recipe in restyling.md fails in system dark mode and misses tokens (known issue f; p04, p12).

## Ranked fix list

| Rank | Problem | Severity | Who hit it | Doc | Fix |
|---|---|---|---|---|---|
| 1 | Any app using the sidebar fails to build from the package with NG3004 | Critical | d02-01, p06-05, p12-12, p13-04, p03 (log) | sidebar.md, navigation entry point | Export `RubyTooltipTrigger` from navigation; build every quick start from the tarball in CI |
| 2 | Following Installation leaves your own text in Times New Roman on a white page, and no doc gives the body rule | Serious | d01-06, p01-02, p02-02, p05-06, p06-07, p07-03, p08-01, p09-05, p10-02, p12-08 | Installation page, README, docs/README.md, components/README.md | Style `body` in `styles/ruby`, or add the three-line body rule as an install step |
| 3 | The package licence is AGPL-3.0 and no doc says what that means for app code | Critical (for adoption) | p12-01 | README, Installation, docs/README.md | Decide the licence; if AGPL stays, add a Licence section |
| 4 | Ten quick starts and setup snippets fail to compile when pasted as shown | Serious | d02-01, d01-02, d01-03, d01-04, d02-06, d02-11 | toast-card, morphing-dialog, number-field, rating, table, call-to-action, dock, hotkey, theme-and-motion-settings, icons.md | Add the missing imports and declarations; build quick starts with strict templates in `docs:check` |
| 5 | Form guides never name ReactiveFormsModule, FormsModule or FormField, so form bindings fail or silently bind nothing | Serious | d01-10, d02-03, p01-01, p11-03, p11-10 | 13 guides, form-field to multi-select | One import line per forms block; a template-driven row in form-field |
| 6 | The rebrand recipe in restyling.md fails in system dark mode and leaves red and beige behind | Serious | p04-01, p04-02, p04-04, p04-08, p12-09 | restyling.md, design.md | List every brand and neutral token and the selector that wins in dark |
| 7 | Three examples pass a component template ref where an element is expected and can never compile | Serious | d01-01, d02-04, p14-03 | card-and-notch-card, shape-clip, popover/motion | Accept an element-bearing object, or change the examples |
| 8 | Copy for AI hands an agent a stub instead of the example on screen | Serious | p06-01, p06-02 | showcase Copy for AI | Copy the shown example's files and the guides it uses |
| 9 | The drawer guide's `rubyDialogTitle` advice crashes the drawer | Serious | p07-01 | drawer.md | Make the title work in a drawer, or drop the sentence |
| 10 | The FAB guide's class override advice does not move the FAB | Serious | p07-02 | floating-action-button.md | Use `:where()` and an inset token, then document it |
| 11 | The install command installs npm 0.0.1, which the docs no longer describe | Serious | p12-10 | Installation, README | Publish 0.1.0; show the version next to the command |
| 12 | No versioning, browser support or quality statement | Serious | p12-02, p12-03, p12-11 | README, docs/README.md, changelog | Add Versioning, Browser support and Quality sections |
| 13 | Patterns use components from other guides without showing their import | Moderate | d01-07, d02-02, d02-07, d02-10, d02-16 | more than 40 guides | Give each block its own `// imports:` line |
| 14 | Directive attributes without their import compile and do nothing | Moderate | d01-08 | 20 guides | Same as 13; these matter more because nothing errors |
| 15 | Quick starts bind icon constants the class never declares | Moderate | d01-09, p06-03 | 11 guides | Add the `// in the class:` line everywhere |
| 16 | `signal<T \| undefined>`, as select.md advises, fails with signal forms | Moderate | p01-05, p02-06 | select, date-picker, form-field | Say to use `null` (or `''`) with signal forms |
| 17 | Guide statements that behaviour contradicts | Moderate | p02-03, p02-07, p07-05, p08-07, p11-02, p11-06 | table, multi-select, tabs, design.md, charts, number-field, breadcrumbs | Fix the component or the sentence, per row |
| 18 | The table guide does not say who sorts, never shows `RubySort`, and its pattern block breaks the parser | Moderate | d02-05, p11-07, p12-07, p02-08 | table.md | State the sort rule, show the type, move CSS out of the html fence |
| 19 | Generated API tables drop output payload types, write types and host-directive inputs | Moderate | p06-08, p01-06, d02-13 | prompt-composer, message, file-upload, project-grid, pricing | Teach `tools/api-docs` these three cases |
| 20 | The instant-nav `rubyPrefetch` route fails under strict TypeScript | Moderate | d01-05 | instant-nav.md | Use `satisfies RubyPrefetchFn` and show the imports |
| 21 | Copy for AI drops frontmatter and api.md; there is no llms.txt | Moderate | p06-13, p06-04 | showcase, docs/api.md | Publish llms.txt; keep frontmatter in copies |
| 22 | Form guides lack required-field, server-error and error-summary patterns | Moderate | p01-08, p05-02, p05-03, p05-04 | form-field, stepper | Add the three patterns |
| 23 | Examples teach inaccessible markup | Moderate | d01-11, p05-08, p10-05 | icon, dialog, chip | Label the icon button, use a `div` footer, show `removeLabel` |
| 24 | Nothing on phone setup: safe areas, viewport, keyboard, opening a sheet from code | Moderate | p07-07, p07-10 | Installation, drawer, dialog | Add a phone setup section and an "open from code" pattern |
| 25 | No doc mentions right-to-left | Moderate | p13-01 | all docs | Add rtl-and-locale.md |
| 26 | No server rendering or font loading guidance | Moderate | p09-10 | Installation, instant-nav | Add a server rendering page (after the SSR crash p09-01 is fixed) |
| 27 | The authoring kit is half documented: SCSS mixins, `RubyFormControl`, roving focus, custom floats, `RubyLayer` in host directives | Moderate | p14-02, p14-03, p14-04, p14-07, p14-08 | restyling, layer, popover, select, sliding-indicator | One Authoring page |
| 28 | motion.md names helpers the package does not export | Moderate | p14-05 | motion.md | Mark them internal or export them |
| 29 | Chat and settings guides miss common cases | Moderate | p06-09, p06-10, p06-11, p06-12 | reasoning, sidebar, settings, theme settings | Add the four patterns or gotchas |
| 30 | labels.md and restyling.md send package users to repo paths | Minor | p04-09, p05-09, p13-02, p14-04 | labels.md, restyling.md | Write package paths or type names |
| 31 | Bundle size is not mentioned; a small app trips Angular's default budget | Minor | p01-09, p02-13, p04-10, p06-06, p08-12, p10-07, p11-08, p14-09 | Installation | State the expected size and how to raise the budget |
| 32 | Snippets use members and types they never declare | Minor | d01-12, d02-08, d02-12 | 16 guides | Declare the state each snippet uses |
| 33 | Public API missing from docs | Minor | d01-14, d02-14, p05-09 | api.md, tooltip, combobox | Regenerate api.md; document or hide `RubyTooltip` |
| 34 | Single-guide slips | Minor | d01-13, d01-15, d02-09, d02-15, p14-06, p14-10 | six guides | Per row in the findings |
| 35 | Entry docs: dark mode choice, chart rows in "Which one?", maintainer notes in docs/README.md | Minor | p08-11, p05 (log), p06 (log), p12 (log), p03 (log) | docs/README.md, components/README.md, Installation | Split maintainer notes out; add the missing rows |

Ids in this table are shortened: d01-06 is d01-docs-audit-a-l-06, p06-05 is p06-ai-coder-05. Cross-record pointers: the library side of 1 (NG3004), 2 (body styles), 6 (dark brand fallback), 26 (SSR crash, known e) and 31 (bundle size) is covered in the package and visual records. This record covers what the docs say and leave out.

## Findings

### Setup and entry docs

1. Sidebar does not build from the package (Critical, known issue a)
- Did: built the sidebar guide's quick start, or a whole app shell with `RubySidebarImports`, against the tarball.
- Happened: `NG3004: Unable to import symbol RubyTooltipTrigger ... not exported from reazndev-ruby-ui-navigation.d.ts`, pointing at line 1 of the user's file. `RubySidebarItem` uses `RubyTooltipTrigger` as a host directive and the navigation entry point does not re-export it. No change in app code or docs fixes it. p03 lost 6 minutes and 3 builds pinning it down; p06 and p13 patched `node_modules` to continue.
- Ids: d02-docs-audit-m-z-01 (sidebar examples 1, 3, 4), p06-ai-coder-05, p12-tech-lead-12, p13-rtl-i18n-04, p03-shadcn session log 21:45 (finding p03-shadcn-01 never written, partial report).
- Evidence: `evidence/d02-docs-audit-m-z/build-sidebar.log`, `evidence/p06-ai-coder/build1.log`, `evidence/p12-tech-lead/sidebar-build.txt`.
- Docs angle: d02 and p12 both ask for a CI step that packs the library, installs the tarball and builds every quick start.

2. Installation leaves the page unstyled and no doc gives the fix (Serious, known issue b)
- Did: followed Installation or the package README: `npm i`, `@use '@reazndev/ruby-ui/styles/ruby';`, import components. d01 searched every "start here" doc for the setup steps.
- Happened: `body` stays Times New Roman, black, on a transparent page (white in light, the browser's dark in dark). Text the components do not style themselves inherits the serif: stepper caption, inline alert, card headers, chart states, toast stack, block text, footer links. Installation says the line loads "the theme, fonts and motion settings", so users blame themselves. Users found `--page`, `--fg` and `--font` by reading design.md, restyling.md or the package SCSS (p01: 10 minutes). Separately, `docs/README.md`, `docs/components/README.md` and `docs/api.md` contain neither the install line nor the `@use` line; `docs/README.md` mentions an Installation page without a link (d01-06, read from source).
- Ids: d01-docs-audit-a-l-06, p01-junior-02, p02-enterprise-02, p05-a11y-06, p06-ai-coder-07, p07-mobile-03, p08-dataviz-01, p09-marketing-05, p10-indie-02, p12-tech-lead-08. Code review and usage tests found the same gap.
- Evidence: `evidence/p01-junior/flow-light-1280-8-profile.png`, `evidence/p10-indie/pass1-light-1280.png` against `board-light-1280.png`, `evidence/p12-tech-lead/before-page-fix/form-light-1280.png`, `evidence/p09-marketing/final/check2.json`.
- Fix users applied: `body { background: var(--page); color: var(--fg); font-family: var(--font); }` (p10, p12).

3. Licence not explained (Critical for adoption)
- p12 read the package: `license: AGPL-3.0-or-later`, full AGPL text, and not one word about it in the README, docs/README.md or Installation. For a network-served app, AGPL section 13 ends a company evaluation before any code is written.
- Id: p12-tech-lead-01. Evidence: `apps/p12-tech-lead/node_modules/@reazndev/ruby-ui/package.json`. This needs the owner's decision, not a doc edit alone.

4. Install command, versioning, browser support and quality claims (Serious)
- p12-tech-lead-10: npm `latest` is 0.0.1 (`ru` prefix); the docs and tarball describe 0.1.0. `npm install @reazndev/ruby-ui` from the Installation page gets a version none of the guides compile against. Registry metadata only, not installed.
- p12-tech-lead-02: the changelog is grouped by date, names no version, and lists 10 Removed entries plus a prefix rename "without aliases". No semver or deprecation statement. `docs/changelog.md` is maintainer material.
- p12-tech-lead-03: no browser support statement anywhere.
- p12-tech-lead-11: no current a11y target or test claim; `docs/research/night-2026-11-20/a11y-audit.md` is dated 2026-11-20 and predates the fixes.
- Evidence: `evidence/p12-tech-lead/changelog.txt`, session log greps.

5. Phone, RTL and server rendering are undocumented (Moderate each)
- p07-mobile-07: no user doc mentions `safe-area`, `viewport-fit`, the keyboard or `visualViewport`. The only mobile doc, `docs/research/night-2026-11-20/mobile-review.md`, is an internal audit.
- p07-mobile-10: opening a drawer from code needs `NgpDialogManager.open()` with `TemplateRef<NgpDialogContext>` from `ng-primitives/dialog`; the dialog guide names it only in a comment.
- p13-rtl-i18n-01: `grep -rni "rtl\|right-to-left" docs` hits only `docs/plans/`. Physical directions (sidebar drawer "from the left", drawer `side="right"`, submenu `right-start`) say nothing about `dir="rtl"`.
- p09-marketing-10: SSR appears only as an open question in `decisions.md`; 13 font files (304 KB) ship with no preload advice. The crash behind this is p09-marketing-01 (known issue e).

6. Bundle size is not mentioned (Minor, 8 agents)
- A one-screen app trips Angular's default 500 kB initial budget (869 kB to 1.03 MB). p02's build failed at the 1 MB error budget. Installation says nothing about it.
- Ids: p01-junior-09, p02-enterprise-13, p04-themer-10, p06-ai-coder-06, p08-dataviz-12 (share unconfirmed), p10-indie-07, p11-crud-backend-08, p14-extender-09. Library side in the package record.

7. Entry docs mix audiences and miss small things (Minor)
- docs/README.md mixes consumer help with maintainer chores (`registry.ts`, `npm run docs:check`, `tools/api-docs/...`): p05-a11y session log step 3, p06-ai-coder session log step 2, p12-tech-lead session log.
- How dark mode is chosen (`data-theme`, `RubyTheme.mode`) is only in design.md and the theme toggle guide; the "Which one?" tables have no chart rows: p08-dataviz-11, p05-a11y scorecard.
- "shadcn" appears nowhere in the docs and "Sonner" only in references.md; guessed showcase URLs show the homepage instead of a 404: p03-shadcn session log 21:27 to 21:28 (partial report).

### Examples that fail or mislead

8. Quick starts and setup snippets that do not compile (Serious)
- See the table under "Examples that do not compile". Ids: d02-docs-audit-m-z-01, d01-docs-audit-a-l-02, d01-docs-audit-a-l-03, d01-docs-audit-a-l-04, d02-docs-audit-m-z-06, d02-docs-audit-m-z-11.

9. Component template refs passed where an element is expected (Serious)
- Did: compiled `<button #hub rubyIconButton>` with `<ruby-card [notchTarget]="hub">` (d01), `<button #open rubyIconButton>` with `[rubyShapeTarget]="open"` (d02), and `#t` on `<button rubyButton>` passed to `originFrom` (p14).
- Happened: TS2740 / TS2322. A template ref on an element that hosts a component resolves to the component, and `RubyButton` exposes no element. p14 fell back to `document.querySelector('[aria-controls=...]')`.
- Ids: d01-docs-audit-a-l-01, d02-docs-audit-m-z-04, p14-extender-03. A code review (d01, d02) and a usage test (p14) found the same thing.
- Evidence: `evidence/d01-docs-audit-a-l/build-fixed.log` (TS2740), `evidence/d02-docs-audit-m-z/errors-pass2.txt` (`shape-clip-2.ts`).
- Fix: let `notchTarget`, `rubyShapeTarget` and `originFrom` accept anything with an `ElementRef`, or expose `readonly el` on `RubyButton`.

10. Forms companions are never named (Serious)
- Did: copied form examples with only the imports the guides show.
- Happened: `[formControl]`, `[formGroup]`, `[(ngModel)]` and `[formField]` fail with NG8002 because no guide names `ReactiveFormsModule`, `FormsModule` or `FormField` from `@angular/forms/signals`. Worse, the form-field quick start's `formControlName="email"` compiles with no warning and binds nothing: p01 typed "abc", left the field, saw no error and thought validation was broken. Template-driven forms are never shown (only listbox, radio-group and time-field mention `ngModel`), and every quick start uses `signal(...)` although plain fields work.
- Ids: d01-docs-audit-a-l-10, d02-docs-audit-m-z-03, p01-junior-01, p11-crud-backend-03, p11-crud-backend-10.
- Evidence: `evidence/p01-junior/s1-dead-formcontrolname.png`, `evidence/d02-docs-audit-m-z/errors-main.txt` (`rating-1`, `select-2` and others).

11. `undefined` as "no value" breaks signal forms (Moderate)
- Did: followed select.md, "Use `signal<T | undefined>`", in a signal form model.
- Happened: TS2722 and `MaybeFieldTree<string | undefined>` not assignable (p01); nine errors including `required(p.role)` (p02). `null` (p02) or `''` (p01) compiled.
- Ids: p01-junior-05, p02-enterprise-06. Related: p14-extender-08 mapped `''` to `undefined` in a wrapper.

12. Missing companion imports and silent directives (Moderate)
- d01-docs-audit-a-l-07, d02-docs-audit-m-z-02, d02-docs-audit-m-z-07, d02-docs-audit-m-z-10, d02-docs-audit-m-z-16: pattern blocks use components from other guides with no import shown; NG8001/NG8002. Every one compiled once the import was added (d02 pass 2). hover-roster's `// imports: [RubyRoster] (add RubyAutoSkeleton for [rubySkeleton])` is the model to copy.
- d01-docs-audit-a-l-08: in 20 guides a directive attribute (`rubyButton`, `rubyShape rubyLayer`, `rubyTooltip`, `rubyInteractive`, `rubyLabel` and others) appears without its import. Angular treats it as a plain attribute, the build passes, and the reader gets an unstyled button or no effect. Evidence: `evidence/d01-docs-audit-a-l/silent-check.txt`.
- d01-docs-audit-a-l-09, p06-ai-coder-03: 11 quick starts bind icon constants (`rubyBell`, `pencil`, `mapPin`) the class never declares. p06 hit it in the dialog quick start as agent context. button-group, icon-button, fab and hold-to-confirm-button show `// in the class: protected readonly trash = rubyTrash2;`.

13. Snippets that need more than imports (Moderate to Minor)
- d01-docs-audit-a-l-05 (Moderate): instant-nav's `rubyPrefetch: ({ params }) => ...` fails with TS7031 under `strict`, because route `data` is untyped. `RubyPrefetchFn` and `RubyPrefetchContext` are exported but never mentioned.
- d02-docs-audit-m-z-05 (Moderate): table.md's pattern ends with three `// .ruby-table-row` CSS lines inside the html fence; NG5002. Then five unshown imports.
- d01-docs-audit-a-l-12, d02-docs-audit-m-z-08, d02-docs-audit-m-z-12 (Minor): undeclared `signal` imports, members (`labels`, `picked`, `nextId`, `this.users`, `names`, `current`) and types (`Task`, `Usage`); toast-card's `save(): void` passed to `toaster.promise()`.

14. Examples that teach inaccessible markup (Moderate)
- d01-docs-audit-a-l-11: icon.md's morph example is an icon-only `rubyButton` with a nested `<ruby-icon>` and no `aria-label`, against button.md's own Gotchas.
- p05-a11y-08: the dialog guide's `<footer rubyDialogActions>` becomes a page-level `contentinfo` landmark, because the dialog renders outside `<main>`. Evidence: `evidence/p05-a11y/p6-states.txt`.
- p10-indie-05: chip's quick start omits `removeLabel`, so every remove button is announced "Remove". Evidence: `evidence/p10-indie/flow.cjs` output.

### Guide statements and gaps

15. Statements that behaviour contradicts (Moderate)

| Guide says | What happened | Id |
|---|---|---|
| table.md: `loading` "keeps the column labels and sort buttons visible" | Header shows only a checkbox bone until data lands | p02-enterprise-03 (`light-1280-01-loading.png`) |
| multi-select.md: works with forms, and also "Not a form control" | It is a ControlValueAccessor; `ngModel` works | p02-enterprise-07 |
| number-field.md: `<p rubyError="max">Up to 30 days.</p>` | The control clamps and never has `min` or `max` errors, so the line cannot show (reactive forms unconfirmed) | p11-crud-backend-02 |
| breadcrumbs.md: `href` navigates natively, `(navigate)` is "not to route" | A router app has no documented way to navigate; each crumb reloads the app | p11-crud-backend-06 |
| line and area chart: `format` is used "for axis, tooltip and table" | Daily data axis reads 5,000 while the tooltip reads 4.7K | p08-dataviz-07 |
| tabs.md: `--h-lg` on phones; design.md: 40px touch targets; date-picker 40px | `rubyTab` 32px, time segments 24px, `rubyInput` 32px, date trigger 37px | p07-mobile-05 |
| drawer.md: "either `label` or a `rubyDialogTitle` inside it" | `rubyDialogTitle` in a drawer throws NG0201; the trigger does nothing | p07-mobile-01 (Serious) |
| floating-action-button.md Gotchas: move it with a class | `.ruby-fab.ruby-btn` wins at equal specificity; FAB covers a bottom bar by 34px | p07-mobile-02 (Serious) |

16. Table guide (Moderate)
- The table sorts only the rows it is given; with pagination, page 1 sorted by price shows €40.05 while €164 sits on page 5. The guide does not say who sorts. `RubySort` is imported in the quick start but its shape (`{ key; dir: 'asc' | 'desc' }`) is never shown; p12 guessed `direction` and got TS2339.
- Ids: p11-crud-backend-07, p12-tech-lead-07, p02-enterprise-08 (same behaviour, filed against the component), d02-docs-audit-m-z-05.

17. Restyling and rebrand (Serious, known issue f)
- Did: set `--ruby-100` to `--ruby-1000` on `:root` or a class, as restyling.md says.
- Happened: system dark falls back to ruby, because the dark block `:root:not([data-theme='light'])` has higher specificity (p04-01, p12-09). `--ruby-bright` and `--ruby-deep`, not in the doc, keep a red rim, lower gradient and dark accent text (p04-02, p12-09). Overriding `--gray-*` moves text but not `--page` or card wells, which design.md says come from a repo generator (p04-04). `--r-tip`, `--smooth`, `--weight`, `--depth` are missing from the table; tabs cap the card radius at 18px and toasts use a fixed 24px (p04-08).
- Ids: p04-themer-01, p04-themer-02, p04-themer-04, p04-themer-08, p12-tech-lead-09.
- Evidence: `evidence/p04-themer/shots-v2/enterprise-dark-1280.json`, `evidence/p12-tech-lead/root-teal-button-dark-zoom.png`. Working selector found by p04: `:root.theme-x` after the library `@use`.

18. Repo paths in user docs (Minor)
- labels.md points at `projects/ui/src/lib/services/labels.ts`; the type lives in a hashed `.d.ts` (p13: 3 minutes to find). restyling.md points at `projects/ui/styles/_tokens.scss`.
- Ids: p05-a11y-09, p13-rtl-i18n-02, p04-themer-09, p14-extender-04.

19. Form a11y and error patterns missing (Moderate)
- p01-junior-08: no pattern for server errors; `rubyError="server"` works but ignores the returned `message`.
- p05-a11y-02: nothing on marking required fields; `Validators.required` gives no `aria-required`.
- p05-a11y-03: no error-summary pattern; a host `id` on combobox and number field never reaches the input.
- p05-a11y-04: the stepper's Accessibility section does not cover a blocked Continue, which fires seven live regions.
- These are component findings first; the docs angle is the missing pattern in form-field.md and stepper.md.

20. Authoring kit (Moderate)
- p14-extender-04: `styles/_interactions.scss` (`push`, `still`, `indicator`, `touch-target`), `_shape.scss`, `_text.scss` ship but no doc names them; `exports` has no `./styles/*` entry.
- p14-extender-05: motion.md names `swapContent`, `RubyFloatGlide`, `RUBY_STAGGER_BUDGET` and `staggerStep()`, which no `.d.ts` exports, and writes `ms(base)` as a free function (it is `RubyMotion.ms()`).
- p14-extender-08: `RubyFormControl` is exported from `/pickers` and `/choice` but only decisions.md mentions it.
- p14-extender-07: sliding-indicator and hover-zone ask for a roving focus group but name no import.
- p14-extender-02: `rubyLayer` is a required input, so it cannot be set from `host:`; layer.md does not show the inner-element pattern.
- p14-extender-03: no "build your own float" recipe in popover.md.

21. Chat and settings guides (Moderate)
- p06-ai-coder-09 (Moderate): stored-history patterns carry no `seconds`, so reasoning shows "Thought for 0s". Evidence: `evidence/p06-ai-coder/shots/light-1280-2-reasoning-open.png`.
- p06-ai-coder-10 (Minor): actions in `rubySidebarTop` and `rubySidebarFooter` do not close the phone drawer; the guide does not say so.
- p06-ai-coder-11 (Minor, unconfirmed whether intended): a settings row with a segmented control wraps under its label at about 440 px; no wrap rule is documented.
- p06-ai-coder-12 (Minor): no pattern for appearance settings inside a settings section; the compact look makes a card in a card.

22. Single-guide slips (Minor)

| Guide | Problem | Id |
|---|---|---|
| calendar, date-picker, date-range-picker | `provideDatePickerConfig` comes from `ng-primitives/date-picker`; no guide says so | d01-docs-audit-a-l-13 |
| hover-expand-gallery | No "Use it when", "Quick start", "Accessibility" or "Gotchas" headings; autocomplete has no Gotchas | d01-docs-audit-a-l-15, p12-tech-lead-11 |
| prompt-composer | Icon button pattern omits the required `[icon]` (NG8008) | d02-docs-audit-m-z-09 |
| tilt-spotlight-magnetic | Title promises a magnetic effect that does not exist | d02-docs-audit-m-z-15 |
| sliding-indicator | Quick start gives a square thumb; `border-radius` is missing | p14-extender-06 |
| shape | Notch pattern does not show the corner button's size or position | p14-extender-10 |

## What works well

- The generated API tables are exact. For all 161 guides, every selector, exportAs, input, alias, required flag, model, output and literal default matches the built `.d.ts` and the source, with inherited and host-directive inputs merged (d01 What works well, d02 What works well). Label defaults match `services/labels.ts`; motion.md's speed table matches `RUBY_SPEEDS`; design.md's knob values match `_tokens.scss` (d02).
- Every `@reazndev/ruby-ui/<entry>` import line names a real export: no TS2305 or TS2724 in any build (d01, d02). All 382 links in d01's scope and 369 in d02's resolve, anchors included.
- Usage tests agree: p09 and p10 had every quick start they used compile as written; p05 built a checkout on the first try; p06's agent compiled every component but the sidebar on the first build, guessing `(send)` and `(ratingChange)` right.
- "Which one do I use" is answered everywhere: "Use it when / not when" opens 159 of 161 guides, and the "Which one?" tables in components/README.md were called the best thing p03 read (session log 21:28); p10 found all nine pieces in about three minutes; p12 called them excellent.
- Lucide icon names guess right: 24 of 24 for p03, every guess for p06.
- Gotchas answer what agents and newcomers get wrong (p06: thread needs a height, `streaming` belongs on the message). Required providers are stated where they matter: `provideRubyToaster()`, `withRubyViewTransitions()`, `provideRubyPanelScrolling()` (d02).
- Snippet habits worth copying: `// in the class:` lines, hover-roster's "(add RubyAutoSkeleton for [rubySkeleton])", dither's comment naming its extra import (d01).
- 160 of 161 guides have an Accessibility section, and the table and dialog ones were accurate when tested (p12-tech-lead-11). labels.md's German example worked end to end for p05.

## Not covered

- Runtime behaviour of the examples. d01 and d02 compiled but did not render them; d01-06's effect is read from source, though ten usage tests confirm it.
- Prose claims about motion, timing, layout and accessibility, beyond the eight contradicted statements above.
- `npm run docs:check` and the repo's own example lint; the run rules forbid `npm run` in the checkout.
- Guides no persona used. Personas covered forms, tables, charts, chat, marketing blocks, mobile, RTL and theming; effects, pixel and text-animation guides were only compiled.
- Docs findings in the m, c and q records (component code reviews and browser QA) are not merged here.
- p03-shadcn is partial: it read 19 guides and hit NG3004, then stopped before writing findings. Its settings port, guide-by-guide notes and scorecard are missing.
- The npm registry claim in p12-tech-lead-10 is from registry metadata only; nothing was installed from npm.

## Per-guide table

Merged from d01 and d02. d01 counts every fenced block (html, css, scss, ts) and numbers in parentheses are d01 finding numbers; d02 counts html examples that compiled with the guide's own imports. "Silent" means a directive used without its import (d01-08). Entries after "users:" are persona findings against that guide, and the verdict was raised where they show a real error. Verdicts: good, minor fixes, fix needed, blocked by library.

| Guide | Examples compiled | API mismatches | Missing pieces | Verdict |
|---|---|---|---|---|
| accordion | 3 of 3 clean (d01) | none | icon members not shown, icons not imported (09) | minor fixes |
| animate-height | 3 of 3 clean, 1 silent (d01) | none | pattern rubyShape/rubyLayer not imported (08) | minor fixes |
| area-chart | 3 of 3 clean (d01) | none | users: format on axis only sometimes p08-07 | minor fixes |
| ascii | 3 of 4 clean, 1 silent (d01) | none | pattern needs RubyButtonImports (07) | minor fixes |
| ascii-art | 6 of 6 clean (d01) | none | none | good |
| aspect-frame | 2 of 3 clean, 1 silent (d01) | none | pattern needs RubyButtonImports, RubyLayout (07, 08) | minor fixes |
| auto-skeleton | 2 of 3 clean (d01) | none | pattern needs RubyListImports (07); signal not imported (12) | minor fixes |
| autocomplete | 4 of 4 clean (d01) | none | no Gotchas section (15) | minor fixes |
| avatar | 3 of 3 clean (d01) | none | none | good |
| avatar-group | 3 of 3 clean (d01) | none | none | good |
| badge | 2 of 3 clean (d01) | none | pattern needs RubyIcon (07) | minor fixes |
| banner | 3 of 3 clean (d01) | none | none | good |
| bar-chart | 3 of 3 clean (d01) | none | none | good |
| block-frame | 2 of 3 clean, 1 silent (d01) | none | pattern needs ruby-project-grid and rubyButton imports (07, 08) | minor fixes |
| breadcrumbs | 4 of 4 clean (d01) | none | users: no router navigation pattern p11-06 | minor fixes |
| button | 3 of 3 clean, 1 silent (d01) | none | pattern needs RubyTooltipTrigger (08) | minor fixes |
| button-group | 3 of 3 clean (d01) | none | none | good |
| calendar | 4 of 4 clean (d01) | none | signal not imported (12); provideDatePickerConfig origin (13) | minor fixes |
| call-to-action | 1 of 3 clean (d01) | none | quick start imports list names RubyButton, never imported (03) | fix needed |
| card-and-notch-card | 4 of 5 clean, 1 silent (d01) | none | hub-notch pattern fails TS2740 (01); rubySurface (08) | fix needed |
| carousel | 3 of 3 clean, 1 silent (d01) | none | pattern needs RubyButtonImports (08) | minor fixes |
| chart-frame | 2 of 3 clean (d01) | none | pattern needs RubyAreaChart (07); icon member (09) | minor fixes |
| checkbox | 3 of 3 clean (d01) | none | none | good |
| chip | 2 of 3 clean (d01) | none | pattern needs RubyAvatar (07); users: quick start omits removeLabel p10-05 | minor fixes |
| code-block | 5 of 5 clean (d01) | none | none | good |
| collapsible | 2 of 3 clean (d01) | none | pattern needs RubyCodeBlock (07); icon member (09) | minor fixes |
| color-picker | 3 of 3 clean (d01) | none | signal not imported (12) | minor fixes |
| combobox | 2 of 3 clean (d01) | none | forms companions unnamed (07, 10); signal not imported (12); users: p05-09 (emptyText, disputed, see API mismatches) | minor fixes |
| command-menu | 4 of 4 clean (d01) | none | icon member (09) | minor fixes |
| compare-slider | 3 of 3 clean (d01) | none | signal not imported (12) | minor fixes |
| content-swap | 2 of 3 clean (d01) | none | none | good |
| context-menu | 3 of 3 clean (d01) | none | icon member (09) | minor fixes |
| copy-button | 3 of 3 clean (d01) | none | none | good |
| cursor | 3 of 3 clean, 1 silent (d01) | none | quick start rubyButton not imported (08) | minor fixes |
| date-picker | 3 of 3 clean (d01) | none | signal not imported (12); provideDatePickerConfig origin (13); users: undefined vs signal forms p02-06; trigger 37px vs 40px p07-05 | minor fixes |
| date-range-picker | 3 of 3 clean (d01) | none | signal not imported (12); provideDatePickerConfig origin (13) | minor fixes |
| description-list | 2 of 3 clean (d01) | none | pattern needs RubyCardImports, RubyAutoSkeleton (07) | minor fixes |
| dialog-and-alert-dialog | 3 of 4 clean (d01) | none | icon member (09); users: p06-03 (same as d01-09); footer landmark p05-08; open from code p07-10 | minor fixes |
| diff-view | 4 of 4 clean (d01) | none | none | good |
| dither | 4 of 5 clean, 1 silent (d01) | none | pattern needs RubyGradient, RubyButtonImports (07, 08) | minor fixes |
| dock | 2 of 4 clean (d01) | none | apps array vs signal, launch() fails (02) | fix needed |
| donut-chart | 3 of 3 clean (d01) | none | none | good |
| drawer | 4 of 4 clean (d01) | none | icon member (09); users: rubyDialogTitle advice crashes the drawer p07-01; open from code p07-10 | fix needed |
| empty-state-block | 2 of 3 clean (d01) | none | pattern needs RubyCardImports (07); icon members (09) | minor fixes |
| expand-gallery | 3 of 3 clean (d01) | none | none | good |
| field | 2 of 3 clean, 1 silent (d01) | none | pattern needs RubyIcon, RubyButtonImports, ReactiveFormsModule, RubyLabel (07, 08, 10); users: formControlName dead p01-01 | minor fixes |
| fieldset | 2 of 3 clean (d01) | none | pattern needs RubyNumberField (07) | minor fixes |
| file-upload | 2 of 4 clean (d01) | none | nextId and files undeclared (12); users: accept typed string[] in table p01-06 | minor fixes |
| floating-action-button | 3 of 3 clean (d01) | none | users: class override advice fails p07-02 | fix needed |
| footer | 3 of 3 clean (d01) | none | none | good |
| form-field | 2 of 5 clean, 1 silent (d01) | none | forms companions unnamed, model undeclared (10); rubyButton (08); users: formControlName quick start dead p01-01; no server error, required or error summary pattern p01-08, p05-02, p05-03; no ngModel p11-03 | fix needed |
| fuse | 2 of 3 clean, 1 silent (d01) | none | quick start rubyInteractive not imported (08) | minor fixes |
| gradient | 4 of 5 clean, 1 silent (d01) | none | pattern needs RubyDither (07, 08) | minor fixes |
| hero | 3 of 3 clean, 1 silent (d01) | none | quick start rubyButton not imported (08) | minor fixes |
| hold-to-confirm-button | 3 of 3 clean (d01) | none | none | good |
| hotkey | 2 of 4 clean (d01) | none | RubyHotkeys and RubyKbd not imported (04) | fix needed |
| hover-card | 3 of 3 clean (d01) | none | none | good |
| hover-expand-gallery | 2 of 2 clean (d01) | none | no standard sections (15) | minor fixes |
| hover-roster | 2 of 3 clean (d01) | none | none | good |
| hover-zone | 3 of 4 clean, 1 silent (d01) | none | pattern needs rubyIndicator, RubyShape (07, 08); signal (12); users: roving focus import p14-07 | minor fixes |
| icon | 3 of 5 clean, 1 silent (d01) | none | icon members (09); unlabeled icon-only button (11); rubyButton (07, 08) | minor fixes |
| icon-button | 3 of 3 clean, 1 silent (d01) | none | pattern needs RubyTooltipTrigger (08) | minor fixes |
| icon-state | 4 of 4 clean (d01) | none | icon members (09) | minor fixes |
| image | 3 of 3 clean (d01) | none | none | good |
| in-view-and-stagger | 3 of 3 clean, 1 silent (d01) | none | quick start rubyShape/rubyLayer not imported (08) | minor fixes |
| inline-alert | 3 of 3 clean (d01) | none | none | good |
| instant-nav | 3 of 5 clean (d01) | no table; RubyPrefetchFn undocumented | rubyPrefetch fails strict TS, no imports (05); ruby-card (07); exported types undocumented; users: no SSR note p09-10 | fix needed |
| interactive | 2 of 3 clean (d01) | none | pattern needs RubyIcon (07) | minor fixes |
| kbd | 3 of 3 clean, 2 silent (d01) | none | quick start rubyButton not imported (08); rubyMenuItem (08) | minor fixes |
| layer | 3 of 3 clean (d01) | none | users: host-directive use not covered p14-02 | minor fixes |
| layout-transition | 3 of 3 clean, 2 silent (d01) | none | quick start rubyShape/rubyLayer not imported (08) | minor fixes |
| lazy | 2 of 3 clean (d01) | none | none | good |
| lightbox | 3 of 3 clean (d01) | none | none | good |
| line-chart | 3 of 3 clean (d01) | none | users: format on axis only sometimes p08-07 | minor fixes |
| link | 3 of 3 clean (d01) | none | none | good |
| list | 2 of 3 clean (d01) | none | pattern needs RubyAutoSkeleton (07); icon members (09) | minor fixes |
| listbox | 3 of 3 clean (d01) | none | labels/picked undeclared, signal (12) | minor fixes |
| living-ascii | 3 of 3 clean (d01) | not in api.md | missing from api.md (14) | minor fixes |
| logos-and-quotes | 3 of 3 clean, 1 silent (d01) | none | pattern rubyButton not imported (08) | minor fixes |
| marquee | 1 of 2 html (d02) | none | RubyImage | minor fixes |
| menu | 2 of 2 html (d02) | none | none | good |
| message | 3 of 3 html (d02) | none | users: (ratingChange) not shown p06-08 | minor fixes |
| meter | 2 of 2 html (d02) | none | none | good |
| model-picker | 2 of 2 html (d02) | none | none | good |
| morphing-dialog | 0 of 2 html (d02) | none | RubyButtonImports, rubyArrowUpRight (quick start) | fix needed |
| morphing-popover | 1 of 2 html (d02) | none | RubyButtonImports | minor fixes |
| multi-select | 1 of 2 html (d02) | none | FormField (signal forms); users: Gotchas contradict on forms p02-07 | minor fixes |
| navigation-menu | 2 of 2 html (d02) | none | none | good |
| number-field | 0 of 2 html (d02) | none | RubyFormField (quick start), RubyIcon, ReactiveFormsModule; users: rubyError="max" pattern can never show p11-02 | fix needed |
| option-list | 1 of 2 html (d02) | none | NgpSelectOption only in a comment | minor fixes |
| otp-input | 2 of 2 html (d02) | none | none | good |
| pagination | 2 of 2 html (d02) | none | none | good |
| password-field | 1 of 2 html (d02) | none | RubyFormField | minor fixes |
| popover | 2 of 2 html (d02) | none | users: no custom float recipe p14-03 | minor fixes |
| preloaders | 2 of 2 html (d02) | none | none | good |
| pricing | 2 of 2 html (d02) | block heading inputs absent from table (named in prose) | none | good |
| progress | 2 of 2 html (d02) | none | none | good |
| progressive-blur | 2 of 2 html (d02) | none | none | good |
| project-grid | 2 of 2 html (d02) | block heading inputs absent from table and prose | none | minor fixes |
| prompt-composer | 1 of 3 html (d02) | none | RubyModelPicker; `[icon]` on icon button; users: (send) untyped p06-08; Copy for AI order p06-04 | minor fixes |
| radio-group | 1 of 2 html (d02) | none | FormsModule | minor fixes |
| rating | 0 of 2 html (d02) | none | ReactiveFormsModule (quick start) | fix needed |
| reasoning-and-tool-call | 3 of 3 html (d02) | none | users: stored history shows 0s p06-09 | minor fixes |
| relative-time | 2 of 2 html (d02) | none | none | good |
| save-bar | 3 of 3 html (d02) | none | users: no NgForm pattern p11-03 | minor fixes |
| scroll-area | 1 of 2 html (d02) | none | RubyCardImports | minor fixes |
| scroll-fade | 2 of 2 html (d02) | none | none | good |
| search-field | 1 of 2 html (d02) | none | ReactiveFormsModule | minor fixes |
| section | 1 of 2 html (d02) | none | RubyStack | minor fixes |
| segmented-control | 1 of 2 html (d02) | none | ReactiveFormsModule, RubyIcon | minor fixes |
| select | 1 of 2 html (d02) | none | FormField (signal forms); users: signal<T | undefined> fails with [formField] p01-05, p02-06; no ngModel p11-03 | fix needed |
| selectable-list | 1 of 2 html (d02) | none | RubyAvatar | minor fixes |
| separator | 1 of 2 html (d02) | none | RubyButtonImports | minor fixes |
| settings | 4 of 4 html (d02) | none | users: row wrap rule p06-11 (unconfirmed) | minor fixes |
| shaders | 2 of 2 html (d02) | none | none | good |
| shape | 0 of 3 html (d02) | none | groupShape import; users: notch button CSS not shown p14-10 | minor fixes |
| shape-clip | 1 of 2 html (d02) | none | RubyButtonImports; `#open` is a component, not an element | fix needed |
| sidebar | 1 of 4 html (d02) | none | NG3004 RubyTooltipTrigger (known, library side); users: slot actions do not close drawer p06-10 | blocked by library |
| skeleton | 1 of 2 html (d02) | none | RubyAutoSkeleton | minor fixes |
| slide-out-player | 2 of 2 html (d02) | none | none | good |
| slider | 2 of 2 html (d02) | none | none | good |
| sliding-indicator | 3 of 3 html (d02) | none | users: square thumb p14-06; roving focus import p14-07 | minor fixes |
| sliding-number | 2 of 2 html (d02) | none | none | good |
| smooth-caret | 3 of 3 html (d02) | none | none | good |
| sortable-list | 0 of 2 html (d02) | none | `Task` type, RubyEmptyState | minor fixes |
| sparkline | 2 of 2 html (d02) | none | none | good |
| spinner | 1 of 2 html (d02) | none | RubyButtonImports | minor fixes |
| split-button | 2 of 2 html (d02) | none | none | good |
| split-pane | 1 of 2 html (d02) | none | RubyScrollArea | minor fixes |
| stack-cluster-grid | 1 of 2 html (d02) | none | RubySection, RubyCardImports | minor fixes |
| status-dot | 2 of 2 html (d02) | none | none | good |
| step-track | 0 of 2 html (d02) | none | `names`, `current` undeclared | minor fixes |
| stepper | 2 of 2 html (d02) | none | users: blocked linear step not covered p05-04 | minor fixes |
| streaming-text | 2 of 3 html (d02) | none | RubyReasoning | minor fixes |
| suggestions | 1 of 2 html (d02) | none | RubyThread, RubyMessageImports, RubyPromptComposerImports | minor fixes |
| surface-and-well | 1 of 2 html (d02) | none | RubyIcon | minor fixes |
| switch | 2 of 2 html (d02) | none | none | good |
| table | 0 of 2 html (d02) | none | CurrencyPipe and `Usage` (quick start); CSS inside the html fence; DecimalPipe, RouterLink, RubyButtonImports, RubyStatusDot, RubyEmptyState; users: loading claim false p02-03; who sorts p11-07, p02-08; RubySort shape p12-07 | fix needed |
| table-of-contents | 2 of 2 html (d02) | none | none | good |
| tabs | 1 of 2 html (d02) | none | RubyIcon; users: phone height claim does not match p07-05 | minor fixes |
| tag-input | 2 of 2 html (d02) | none | users: no forms pattern p11-03 | minor fixes |
| text-loop | 2 of 2 html (d02) | none | none | good |
| text-reveal | 2 of 2 html (d02) | none | none | good |
| text-scramble | 2 of 2 html (d02) | none | none | good |
| text-shimmer | 1 of 2 html (d02) | none | RubyIcon | minor fixes |
| theme-and-motion-settings | 0 of 2 html (d02) | none | RubyTheme, RubyMotion import; users: no pattern inside settings p06-12 | minor fixes |
| theme-toggle | 3 of 3 html (d02) | none | none | good |
| thread | 1 of 2 html (d02) | none | RubySuggestions | minor fixes |
| tilt-spotlight-magnetic | 2 of 2 html (d02) | none | Title names a missing effect | minor fixes |
| time-field | 2 of 2 html (d02) | none | none | good |
| timeline | 2 of 2 html (d02) | none | none | good |
| toast-card | 0 of 1 html (TS: 2/3 blocks) (d02) | none | RubyToastCard (quick start); `save()` returns void | fix needed |
| toggle-button | 1 of 2 html (d02) | none | RubyToolbarImports | minor fixes |
| toggle-group | 1 of 2 html (d02) | none | ReactiveFormsModule | minor fixes |
| toolbar | 2 of 2 html (d02) | none | none | good |
| tooltip | 2 of 2 html (d02) | none | RubyTooltip exported, undocumented | good |
| tree | 2 of 2 html (d02) | none | none | good |
| video-player | 2 of 2 html (d02) | none | none | good |
| video-source | 1 of 2 html (d02) | none | RubyAscii | minor fixes |
| view-transitions | 0 of 2 html (TS: 1/1) (d02) | none | RouterOutlet, RouterLink | minor fixes |
| virtual-list | 1 of 2 html (d02) | none | RubyEmptyState | minor fixes |
| docs/design.md | 1 TS block (internal sketch, not compiled) (d02) | 0 (knobs match tokens) | users: touch target claim p07-05; layer paints from repo generator p04-04 | minor fixes |
| docs/icons.md | 0 of 2 html (d02) | none | RubyIconSet, RubyIconState | minor fixes |
| docs/labels.md | 1 of 1 html (d02) | none | users: repo path p13-02, p05-09 | minor fixes |
| docs/motion.md | no code (d02) | 0 (speed table matches source) | users: unexported helpers named p14-05 | minor fixes |
| docs/restyling.md | CSS block, variables exist (d02) | none | users: rebrand fails in dark, tokens missing p04-01, p04-02, p04-04, p04-08, p12-09; repo paths p04-09, p14-04 | fix needed |

Totals: 166 rows; 54 good, 95 minor fixes, 16 fix needed, 1 blocked by library.

## Examples that do not compile

First examples (quick start or the setup snippet next to it), with only the imports the guide shows:

| Guide | Error | Missing | Id |
|---|---|---|---|
| sidebar | NG3004 on examples 1, 3, 4 | library export, not the doc | d02-docs-audit-m-z-01 |
| toast-card | NG8001 `ruby-toast-card` | `RubyToastCard` | d02-docs-audit-m-z-01 |
| morphing-dialog | NG8002 `[iconEnd]` | `RubyButtonImports`, `rubyArrowUpRight` | d02-docs-audit-m-z-01 |
| number-field | NG8001 `ruby-form-field` | `RubyFormField` | d02-docs-audit-m-z-01 |
| rating | NG8002 `[formControl]` | `ReactiveFormsModule` | d02-docs-audit-m-z-01 |
| table | NG8004 `currency`, TS2304 `Usage` | `CurrencyPipe`, a `Usage` type | d02-docs-audit-m-z-01 |
| call-to-action | TS2304 `RubyButton`, NG1010 | `RubyButtonImports` | d01-docs-audit-a-l-03 |
| dock | TS2339 `update`, TS2349 | `apps` must be a signal | d01-docs-audit-a-l-02 |
| hotkey | TS2304 `RubyHotkeys`, TS2571 | `RubyHotkeys`, `RubyKbd` | d01-docs-audit-a-l-04 |
| theme-and-motion-settings | TS2304 `RubyTheme`, `RubyMotion` | root import | d02-docs-audit-m-z-06 |
| icons.md | TS2552 `RubyIconSet`, NG8001 `ruby-icon-state` | `RubyIconSet`, `RubyIconState` | d02-docs-audit-m-z-11 |

Examples that still fail after every import is added:

| Guide | Error | Id |
|---|---|---|
| card-and-notch-card, hub button pattern | TS2740 `RubyIconButton` is not `HTMLElement` | d01-docs-audit-a-l-01 |
| shape-clip, example 2 | TS2322 `RubyIconButton` not assignable to `ElementInput` | d02-docs-audit-m-z-04 |
| instant-nav, prefetch route | TS7031 implicit `any` under `strict` | d01-docs-audit-a-l-05 |
| table, pattern block | NG5002, CSS lines inside the html fence | d02-docs-audit-m-z-05 |
| prompt-composer, edit button | NG8008 required `icon` | d02-docs-audit-m-z-09 |
| toast-card, promise block | TS2345 `void` to `Promise` | d02-docs-audit-m-z-08 |
| sortable-list, table, step-track | TS2304 / TS7006 undeclared types and members | d02-docs-audit-m-z-12 |
| form-field, signal forms block | TS2339 on an untyped `model` | d01-docs-audit-a-l-10 |

Pass rates: d02 compiled 126 of 176 html examples first try and 166 with imports from other guides; 10 failed for real mistakes. d01 logs: `evidence/d01-docs-audit-a-l/errors-asis.txt`, `errors-fixed.txt`, `errors-nostub.txt`. d02 logs: `evidence/d02-docs-audit-m-z/errors-main.txt`, `errors-pass2.txt`.

Compiled but wrong at runtime: form-field `formControlName` binds nothing (p01-junior-01, d01-docs-audit-a-l-10), 20 guides with silent directive attributes (d01-docs-audit-a-l-08), drawer `rubyDialogTitle` crash (p07-mobile-01).

## API mismatches between docs and source

The audits found no mismatch in names, aliases, required flags or defaults (d01, d02). Users found these:

| Doc | Says | Source or behaviour | Id |
|---|---|---|---|
| file-upload.md API table | `accept: string[] \| undefined` | `input<string[] \| undefined, string \| string[] \| undefined>`: the table shows the read type, the Gotchas and examples pass a string | p01-junior-06 |
| prompt-composer.md, message.md | `(send)` listed as "outputs from primitive", no type; `[(rating)]` only | `(send)` emits a string; inside `@for` you need `[rating]` and `(ratingChange)` | p06-ai-coder-08 |
| motion.md | `swapContent`, `RubyFloatGlide`, `RUBY_STAGGER_BUDGET`, `staggerStep()`, `ms(base)` | First four not exported; `ms` is `RubyMotion.ms()` | p14-extender-05 |
| select.md | `signal<T \| undefined>` works with `[formField]` | Signal forms need `null` or `''` | p01-junior-05, p02-enterprise-06 |
| table.md | `RubySort` imported, shape not shown | `{ key: string; dir: 'asc' \| 'desc' }` | p12-tech-lead-07 |
| combobox.md | No `emptyText` | p05 says the `.d.ts` has `emptyText` on `RubyCombobox`. Checked during synthesis: in source it is on the internal `RubyComboPanel` (`pickers/combo-parts.ts:143`), not on `RubyCombobox`, and d01 found no undocumented combobox input. Resolved in the final pass: in the built `.d.ts`, `emptyText` belongs to `RubyAutocomplete` (documented in `docs/api.md`) and `RubyCombobox` does not expose it. The guide is right; the gap is the missing input | p05-a11y-09 |

Statements contradicted by behaviour are in Findings, item 15.

## Undocumented public API

| Export | Where | State | Id |
|---|---|---|---|
| `RubyTooltip` (`ruby-tooltip`) | `/overlays` | Only exported declarable with no guide and no internal marker | d02-docs-audit-m-z-14 |
| `[rubyLivingAscii]` | api.md | Has a guide but no api.md row; api.md header date is stale (2026-11-20 against a 2026-12-16 change) | d01-docs-audit-a-l-14 |
| `RubyPrefetchFn`, `RubyPrefetchContext` | `/navigation` | Exported, never mentioned | d01-docs-audit-a-l-05 |
| `heading`, `eyebrow`, `lede`, `layout`, `align` on `RubyProjectGrid`, `RubyPricing` | `/blocks` | Host-directive inputs missing from the generated tables; project-grid's examples use them | d02-docs-audit-m-z-13 |
| `RubyHotkeys` | `/patterns` | Exported, used in snippets, never imported in them | d01-docs-audit-a-l-04 |
| `RubyFormControl` | `/pickers`, `/choice` | Exported, only decisions.md mentions it | p14-extender-08 |
| SCSS mixins `push`, `still`, `indicator`, `touch-target`, `truncate` | `styles/` | Shipped, no doc, no `./styles/*` export | p14-extender-04 |
| `--ruby-bright`, `--ruby-deep`, `--ruby-on`, `--r-tip`, `--smooth`, `--weight`, `--depth` | global tokens | Needed for a rebrand, missing from the restyling.md table | p04-themer-02, p04-themer-08, p12-tech-lead-09 |
| `RubyLabels` key list | `/services` | Only reachable through a hashed `.d.ts` | p05-a11y-09, p13-rtl-i18n-02 |

## Docs for AI agents

From p06-ai-coder, which built a chat screen with an agent fed only Copy for AI output and the guides.

- Copy for AI on `/chat` (Serious, p06-ai-coder-01): 870 characters: install lines plus a 3-line `<ruby-thread>` stub. No guide, and not the 2.3 KB template and 9.4 KB TypeScript the page shows. An agent builds a static two-message thread. Evidence: `evidence/p06-ai-coder/copy-for-ai/chat-chat.ai.md` against `chat-chat.0.Template.txt`.
- "Angular example" is always a stub (Moderate, p06-ai-coder-02), although the docs say Copy for AI copies "the first Angular example". Copy the demo shown first, or call the section "Minimal example".
- Order and scope (Minor, p06-ai-coder-04): on `/prompt-composer` the model picker guide comes first; the thread guide, a required parent, is left out.
- Machine-readable facts are dropped (Moderate, p06-ai-coder-13): frontmatter (`classes`, `selectors`, `related`, `layer`) is not copied; the thread API row names no class, so `RubyThread` only appears in the quick start. `docs/api.md` is the best single LLM file in the repo but nothing points to it.
- Errors agents cannot fix from docs: NG3004 points at line 1 of the user's file (p06-ai-coder-05); the body font has no documented token (p06-ai-coder-07); `pencil` in the dialog quick start is never declared (p06-ai-coder-03).
- What helped the agent: consistent `Ruby*Imports` constants, entry points by folder, lucide icon names, short Gotchas. Zero template or type errors from its own code (p06 What works well).
- docs/README.md as agent context is noise: half of it is maintainer material (p06 session log step 2).

What an llms.txt should contain (p06-ai-coder, "What one machine-readable file should contain"):

| Part | Content |
|---|---|
| Header | Install line; the global `@use`; the body font, colour and ground lines; icon naming (lucide names, `ruby` prefix, camelCase); selector prefix (`ruby-*` elements, `ruby*` attributes) |
| Per component | Entry point import line; `Ruby*Imports` constant or class names; selectors; inputs, models and outputs with types and defaults, outputs resolved to their payload type; required parent or slot (for example `ruby-message-actions` as a direct child of `ruby-message`, the composer in `rubyThreadFooter`); the Gotchas list; one complete example |
| Where | Showcase root and inside the package |
| Source | `docs/api.md`, each guide's frontmatter and Gotchas already hold almost all of it |

p06 compares with shadcn's per-component `registry.json` and the `llms.txt` plus `llms-full.txt` many libraries publish.

## Unchecked

- Sidebar examples 1, 3 and 4 could not be compiled past NG3004, so their templates are unverified (d02 Not tested). The a to l guides contain no sidebar examples (d01 Method).
- p06, p12 and p13 built the sidebar only after patching `node_modules`; p12 kept it out of its spike.
- design.md's `animator.drive` sketch: signature checked, not compiled (d02).
- Every colour token in design.md: only the knob table and control and float tokens were spot-checked (d02).
- CSS blocks in scroll-fade, shape-clip, sparkline and thread: they style the reader's own classes (d02).
- docs/design.md, motion.md, restyling.md and labels.md beyond their links, for a to l (d01); d02 covered them as top-level docs.
- `npm run docs:check` itself (d01, d02).
- Parser false positives d01 removed by hand: ascii-art and quotes/logo-strip defaults, icon-button `variant` and `icon`, date-range-picker `placement`, `rubyHoverZone`, block host inputs, chart-frame, gradient `colors` (d01 Coverage).
- The combobox `emptyText` disagreement (API mismatches table).
