# ruby-ui compared with shadcn/ui

Night run 2026-12-17. Merged from c01-controls-overlays and c02-display-data-system (both complete),
the `Compared with what I know` and `Where I was limited` sections of persona reports p01 to p14, and
p03-shadcn (partial). Reports: `.scratch/night/reports/`. Evidence: `.scratch/night/evidence/<agent id>/`.

## Read this first

- Tested: two code reviews compared ruby-ui 0.1.0 (source, guides, `docs/api.md`, the tarball) with shadcn/ui 4.24.1 (repo `b19754fa65`, read 2026-12-17): 55 component pairs and the system around them. Fourteen personas added what their usual library gives them.
- Merged findings from the two reviews: 0 Critical, 7 Serious, 9 Moderate, 7 Minor. Persona findings cited here are counted in their own records. The review findings all come from reading source. None was run in a browser, except where a persona hit the same thing while building an app.
- Verdict: ruby-ui is the more finished library. Loading, empty states, motion, forms and a11y come built in. A shadcn developer is limited by closed APIs: options that ng-primitives already has are not passed through, and data components take data with no templates.
- The five that matter most:
  1. The AGPL-3.0 licence. shadcn, spartan, Material and PrimeNG are all MIT (c02-display-data-system-01, p12-tech-lead-01).
  2. The table always sorts on the client and keys selection by object reference (c02-display-data-system-02, -03, p02-enterprise-08, p11-crud-backend-07).
  3. Floats and dialogs open only from a trigger element: no `[open]`, no service, no `show()` (c01-controls-overlays-03, p02-enterprise-10, p07-mobile-10).
  4. Date pickers cannot limit dates, and comboboxes cannot search a server (c01-controls-overlays-01, -02, p02-enterprise-15).
  5. Breadcrumb links reload the whole Angular app (c02-display-data-system-04, p11-crud-backend-06).

## How ruby-ui compares in usability

Short verdict. On the first day, ruby-ui is easier: one `npm i`, one SCSS line, and components that already have loading, empty and error states, motion, form support and ARIA. shadcn gives you source to edit, so nothing is ever closed. In ruby-ui the developer hits a wall where the API stops, and the only way past it is a fork. Most of those walls are cheap to remove, because ng-primitives already has the option and ruby-ui does not pass it through (c01-controls-overlays-03, c02-display-data-system-08, -11).

Two known run-wide problems block a shadcn migrant before any API question comes up. Any app that uses the sidebar fails to build from the package with NG3004 (p03-shadcn-01 in its session log, p06-ai-coder-05, p12-tech-lead-12, p13-rtl-i18n-04). The stylesheet also never styles `body`, so page text is Times New Roman, while shadcn's `globals.css` sets the body ground and colour on install (p01-junior-02, p02-enterprise-02, p05-a11y-06, p06-ai-coder-07, p07-mobile-03, p08-dataviz-01, p09-marketing-05, p10-indie-02, p12-tech-lead-08). See the other records of this run for both.

### System level

| Topic | shadcn/ui (Dec 2026) | ruby-ui 0.1.0 | What it means for the developer | Ids |
| --- | --- | --- | --- | --- |
| Install and update | `npx shadcn add` copies source into the app; `add --diff`, `--dry-run`, `--view`, `apply`, `migrate`, `eject`, presets | npm package with 24 entry points and one global SCSS import. Install took 3 seconds and pulled in the peer dependencies by itself | ruby-ui users get fixes with `npm update` but cannot edit a component without a fork. shadcn users own the code and merge updates by hand. shadcn copies only the components in use, while every persona's small ruby-ui app went over Angular's default 500 kB budget. ruby-ui has no versioned changelog and no `ng update` schematics for renames | c02 system table, p03-shadcn session log 21:27, p01-junior-09, p02-enterprise-13, p04-themer-10, p06-ai-coder-06, p08-dataviz-12, p10-indie-07, p11-crud-backend-08, p14-extender-09, p12-tech-lead-02 |
| Licence | MIT | AGPL-3.0-or-later | Closed-source SaaS teams need legal review before adopting it | c02-display-data-system-01, p12-tech-lead-01 |
| Theming and tokens | Semantic pairs (`primary` and `primary-foreground`, `muted`, `card`, `sidebar-*`, `chart-1..5`) in OKLCH, set in `:root` and `.dark` at equal specificity; `--radius` with derived steps | `--ruby-100..1000` brand ramp, `--r`, `--r-card`, `--density`, `--font`, `--chart-1..8`, layer paints, and `--ruby-<component>-<knob>` per component | ruby-ui has more per-component knobs, and personas rated them better than shadcn's "edit the class string". It has no public semantic colour roles: a rebrand takes thirteen values instead of two per mode, a brand set on `:root` falls back to ruby red in system dark mode, and neutral surfaces cannot be rebranded | c02 system table, p04-themer-01, -04, p12-tech-lead-09, p04 and p12 "Compared with" |
| Dark mode | `.dark` class, theme provider per framework | `RubyTheme.mode` signal, `data-theme` on any element (scoped themes), device default and saved choice built in | ruby-ui is ahead | c02 system table |
| Density, font, motion | Edited in classes; `cn-*` preset styles | `--density`, `--font`, `RubyMotion.speed` with Instant and `prefers-reduced-motion` | ruby-ui is ahead. Gaps: `--density` does not reach card, dialog or panel padding, and there is no theme-level default speed | c02 system table, p04-themer-05, -06 |
| Composition | `render` (Base UI) or `asChild` (Radix), `className` merged with `cn`, `cva` variants, `data-slot` hooks | Host directives, attribute selectors on native elements (`a[rubyButton]`), content projection, `ng-template` slots, `look` and `variant` inputs, host class and `data-*` hooks | The two are equal for markup. ruby-ui has fewer slots in data components. A wrapper component cannot reuse the button look on one element, because `RubyButton` is a component, not a directive. That is the case `asChild` solves | c02 system table, c02-display-data-system-02, -05, -06, -07, p14-extender-01 |
| Global configuration | `components.json` (style, base, aliases, icon library, registries) | `provideRubyLabels`, `provideRubyOverlays`, `provideRubyIconSet`, `provideRubyToaster`, `provideRubyInstantNav`; no component defaults | Every option must be repeated on every instance or tuned through CSS variables. Personas also asked for one `provideRuby(...)` instead of several | c02-display-data-system-12, p09-marketing "Where I was limited" |
| Forms | Field components plus guides for React Hook Form, TanStack Form, Formisch, server actions | Every value control is a ControlValueAccessor with typed values; `ruby-form-field` wires ids and shows errors per validator, only after touch | ruby-ui is ahead on wiring. Personas missed react-hook-form's `setError(..., { message })` for server errors, focus on the first invalid field, and a `{ start, end }` date range in a form | c01 summary, p01-junior-08, p01 "Compared with", p02-enterprise-04, p05-a11y-03 |
| SSR | RSC flag, cookie-backed sidebar state | 62 files defer DOM work to `afterNextRender`; shapes have a CSS fallback paint. There is no SSR guide, and the known prerender crash leaves pages empty | Not usable for prerendered marketing pages today. Sidebar state is not persisted, so an SSR app would flash the wrong width | c02 system table, p09-marketing-01, -10, c02-display-data-system-09 |
| TypeScript | Props typed through the primitives | Signal inputs with union types, generic `RubyTable<T>`, `RubyColumn<T>`, generic values on select and toggle group | Comparable. `RubyColumn.key` is not `keyof T` and `rubyCell` rows are untyped | c02 system table, c01 select and toggle group tables, p02-enterprise-09 |
| AI support | MCP server (`shadcn mcp init`), skills, `shadcn docs <c>`, `shadcn info --json`, `llms.txt`, a composition tree per page | A "Copy for AI" button per showcase page, guides with frontmatter. No `llms.txt`, MCP server or skill | Copy for AI hands an agent a stub instead of the example on screen, and drops the frontmatter. `llms.txt` generated from the guides would close most of the gap | c02 system table, p06-ai-coder-01, -02, -13 |
| Docs | Per page: install, usage, composition tree, examples, API, RTL, changelog | Per guide: when to use, quick start, API, options, patterns, a11y, gotchas, restyling; generated `api.md` | ruby-ui guides are deeper on design advice, and the "Which one?" tables found Sheet and Sonner in under a minute. shadcn is better at showing structure. The word "shadcn" appears nowhere in the docs, so a migrant has to guess names | c02 system table, p03-shadcn session log 21:28 to 21:30 |
| Blocks | App blocks (dashboard, sidebar, login), `init --template`, community registries | `blocks` entry with marketing sections (hero, pricing, CTA, footer) and showpieces | shadcn has app shells. ruby-ui has none | c02 system table |
| RTL | `migrate rtl`, logical classes, an RTL section per page | Not documented | See the p13 record | c02 system table, p13-rtl-i18n-01 |

What personas said their usual library gives them, where it bears on this comparison:

| Persona | Usual library | What it does that ruby-ui does not | Ids |
| --- | --- | --- | --- |
| p01 junior | shadcn, react-hook-form | Base layer on install; `setError` with a server message; focus on the first invalid field; only the used components ship | p01 "Compared with", p01-junior-02, -08, -09 |
| p02 enterprise | Angular Material | `MatDialog.open(C, { data, width, disableClose })` with a typed ref; `mat-paginator` with page sizes and "1-8 of 36"; `matSortChange` for server sorting; one `ErrorStateMatcher` | p02 "Compared with", p02-enterprise-08, -10 |
| p04 themer | Radix Themes, shadcn | `accentColor` or `--primary` per mode is enough to rebrand; `grayColor` for neutrals; `scaling` for density | p04 "Compared with", p04-themer-01, -04, -05 |
| p06 AI coder | shadcn registry, `llms.txt` | Machine-readable docs per component; copy-out of the full demo source | p06 "Compared with", p06-ai-coder-01, -13 |
| p07 mobile | Ionic, vaul | Sheets and modals opened from code; safe-area tokens; swipe rows | p07 "Compared with", p07-mobile-10 |
| p08 data viz | Recharts, Tremor, AG Grid | Series colours, `null` gaps with `connectNulls`, axis domain, `tickFormatter`, custom tooltip, legend toggle, click events | p08 "Compared with", p08-dataviz-06 |
| p12 tech lead | Material, PrimeNG, spartan | MIT licence; a CHANGELOG per version with breaking changes and `ng update`; lazy snack bar | p12 "Compared with", p12-tech-lead-01, -02, -06 |
| p14 extender | Radix, Material, CDK | `asChild` and Slot; directives with defaulted inputs that work as host directives; a documented Sass API | p14 "Compared with", p14-extender-01, -02, -04 |

## What each exposes

One table per component pair. shadcn read on 2026-12-17: `shadcn` CLI 4.24.1, repo `shadcn-ui/ui` at commit `b19754fa65`, new-york-v4 registry and the Base UI default base. Primitives: Radix UI 1.9.0, Base UI 1.9.0, cmdk 1.1.1, vaul 1.1.2, sonner 2.0.8, input-otp 1.5.0, react-day-picker 10.0.3, Recharts v3, react-resizable-panels v4, Embla. ruby-ui: this branch's source first, guides and `docs/api.md` as a cross-check, ng-primitives 0.132. Copies of the shadcn sources: `evidence/c01-controls-overlays/shadcn/` and `evidence/c02-display-data-system/shadcn/`.

Marks: same (same job, same name), different name (same job, another name or shape; the note says how it differs), ruby-ui only, shadcn only. Props that every shadcn part has only because of React or Tailwind (`asChild`, `render`, `className`, `forceMount`, `data-slot`, ref forwarding) are left out of the rows. Their ruby-ui counterpart is the host class plus content projection on a native element or attribute selector. Input group appears once, under controls.

### Controls, actions and overlays (c01-controls-overlays)

#### Button

shadcn `Button` (cva over a `<button>`, Radix `Slot` for `asChild`). ruby-ui `button[rubyButton]`,
`button[rubyIconButton]` (`actions/button.ts`, `button-surface.ts`), on ng-primitives `NgpButton`.

| shadcn | ruby-ui | Mark |
| --- | --- | --- |
| `variant`: default, destructive, outline, secondary, ghost, link | `variant`: primary, secondary, float, ghost, danger | different name (no `outline`; `link` is a separate `a[rubyLink]`; ruby adds `float`) |
| `size`: xs, sm, default, lg | `size`: sm, md, lg | different name (no xs) |
| `size`: icon, icon-xs, icon-sm, icon-lg | `button[rubyIconButton]` with `size`, `round` | different name |
| `asChild` (render as link or router link) | selector also matches `a[rubyButton]` | different name (only `<a>` and `<button>`) |
| `disabled` (native) | `disabled: boolean \| 'soft'` from NgpButton | ruby-ui only (`soft` keeps focus for a tooltip) |
| `type` (native) | `type` input, defaults to `button` | same (ruby defaults safely) |
| children with `<svg>` | `icon`, `iconEnd` inputs, `morph` | different name |
| (none; apps compose `Spinner` + `disabled`) | `loading` (NgpButton pending): width-stable spinner swap, ignores clicks, stays focusable | ruby-ui only |
| `data-slot`, `data-variant`, `data-size` | `data-variant`, `data-size`, `data-icon`, `data-leading`, `data-trailing`, plus NgpButton `data-hover`, `data-press`, `data-focus-visible`, `data-disabled` | same, ruby-ui adds state |
| `className` override | `--ruby-button-height`, `-padding`, `-gap`, `-radius`, `-font-size` | different name |
| (none) | `aria-label` required on icon button (`input.required`) | ruby-ui only |

#### Toggle

shadcn `Toggle` (Radix Toggle). ruby-ui `button[rubyToggleButton]` (`actions/toggle-button.ts`) on `NgpToggle`.

| shadcn / Radix | ruby-ui | Mark |
| --- | --- | --- |
| `pressed`, `onPressedChange` | `[(selected)]` (`selected` + `selectedChange`) | different name |
| `defaultPressed` | initial `selected` value | different name |
| `disabled` | `disabled` | same |
| `variant`: default, outline | (none; off is ghost, on is a raised cap) | shadcn only |
| `size`: sm, default, lg | `size`: sm, md, lg | different name |
| `data-state=on/off`, `data-disabled` | `data-selected`, `data-disabled` (NgpToggle) | different name |
| (none) | `icon`, `iconOn` (icon swaps when on), `iconOnly` | ruby-ui only |
| (none) | adjacent on toggles in a toolbar fuse into one shape | ruby-ui only |
| form control | no ControlValueAccessor; bind `selected` | same (neither is a form control) |

#### Toggle group

shadcn `ToggleGroup`, `ToggleGroupItem` (Radix ToggleGroup). ruby-ui splits it in two:
`ruby-toggle-group` (multiple) and `ruby-segmented` (single), both with `[rubyToggle]` items
(`choice/toggle-group.ts`, `segmented.ts`, `toggle.ts`).

| shadcn / Radix | ruby-ui | Mark |
| --- | --- | --- |
| `type="multiple"` | `ruby-toggle-group` | different name |
| `type="single"` | `ruby-segmented` (sliding thumb, `role=radiogroup`) | different name |
| `value`, `defaultValue`, `onValueChange` | `[(value)]` (`T[]` or `T \| null`), typed generic `T` | different name (ruby values can be any type, Radix only strings) |
| `disabled` (group) | `disabled` (group, or set by a form) | same |
| `rovingFocus` | always on (NgpToggleGroup) | shadcn only (cannot turn off; rarely needed) |
| `orientation` | (none; horizontal only) | shadcn only |
| `dir` | (none; follows document) | shadcn only |
| `loop` | (none; ng-primitives default) | shadcn only |
| `variant` (default, outline) | (none) | shadcn only |
| `size` (sm, default, lg) | `--ruby-toggle-group-height` / `--ruby-segmented-control-height` | different name (token, not input) |
| `spacing` (0 fuses items, n spaces them) | always fused tray | shadcn only |
| Item `value`, `disabled` | `[rubyToggle]="value"`, `disabled` | different name |
| `data-state`, `data-disabled`, `data-orientation` | `data-selected`, `data-disabled`, `data-orientation`, `data-type` | different name |
| (none) | ControlValueAccessor and `(touch)` for reactive, template and signal forms | ruby-ui only |
| (none) | nearest-option hover, sliding selection | ruby-ui only |

#### Checkbox

shadcn `Checkbox` (Radix Checkbox). ruby-ui `ruby-checkbox` (`choice/checkbox.ts`) on `ngpCheckbox`.

| shadcn / Radix | ruby-ui | Mark |
| --- | --- | --- |
| `checked: boolean \| 'indeterminate'`, `onCheckedChange` | `[(checked)]: boolean` and separate `[(indeterminate)]` | different name |
| `defaultChecked` | initial `checked` | different name |
| `disabled` | `disabled` (input or form) | same |
| `required` | `required` | same |
| `name`, `value` (hidden input for native form submit) | (none) | shadcn only |
| Indicator part (custom check glyph) | `ruby-check-mark` drawn inside, not replaceable | shadcn only |
| `aria-invalid` styling hook | (none on the control; `ruby-form-field` shows the error) | shadcn only |
| `data-state=checked/unchecked/indeterminate`, `data-disabled` | `data-checked`, `data-indeterminate`, `data-disabled` | different name |
| separate `<Label htmlFor>` | text content of `ruby-checkbox` is the label; a wrapping `<label>` also names it | ruby-ui only (no id wiring) |
| (none) | ControlValueAccessor, `(touch)` | ruby-ui only |

#### Radio group

shadcn `RadioGroup`, `RadioGroupItem` (Radix RadioGroup). ruby-ui `ruby-radio-group`, `ruby-radio` (`choice/radio.ts`).

| shadcn / Radix | ruby-ui | Mark |
| --- | --- | --- |
| `value`, `defaultValue`, `onValueChange` | `[(value)]: T \| null`, generic | different name |
| `disabled` (group) | `disabled` | same |
| `orientation` | `orientation` (default vertical) | same |
| `required` (group and item) | (none) | shadcn only |
| `name` (native submit) | (none) | shadcn only |
| `dir` | (none) | shadcn only |
| `loop` | (none) | shadcn only |
| Item `value`, `disabled` | `ruby-radio` `value`, `disabled` | same |
| Indicator part | dot drawn inside, not replaceable | shadcn only |
| `data-state`, `data-disabled` | `data-checked`, `data-disabled`, `data-orientation` | different name |
| (none) | arrows in the cross axis also move (`crossArrows`), nearest-option hover | ruby-ui only |
| (none) | `--ruby-radio-group-size`, `-radius`, `-gap`, `-label-gap`, `-font-size` | ruby-ui only |
| (none) | ControlValueAccessor, `(touch)` | ruby-ui only |

#### Switch

shadcn `Switch` (Radix Switch). ruby-ui `ruby-switch` (`choice/switch.ts`).

| shadcn / Radix | ruby-ui | Mark |
| --- | --- | --- |
| `checked`, `defaultChecked`, `onCheckedChange` | `[(checked)]` | different name |
| `disabled`, `required` | `disabled`, `required` | same |
| `name`, `value` | (none) | shadcn only |
| `size`: default, sm | `--ruby-switch-width`, `-height`, `-padding` | different name (token) |
| Thumb part | knob drawn inside, check and cross glyphs | ruby-ui only (glyphs) / shadcn only (replaceable thumb) |
| `data-state`, `data-disabled`, `data-size` | `data-checked`, `data-disabled` | different name |
| (none) | text content is the label, before the track | ruby-ui only |

#### Slider

shadcn `Slider` (Radix Slider, any number of thumbs). ruby-ui `ruby-slider` (one value) and `ruby-range-slider` (two) (`choice/slider.ts`).

| shadcn / Radix | ruby-ui | Mark |
| --- | --- | --- |
| `value: number[]`, `defaultValue`, `onValueChange` | `[(value)]`: `number` or `[number, number]` | different name (max two thumbs) |
| `onValueCommit` (pointer up, key) | (none; `valueChange` fires on every step) | shadcn only |
| `min`, `max`, `step` | `min`, `max`, `step` | same |
| `minStepsBetweenThumbs` | (none) | shadcn only |
| `orientation` (vertical) | (none; horizontal only) | shadcn only |
| `inverted` | (none) | shadcn only |
| `dir` | (none) | shadcn only |
| `disabled` | `disabled` | same |
| `name`, `form` | (none) | shadcn only |
| Track, Range, Thumb parts | drawn inside | shadcn only (custom parts) |
| `aria-label` per thumb | `label` (range thumbs add "minimum", "maximum") | different name |
| (none) | `valueText` function for `aria-valuetext` | ruby-ui only |
| (none) | number readout inside the bar, rolling digits, grip tips on the range | ruby-ui only |
| `data-disabled`, `data-orientation` | `data-disabled`, `data-orientation`, `data-dragging`, `data-thumb` | same, ruby-ui adds |
| (none) | ControlValueAccessor, `(touch)` | ruby-ui only |

#### Input and input group

shadcn `Input` (styled native `<input>`) and `InputGroup` (`InputGroupAddon`, `InputGroupButton`,
`InputGroupText`, `InputGroupInput`, `InputGroupTextarea`). ruby-ui `ruby-field` holding
`input[rubyInput]` (`fields/field.ts`), on ng-primitives `NgpInput`.

| shadcn | ruby-ui | Mark |
| --- | --- | --- |
| every native input attribute | every native attribute (the directive sits on a real `<input>`) | same |
| `id`, `disabled` | `id`, `disabled` (NgpInput) | same |
| `aria-invalid` turns the border red | `aria-invalid="true"` on the control turns the field red (`_field-surface.scss`) | same |
| `InputGroup` wrapper | `ruby-field` | different name |
| `InputGroupAddon align="inline-start"` | a `ruby-icon` before the control | different name |
| `InputGroupAddon align="inline-end"`, `InputGroupButton`, `InputGroupText` | any button, `ruby-kbd` or text after the control | different name |
| `InputGroupAddon align="block-start"`, `"block-end"` (header or footer row inside the field) | (none) | shadcn only |
| file input styling (`file:` classes) | `ruby-file-upload` (separate component, out of scope) | different name |
| (none) | `variant="floating"` with the label inside the field | ruby-ui only |
| (none) | click anywhere on the surface focuses the control; `data-filled` | ruby-ui only |
| (none) | long values fade at the cut edge (`RubyScrollFade`) | ruby-ui only |
| `className` | `--ruby-field-height`, `-radius` and the other field knobs | different name |

#### Textarea

shadcn `Textarea` (native, CSS `field-sizing: content`). ruby-ui `textarea[rubyTextarea]` inside `ruby-field`.

| shadcn | ruby-ui | Mark |
| --- | --- | --- |
| native attributes, `rows` | native attributes, `rows` as minimum height | same |
| grows with content (`field-sizing-content`, Chromium only) | grows with content in every browser, height change animated at the global speed | same, ruby-ui works cross-browser |
| `aria-invalid` styling | same rule as input | same |
| `id`, `disabled` | `id`, `disabled` (NgpTextarea) | same |
| `InputGroupTextarea` with block addons (toolbar under the text) | (none; `ruby-prompt-composer` covers the chat case) | shadcn only |

#### Input OTP

shadcn `InputOTP`, `InputOTPGroup`, `InputOTPSlot`, `InputOTPSeparator` (input-otp 1.5). ruby-ui
`ruby-otp` (`fields/otp.ts`) on ng-primitives input-otp; cells and separators are drawn inside.

| shadcn / input-otp | ruby-ui | Mark |
| --- | --- | --- |
| `maxLength` | `length` (default 6) | different name |
| `value`, `onChange` | `[(value)]` and ControlValueAccessor | different name |
| `onComplete` | `(complete)` | different name |
| `pattern` (whole-value regex, `REGEXP_ONLY_DIGITS` and friends) | `pattern` (one-character regex, default `[0-9]`) | different name |
| `placeholder` | `placeholder` | same |
| `disabled` | `disabled` | same |
| `InputOTPGroup` + `InputOTPSeparator` placement (any layout) | `group` (cells per group; default splits in half) | different name (ruby is simpler, less free) |
| `InputOTPSlot index` (custom slot rendering) | (none) | shadcn only |
| `render` prop | (none) | shadcn only |
| `pasteTransformer` (strip dashes from pasted codes) | (none) | shadcn only |
| `inputMode` | set from ng-primitives | shadcn only (not settable) |
| `textAlign`, `pushPasswordManagerStrategy` | (none; ng-primitives handles autofill) | shadcn only |
| `name`, `required`, `autoFocus` forwarded to the real input | (none) | shadcn only |
| `aria-invalid` | `invalid` input (`data-invalid`) | different name |
| (none) | `busy`: cells close into one bar with a sweep and take no input | ruby-ui only |
| (none) | `aria-label` defaults to a localised "One-time code" (`RubyLabels`) | ruby-ui only |

#### Label, field and form

shadcn `Label` (Radix Label), `Field` family (`FieldSet`, `FieldLegend`, `FieldGroup`, `Field`,
`FieldContent`, `FieldLabel`, `FieldTitle`, `FieldDescription`, `FieldSeparator`, `FieldError`) and
`Form` (react-hook-form: `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`,
`FormDescription`, `FormMessage`, `useFormField`). ruby-ui `ruby-form-field`, `[rubyLabel]`,
`[rubyDescription]`, `[rubyError]` (`fields/form-field.ts`, ng-primitives form-field) and
`ruby-fieldset` (`fields/fieldset.ts`). Angular forms take the place of react-hook-form.

| shadcn | ruby-ui | Mark |
| --- | --- | --- |
| `Label htmlFor` | `[rubyLabel]` gets `for` automatically inside `ruby-form-field` | different name, ruby-ui wires ids |
| `Field` / `FormItem` | `ruby-form-field` | different name |
| `FieldLabel` / `FormLabel` | `[rubyLabel]` | different name |
| `FieldDescription` / `FormDescription` | `[rubyDescription]` | different name |
| `FieldError errors={[...]}` (list, de-duplicated) / `FormMessage` | `[rubyError]="validatorKey"`, one element per validator, bare `rubyError` for any | different name (ruby keyed by validator, no list) |
| `FormControl` sets `id`, `aria-describedby`, `aria-invalid` | NgpFormField sets `for`, `aria-labelledby`, `aria-describedby` | same |
| `Field orientation`: vertical, horizontal, responsive | (none; vertical only) | shadcn only |
| `Field data-invalid` (styles the whole row) | label turns red through `:has([aria-invalid])` | different name |
| `Field data-disabled` | (none on the field) | shadcn only |
| `FieldSet` + `FieldLegend variant="legend" \| "label"` | `ruby-fieldset legend="..."` (string only) | different name (ruby legend is text only) |
| (none) | `ruby-fieldset hint`, wired to `aria-describedby` | ruby-ui only |
| `FieldGroup`, `FieldContent`, `FieldTitle`, `FieldSeparator` | (none; layout left to the app) | shadcn only |
| `FieldError` shows whenever errors are passed | errors show only once touched or dirty, and replace the help text | ruby-ui only |
| (none) | message area animates its height and is `aria-live="polite"` | ruby-ui only |
| react-hook-form `FormField` render prop, `useFormField()` | Angular reactive, template and signal forms (`[formField]`) | different name |

#### Select

shadcn `Select` (Radix Select: Root, Trigger, Value, Icon, Portal, Content, Viewport, Item,
ItemText, ItemIndicator, ScrollUp/DownButton, Group, Label, Separator, Arrow). ruby-ui
`ruby-select` (`pickers/select.ts`): one component fed an `options` array of `RubyPickOption`
(`value`, `label`, `icon`, `hint`, `keywords`, `disabled`).

| shadcn / Radix | ruby-ui | Mark |
| --- | --- | --- |
| `value`, `defaultValue`, `onValueChange` | `[(value)]: T \| undefined`, generic, ControlValueAccessor | different name (Radix values are strings only) |
| (none) | `compareWith` for object values | ruby-ui only |
| `open`, `defaultOpen`, `onOpenChange` | `(openChange)` only | shadcn only (no controlled open) |
| `disabled`, `required`, `name` | `disabled` | shadcn only (`required`, `name` missing) |
| `dir` | (none) | shadcn only |
| `SelectValue placeholder` | `placeholder` (localised default) | different name |
| `SelectTrigger size`: sm, default | `look`: field, quiet; `--ruby-select-height` | different name |
| `SelectItem` children (any markup) | `RubyPickOption` with `icon`, `hint` | shadcn only (no custom row template) |
| `SelectGroup` + `SelectLabel` | (none) | shadcn only |
| `SelectSeparator` | (none) | shadcn only |
| `Content position`: item-aligned, popper | `placement`: top or bottom with start, end or centre (always popper style) | different name |
| `side`, `sideOffset`, `align`, `alignOffset` | `placement` (six values) | different name (no offsets) |
| `avoidCollisions`, `collisionBoundary`, `collisionPadding`, `sticky`, `hideWhenDetached` | fixed in `RubyPickFloat` | shadcn only |
| Portal `container` | (none) | shadcn only |
| ScrollUp/DownButton | scroll fade on the list | different name |
| `--radix-select-trigger-width`, `-content-available-height`, `-transform-origin` | panel is sized and grown from the trigger by the library | different name (not exposed) |
| `data-state`, `data-placeholder`, `data-highlighted`, `data-disabled` | `data-open`, `data-selected`, `data-active`, `data-disabled` (NgpSelect) | different name |
| (none) | `search`: filter field on top of the list, `searchPlaceholder` | ruby-ui only |
| (none) | `loading`: skeleton rows that keep the panel's width | ruby-ui only |
| (none) | `label`: a quiet inline name before the value | ruby-ui only |
| (none) | typeahead on the closed trigger, matched letters in bold | ruby-ui only (Radix has typeahead too) |

#### Native select

shadcn `NativeSelect`, `NativeSelectOption`, `NativeSelectOptGroup` (styled `<select>`). ruby-ui
has no counterpart; the select guide sends every case to `ruby-select`.

| shadcn | ruby-ui | Mark |
| --- | --- | --- |
| styled native `<select>` with chevron, `size` sm/default, `aria-invalid` | (none) | shadcn only |
| `NativeSelectOption`, `NativeSelectOptGroup` | (none) | shadcn only |

#### Combobox

shadcn `Combobox` (Base UI 1.9 Combobox: Root, Input, Trigger, Clear, Value, Chips, Chip,
ChipRemove, Portal, Positioner, Popup, List, Item, ItemIndicator, Group, GroupLabel, Empty,
Separator, Status, Row, Collection) and the older Popover + Command recipe. ruby-ui
`ruby-combobox` (single), `ruby-multi-select` (chips), `ruby-autocomplete` (free text with
suggestions) (`pickers/combobox.ts`, `multi-select.ts`, `autocomplete.ts`, `combo-parts.ts`).

| shadcn / Base UI | ruby-ui | Mark |
| --- | --- | --- |
| `items` | `options: RubyPickOption[]` | different name |
| `value`, `defaultValue`, `onValueChange` | `[(value)]` | different name |
| `multiple` | `ruby-multi-select` (`look`: chips or count) | different name |
| `inputValue`, `onInputValueChange` | (none on combobox: the query is private) | shadcn only |
| (same) | `ruby-autocomplete [(value)]` is the typed text | different name (only for free text) |
| `filter`, `filteredItems`, `limit` | built-in ranking (`rankOptions`); autocomplete has `filter` on or off | shadcn only (no custom filter on combobox) |
| `open`, `onOpenChange`, `openOnInputClick` | `openOnFocus` (autocomplete only) | shadcn only |
| `itemToStringLabel`, `itemToStringValue`, `isItemEqualToValue` | `label` field of the option; no `compareWith` on combobox | shadcn only |
| `ComboboxItem` children (any markup) | `RubyPickOption` (`icon`, `hint`, `keywords`) | shadcn only (no custom rows) |
| `ComboboxGroup`, `ComboboxGroupLabel`, `ComboboxSeparator` | (none) | shadcn only |
| `ComboboxEmpty` | built-in localised empty line; `emptyText` on autocomplete | different name |
| `ComboboxClear` | `clearable` (autocomplete) | different name |
| `ComboboxChips`, `ComboboxChip`, `ComboboxChipRemove` | built into `ruby-multi-select` | different name |
| `ComboboxStatus` (live region text) | (none) | shadcn only |
| `virtualized` | (none) | shadcn only |
| `autoHighlight`, `highlightItemOnHover`, `loopFocus` | fixed | shadcn only |
| `side`, `align`, offsets, collision props, `container` | `placement` (six values) | different name |
| `name`, `required`, `readOnly` | (none) | shadcn only |
| (none) | `loading`: skeleton rows | ruby-ui only |
| (none) | the panel is a well cut out under the field (`cupShape`) | ruby-ui only |
| (none) | `(picked)`, `(submitted)` on autocomplete | ruby-ui only |

#### Command

shadcn `Command`, `CommandDialog`, `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`,
`CommandItem`, `CommandSeparator`, `CommandShortcut` (cmdk 1.1). ruby-ui `ruby-command-menu`,
`[rubyCommandTrigger]`, `[rubyCommandOption]` (`patterns/command-menu/`), driven by a
`RubyCommand[]` tree.

| shadcn / cmdk | ruby-ui | Mark |
| --- | --- | --- |
| `CommandDialog open onOpenChange` | `[rubyCommandTrigger]="menu"`, `shortcut` (global hotkey), public `show()` and `close()` via `#menu="rubyCommandMenu"` | different name |
| `title`, `description` (screen reader) | `placeholder` | shadcn only |
| `Command` inline (not in a dialog) | (none; always a dialog, a sheet on narrow screens) | shadcn only |
| `value`, `onValueChange` (highlighted item) | (none) | shadcn only |
| `filter`, `shouldFilter={false}` for async search | built-in `rankCommands` | shadcn only |
| `loop`, `vimBindings`, `disablePointerSelection` | fixed | shadcn only |
| `CommandInput value onValueChange` | (none) | shadcn only |
| `CommandList` (`--cmdk-list-height`) | animated list height | different name |
| `CommandEmpty` | built-in empty state | different name |
| `Command.Loading` | (none) | shadcn only |
| `CommandGroup heading` | `RubyCommand.group` | different name |
| `CommandSeparator` | between groups automatically | different name |
| `CommandItem value keywords disabled onSelect forceMount` | `RubyCommand` `id`, `keywords`, `run` | different name (no `disabled`) |
| `CommandItem` children (any markup) | `icon`, `label`, `hint` | shadcn only |
| `CommandShortcut` (text only) | `shortcut` rendered as Kbd chips; bind with `RubyHotkeys` | different name |
| `data-selected`, `data-disabled`, `cmdk-*` attributes | (internal) | shadcn only |
| (none) | nested pages (`children`), search reaches into them and shows the path | ruby-ui only |
| (none) | per-item action panel (`actions`, mod+k), Raycast style | ruby-ui only |
| (none) | recents stored in localStorage (`recents`, `storageKey`) | ruby-ui only |
| (none) | `(ran)` output | ruby-ui only |
| (none) | drag-to-dismiss sheet on phones (`RubySheetDrag`) | ruby-ui only |

#### Calendar

shadcn `Calendar` (react-day-picker 10: `mode` single, multiple, range; `selected`, `onSelect`,
`month`, `onMonthChange`, `numberOfMonths`, `captionLayout` label/dropdown, `startMonth`,
`endMonth`, `disabled` matchers, `hidden`, `modifiers`, `showOutsideDays`, `showWeekNumber`,
`fixedWeeks`, `weekStartsOn`, `locale`, `timeZone`, `components`, `classNames`, `buttonVariant`).
ruby-ui `ruby-calendar`, `ruby-range-calendar` (`pickers/calendar.ts`) on ng-primitives date picker.

| shadcn / react-day-picker | ruby-ui | Mark |
| --- | --- | --- |
| `mode="single"` `selected` `onSelect` | `ruby-calendar [(date)]` | different name |
| `mode="range"` | `ruby-range-calendar [(startDate)] [(endDate)]` | different name |
| `mode="multiple"` | (none) | shadcn only |
| `month`, `onMonthChange` | `[(focusedDate)]` | different name |
| `startMonth`, `endMonth`, `disabled={{before, after}}` | `min`, `max` | different name |
| `disabled` (matcher: dates, ranges, weekdays, function) | `dateDisabled: (date) => boolean` | different name |
| `hidden`, `modifiers`, `modifiersClassNames` (mark holidays, booked days) | (none) | shadcn only |
| `weekStartsOn` | `firstDayOfWeek` | different name |
| `locale`, `timeZone` | Angular `LOCALE_ID`, ng-primitives date adapter | different name |
| `numberOfMonths`, `pagedNavigation` | (none) | shadcn only |
| `captionLayout="dropdown"` (month and year pickers) | (none) | shadcn only |
| `showWeekNumber`, `fixedWeeks`, `showOutsideDays` | (none) | shadcn only |
| `components` (custom day cell, caption, nav) | (none) | shadcn only |
| `disabled` (whole calendar) | `disabled` | same |
| (none) | `view`: month or week (one-row strip) | ruby-ui only |
| (none) | `bare` (no well), `autofocus` | ruby-ui only |

#### Date picker

shadcn has no date picker component; its docs show a recipe of `Popover` + `Calendar` + a
`Button` or an `Input`. ruby-ui `ruby-date-picker`, `ruby-date-range-picker` (`pickers/date-picker.ts`).

| shadcn recipe | ruby-ui | Mark |
| --- | --- | --- |
| state held by the app | `[(date)]`, `[(start)]`, `[(end)]`, ControlValueAccessor on the single picker | ruby-ui only |
| Popover + Calendar composition | `look`: presets (button + quick picks), field, segments (typed day, month, year) | ruby-ui only |
| any Calendar prop (`disabled`, `startMonth`, `endMonth`, `numberOfMonths`) | (none: `min`, `max`, `dateDisabled` are not forwarded to the inner calendar) | shadcn only |
| any preset list the app writes | fixed presets: today, tomorrow, next week | shadcn only (not configurable) |
| Popover `side`, `align` | `placement` | different name |
| `Input` with natural-language parsing (recipe) | `segments` look | different name |
| (none) | `placeholder`, `aria-label`, `firstDayOfWeek` | ruby-ui only |
| (none) | the range picker has no ControlValueAccessor (two models) | same (both leave it to the app) |

#### Shared overlay props (applies to every floating table below)

Every Radix floating part (Popover, Tooltip, HoverCard, DropdownMenu, ContextMenu, Menubar, Select
content) takes the same positioning set. ruby-ui forwards only a part of what ng-primitives
already offers on its triggers; the rest is fixed in `floatConfig` (`overlays/float.ts`).

| Radix | ng-primitives trigger (available) | ruby-ui (forwarded) | Mark |
| --- | --- | --- | --- |
| `side` + `align` | `placement` | `…Placement` on popover, tooltip, hover card, menu, submenu | different name |
| `sideOffset` | `offset` | `…Offset` on popover and menu only | different name (missing on tooltip, hover card) |
| `alignOffset` | `offset` object | not exposed | shadcn only |
| `avoidCollisions` | `flip`, `shift` | fixed on (`shift` padding 8px) | shadcn only |
| `collisionPadding`, `collisionBoundary` | `shift` options | fixed | shadcn only |
| `sticky`, `hideWhenDetached` | `data-reference-hidden` | fixed | shadcn only |
| Portal `container` | `container` | not exposed (body) | shadcn only |
| `open`, `defaultOpen`, `onOpenChange` | `openChange` output, no open input | `rubyPopoverTriggerOpenChange` only (popover) | shadcn only |
| `modal` | `modal` (popover, menu) | not exposed | shadcn only |
| `onEscapeKeyDown`, `onPointerDownOutside`, `onInteractOutside` | `closeOnEscape`, `closeOnOutsideClick` | not exposed on popover; dialog has `…CloseOnOutsideClick` | shadcn only |
| `onOpenAutoFocus`, `onCloseAutoFocus` | focus trap defaults | fixed | shadcn only |
| `Anchor` part (position against another element) | `anchor` | not exposed | shadcn only |
| `forceMount` (keep in DOM) | `keepMounted` (popover) | not exposed | shadcn only |
| `--radix-*-transform-origin` | (computed) | origin set on the trigger by `floatMotion` | ruby-ui only (no CSS needed) |
| `--radix-*-available-width/height`, `--radix-*-trigger-width/height` | (none) | not exposed | shadcn only |
| `data-side`, `data-align` | `data-placement` | `data-placement` on the float | different name |
| (none) | `cooldown`, `scrollBehavior`, `trackPosition` | not exposed | (ng-primitives only) |

#### Dropdown menu

shadcn `DropdownMenu` and parts (Radix: Root, Trigger, Portal, Content, Group, Label, Item,
CheckboxItem, RadioGroup, RadioItem, ItemIndicator, Separator, Shortcut, Sub, SubTrigger,
SubContent, Arrow; shadcn adds `inset` and `variant="destructive"` on items). ruby-ui
`[rubyMenuTrigger]`, `ruby-menu`, `[rubyMenuItem]`, `[rubyMenuItemCheckbox]`,
`[rubyMenuItemRadioGroup]`, `[rubyMenuItemRadio]`, `[rubySubmenuTrigger]` (`overlays/menu.ts`).

| shadcn / Radix | ruby-ui | Mark |
| --- | --- | --- |
| `DropdownMenu` + `Trigger asChild` | `[rubyMenuTrigger]="menuTemplate"` on any element | different name |
| `open`, `defaultOpen`, `onOpenChange` | (none) | shadcn only |
| `modal` | (none) | shadcn only |
| `dir` | (none) | shadcn only |
| Content `side`, `align`, `sideOffset` | `rubyMenuTriggerPlacement`, `rubyMenuTriggerOffset` | different name |
| Content `loop` | ng-primitives default | shadcn only |
| `Trigger disabled` | `rubyMenuTriggerDisabled` | different name |
| (none) | `rubyMenuTriggerContext` (template context) | ruby-ui only |
| `Item onSelect`, `disabled`, `textValue` | `(click)`, `disabled` | different name (no `textValue` for typeahead) |
| (none) | `closeOnSelect` (false keeps the menu open; false by default on dialog triggers) | ruby-ui only |
| `Item variant="destructive"` | (none) | shadcn only |
| `Item inset` | submenu rows step in automatically | different name |
| `CheckboxItem checked onCheckedChange` | `[(checked)]` on `rubyMenuItemCheckbox` | different name |
| `RadioGroup value onValueChange` + `RadioItem value` | `[(value)]` on `rubyMenuItemRadioGroup`, `value` on `rubyMenuItemRadio` | different name |
| `ItemIndicator` | built-in check, radio picked row in bold | different name |
| `Label` | `rubyMenuLabel` attribute (CSS only, no directive) | different name |
| `Separator` | `<hr />` | different name |
| `Group` | (none; no `role="group"` wrapper) | shadcn only |
| `Shortcut` | `ruby-kbd` inside the row | different name |
| `Sub`, `SubTrigger`, `SubContent` | `[rubySubmenuTrigger]="tpl"`, `rubySubmenuTriggerPlacement` | different name |
| `Arrow` | (none) | shadcn only |
| `data-highlighted`, `data-state`, `data-disabled` | `data-open`, `data-checked`, `data-placement` (ng-primitives), `data-hot` | different name |
| `--radix-dropdown-menu-*` | (none) | shadcn only |
| (none) | nearest row always hot (no dead zones), submenu joins its row with concave corners | ruby-ui only |

#### Context menu

shadcn `ContextMenu` (same parts as dropdown). ruby-ui `[rubyContextMenuTrigger]` and
`ruby-context-menu` with the same item directives.

| shadcn / Radix | ruby-ui | Mark |
| --- | --- | --- |
| `ContextMenuTrigger` (right click, long press) | `[rubyContextMenuTrigger]="tpl"` | different name |
| `Trigger disabled` | `rubyContextMenuTriggerDisabled` | different name |
| `onOpenChange`, `modal`, `dir` | (none) | shadcn only |
| Content collision props, `alignOffset` | fixed (`offset: 2`) | shadcn only |
| items, sub menus, check and radio items | same set as the dropdown | same |
| (none) | `rubyContextMenuTriggerContext` | ruby-ui only |

#### Menubar

shadcn `Menubar` (Radix Menubar: Root `value`, `onValueChange`, `loop`, `dir`; Menu, Trigger,
Content and the full item set). ruby-ui has none. ng-primitives 0.132 has the pieces
(`ngpMenuTriggerGroup`, `ngpMenuTriggerGroupSiblingTracking`), but ruby-ui does not wrap them.

| shadcn / Radix | ruby-ui | Mark |
| --- | --- | --- |
| `Menubar`, `MenubarMenu`, `MenubarTrigger` (arrow keys move across menus, hover switches open menu) | (none; `ruby-toolbar` with menu triggers does not switch on hover) | shadcn only |

#### Navigation menu

shadcn `NavigationMenu` (Radix: Root `value`, `onValueChange`, `delayDuration`,
`skipDelayDuration`, `orientation`, `dir`, `viewport`; List, Item, Trigger, Content, Link
`active`, Indicator, Viewport; `--radix-navigation-menu-viewport-width/height`, `data-motion`).
ruby-ui `ruby-nav-menu`, `ruby-nav-item`, `ng-template[rubyNavContent]`, `[rubyNavLink]`,
`[rubyNavScope]` (`navigation/nav-menu/nav-menu.ts`).

| shadcn / Radix | ruby-ui | Mark |
| --- | --- | --- |
| `value`, `onValueChange` | `[value]`, `(valueChange)` (NgpNavigationMenu) | same |
| `delayDuration`, `skipDelayDuration` | (none; ng-primitives `showDelay`, `hideDelay` not forwarded) | shadcn only |
| `orientation` | (none) | shadcn only |
| `viewport={false}` (panel under each trigger) | `variant`: slide (shared panel), morph (panel grows from its trigger) | different name |
| `Item value` | `ruby-nav-item value` | same |
| `Trigger` + `Content` | `ruby-nav-item label` + `ng-template rubyNavContent` | different name |
| `Link active`, `onSelect` | `[rubyNavLink]` `current`; `ruby-nav-item href`, `current` | different name |
| `Trigger disabled` | `ruby-nav-item disabled` | same |
| `Indicator` | built-in sliding marker | different name |
| `data-motion` (from-start, to-end) for direction-aware content | handled by the library (`slide` look moves and resizes the panel between triggers) | ruby-ui only |
| `--radix-navigation-menu-viewport-width/height` | panel resizes itself | ruby-ui only |

#### Dialog and alert dialog

shadcn `Dialog` (Root `open`, `defaultOpen`, `onOpenChange`, `modal`; Trigger, Portal, Overlay,
Content `showCloseButton`, Header, Footer, Title, Description, Close) and `AlertDialog` (Root,
Trigger, Content `size`, Header, Footer, Media, Title, Description, Action, Cancel). ruby-ui
`[rubyDialogTrigger]`, `ruby-dialog`, `[rubyDialogTitle]`, `[rubyDialogDescription]`,
`[rubyDialogActions]`, `[rubyDialogClose]` (`overlays/dialog.ts`). One component covers both:
`role="alertdialog"` plus `tone="danger"`.

| shadcn / Radix | ruby-ui | Mark |
| --- | --- | --- |
| `open`, `defaultOpen`, `onOpenChange` (controlled) | `#t="rubyDialogTrigger"` then `t.show()`; `(rubyDialogTriggerClosed)` with the result | different name (needs a trigger element; no `[open]` input) |
| `DialogTrigger asChild` | `[rubyDialogTrigger]="tpl"` on any element | different name |
| `modal={false}` | (none; always modal) | shadcn only |
| Portal `container` | (none) | shadcn only |
| `Overlay` (styleable) | backdrop added by `ruby-dialog` | different name |
| `Content onEscapeKeyDown`, `onPointerDownOutside`, `onInteractOutside` | `rubyDialogTriggerCloseOnOutsideClick` | different name (no Escape control) |
| `onOpenAutoFocus`, `onCloseAutoFocus` | focus trap and focus return by ng-primitives | shadcn only (not overridable) |
| `showCloseButton` | (none; add `[rubyDialogClose]` yourself) | shadcn only |
| `DialogHeader`, `DialogFooter` | `[rubyDialogActions]` (footer) | different name (no header wrapper) |
| `Title`, `Description` | `[rubyDialogTitle]`, `[rubyDialogDescription]` | same |
| `Close`, `AlertDialogCancel` | `[rubyDialogClose]` (optional result value) | different name |
| `AlertDialogAction` | `[rubyDialogClose]="result"` on the confirm button | different name |
| `AlertDialogContent size`: default, sm | (none) | shadcn only |
| `AlertDialogMedia` (icon slot) | (none) | shadcn only |
| `role` | `role` (`dialog` or `alertdialog`) | ruby-ui only |
| (none) | `tone`: neutral or danger | ruby-ui only |
| (none) | typed result: `RubyDialogTrigger<R>` emits `R \| undefined` on close | ruby-ui only |
| `data-state` | `data-ruby-open` on the trigger | different name |
| (none) | grows out of the trigger on the spring and shrinks back on close; scroll inside, actions stay in view | ruby-ui only |

#### Sheet and drawer

shadcn `Sheet` (Radix Dialog with `side`: top, right, bottom, left; Header, Footer, Title,
Description, Close, `showCloseButton`) and `Drawer` (vaul 1.1: `direction` top, right, bottom,
left; `snapPoints`, `activeSnapPoint`, `setActiveSnapPoint`, `fadeFromIndex`, `dismissible`,
`modal`, `handleOnly`, `shouldScaleBackground`, `setBackgroundColorOnScale`, `nested`,
`onDrag`, `onRelease`, `onClose`, `onAnimationEnd`, `repositionInputs`, `autoFocus`,
`snapToSequentialPoint`, `noBodyStyles`, `container`). ruby-ui `ruby-drawer` (`overlays/drawer.ts`),
opened with `[rubyDialogTrigger]`.

| shadcn / vaul | ruby-ui | Mark |
| --- | --- | --- |
| `Sheet side` / `Drawer direction`: top, right, bottom, left | `side`: bottom, right | different name (no top, no left) |
| `snapPoints` (fractions or px) | `snapPoints` (visible fractions, smallest first) | same |
| `activeSnapPoint`, `setActiveSnapPoint` | (none) | shadcn only |
| `fadeFromIndex` | (none) | shadcn only |
| `dismissible={false}` | (none; dragging past the lowest point always closes) | shadcn only |
| `handleOnly` | (none; the whole panel drags after 6px) | shadcn only |
| `shouldScaleBackground` | (none) | shadcn only |
| `nested` drawers | (none) | shadcn only |
| `onDrag`, `onRelease`, `onAnimationEnd` | (none) | shadcn only |
| `onClose` / `onOpenChange` | `(rubyDialogTriggerClosed)` | different name |
| `modal` | always modal | shadcn only |
| `DrawerTitle`, `DrawerDescription` | `[rubyDialogTitle]`, `[rubyDialogDescription]`, or `label` input | different name |
| Handle (drawn by shadcn) | handle drawn as a −1 pill with a bump showing the direction it can go | ruby-ui only |
| (none) | `data-side`, `data-dragging`, `data-expanded` | ruby-ui only |

#### Popover

shadcn `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverAnchor`, `PopoverHeader`,
`PopoverTitle`, `PopoverDescription` (Radix Popover). ruby-ui `[rubyPopoverTrigger]`,
`ruby-popover` (`overlays/popover.ts`).

| shadcn / Radix | ruby-ui | Mark |
| --- | --- | --- |
| `open`, `defaultOpen` | (none) | shadcn only |
| `onOpenChange` | `(rubyPopoverTriggerOpenChange)` | different name |
| `modal` | (none) | shadcn only |
| `Trigger asChild` | `[rubyPopoverTrigger]="tpl"` on any element | different name |
| `Anchor` | (none) | shadcn only |
| Content `side`, `align` | `rubyPopoverTriggerPlacement` | different name |
| `sideOffset` | `rubyPopoverTriggerOffset` | different name |
| collision props, `container`, `forceMount` | fixed | shadcn only |
| Escape and outside-click handlers | fixed (both close) | shadcn only |
| `Arrow` | (none on popover) | shadcn only |
| `Close` | (none, and the guide does not say how to close the popover from inside it) | shadcn only |
| `PopoverHeader`, `PopoverTitle`, `PopoverDescription` | (none) | shadcn only |
| (none) | `rubyPopoverTriggerShowDelay`, `rubyPopoverTriggerHideDelay` | ruby-ui only |
| (none) | `rubyPopoverTriggerDisabled`, `rubyPopoverTriggerContext` | ruby-ui only |
| (none) | grows from the trigger on the spring, +1 layer, G2 shape | ruby-ui only |
| `exportAs` methods | `exportAs: 'rubyPopoverTrigger'` exposes an empty class: no `show()`, `hide()` | shadcn only |

#### Hover card

shadcn `HoverCard`, `HoverCardTrigger`, `HoverCardContent` (Radix HoverCard). ruby-ui
`[rubyHoverCardTrigger]`, `ruby-hover-card` (`overlays/hover-card.ts`) on ng-primitives preview card.

| shadcn / Radix | ruby-ui | Mark |
| --- | --- | --- |
| `open`, `defaultOpen`, `onOpenChange` | (none; ng-primitives has `openChange`, not forwarded) | shadcn only |
| `openDelay`, `closeDelay` | (none; ng-primitives `showDelay`, `hideDelay` not forwarded) | shadcn only |
| Content `side`, `align` | `rubyHoverCardTriggerPlacement` | different name |
| `sideOffset` | (none) | shadcn only |
| `Arrow` | `arrow` input on `ruby-hover-card` (default on), drawn by the shape engine as one outline | same, ruby-ui draws it in the shape |
| collision props, `container` | fixed | shadcn only |

#### Tooltip

shadcn `Tooltip`, `TooltipTrigger`, `TooltipContent`, `TooltipProvider` (Radix Tooltip). ruby-ui
`[rubyTooltip]` directive (`overlays/tooltip.ts`); the float is rendered by the library.

| shadcn / Radix | ruby-ui | Mark |
| --- | --- | --- |
| `TooltipContent` children (any markup) | `rubyTooltip` (string), `rubyTooltipKbd`, `rubyTooltipDescription` | different name (strings only) |
| `open`, `defaultOpen`, `onOpenChange` | (none) | shadcn only |
| `delayDuration` (Root and Provider) | `rubyTooltipShowDelay` | different name |
| `skipDelayDuration` (Provider) | ng-primitives `cooldown`, not forwarded | shadcn only |
| `disableHoverableContent` | ng-primitives `hoverableContent`, not forwarded | shadcn only |
| Content `side`, `align` | `rubyTooltipPlacement` | different name |
| `sideOffset` | (none) | shadcn only |
| collision props, `container` | fixed | shadcn only |
| `Arrow` | (none; the tooltip has no arrow) | shadcn only |
| `aria-label` on content | (none) | shadcn only |
| `rubyTooltipDisabled` | (Radix has no disabled; apps unmount) | ruby-ui only |
| (none) | long press on touch shows the tooltip and lingers after release | ruby-ui only |
| (none) | sliding tooltip inside `ruby-toolbar` (one tip travels between buttons) | ruby-ui only |
| (none) | ng-primitives `showOnOverflow` (tooltip only when text is cut), not forwarded | (ng-primitives only) |

#### Sonner and toast

shadcn `Toaster` (sonner 2.0.8) and the `toast()` function; the older Radix `Toast` is deprecated
in shadcn. ruby-ui `RubyToaster` service, `provideRubyToaster()`, `ruby-toast`, `ruby-toast-card`
(`feedback/toast/`).

| sonner | ruby-ui | Mark |
| --- | --- | --- |
| `toast(message)` | `toaster.show('text')` | different name |
| `toast.success`, `.error`, `.info`, `.warning` | `show({ title, status })` | different name |
| `toast.loading` | `show({ status: 'loading' })` (stays until updated) | different name |
| `toast.promise(p, { loading, success, error })` | `toaster.promise(p, { loading, success, error })` (returns the promise) | same |
| `toast(…, { id })` then same `id` updates | `ref.update(data)` (glyph morphs, timer restarts) | different name |
| `toast.dismiss(id)` | `ref.dismiss()` | different name |
| `toast.dismiss()` (all) | (none) | shadcn only |
| `description` | (none: a toast has one line, `title`) | shadcn only |
| `action: { label, onClick }` | `action: { label, run }` (keeps the toast at least 10s) | different name, ruby-ui safer |
| `cancel` | (none) | shadcn only |
| `closeButton` | `ruby-toast` always shows a close button | different name (not optional) |
| `duration` | `duration` (default 4000) | same |
| `position` (per toast and Toaster) | `placement` per toast and in `provideRubyToaster` | different name |
| `icon`, `icons` | status glyph only | shadcn only |
| `toast.custom(jsx)`, `jsx` | (none) | shadcn only |
| `richColors`, `invert`, `theme` | follows ruby theme | different name |
| `dismissible={false}` | (none) | shadcn only |
| `onDismiss`, `onAutoClose` | (none) | shadcn only |
| Toaster `expand`, `visibleToasts`, `gap`, `offset`, `mobileOffset` | fixed in `provideRubyToaster` (3 deep, gap 12, 24px offset) | shadcn only |
| Toaster `hotkey` (alt+T focuses the region), `containerAriaLabel` | (none) | shadcn only |
| `toasterId` (several toasters) | (none) | shadcn only |
| `swipeDirections` | derived from placement | different name |
| (none) | `ruby-toast-card` usable inline (`status`, `heading`, `actionLabel`, `closable`, `(action)`, `(dismiss)`) | ruby-ui only |
| (none) | motion blur on enter and swipe, Instant speed respected | ruby-ui only |

### Display, data and layout (c02-display-data-system)

#### Accordion
| shadcn (Base UI Accordion) | ruby-ui | Mark |
|---|---|---|
| `Accordion` root | `ruby-accordion` | different name |
| `value` / `defaultValue` / `onValueChange` | `[(value)]` / `(valueChange)` (from NgpAccordion) | same (no `defaultValue`) |
| `multiple` | `type: 'single' \| 'multiple'` | different name |
| `disabled` | `disabled` | same |
| `orientation` (deprecated in Base UI) | not forwarded | shadcn only |
| `keepMounted`, `hiddenUntilFound` | none | shadcn only |
| `AccordionItem` `value`, `disabled`, `onOpenChange` | `ruby-accordion-item` `value`, `disabled` | same (no per-item event) |
| `AccordionTrigger` children (any content) | `title: string` (required) + `icon` | different name, narrower |
| `Accordion.Header` level | `level = 3` | different name |
| `AccordionContent` | projected body | same |
| `--accordion-panel-height/width` | handled by the spring | shadcn only |
| `data-open`, `data-disabled`, `data-index`, `data-starting-style`, `data-ending-style` | `data-look`, `data-body-align` on host; ng-primitives `data-open` on parts | different name |
| - | `look: 'stack' \| 'tray'`, `bodyAlign`, `collapsible` | ruby-ui only |
| - | `--ruby-accordion-row-height`, `-gap`, `-radius`, `-font-size` | ruby-ui only |

#### Collapsible
| shadcn (Base UI Collapsible) | ruby-ui | Mark |
|---|---|---|
| `Collapsible` `open`/`defaultOpen`/`onOpenChange`/`disabled` | `[rubyCollapsible]` same four | same |
| `CollapsibleTrigger` (`nativeButton`) | `[rubyCollapsibleTrigger]` | different name |
| `CollapsibleContent` `keepMounted`, `hiddenUntilFound` | `ruby-collapsible-content`, plus `ng-template[rubyCollapsibleLazy]` for lazy content | different name / ruby-ui only |
| `--collapsible-panel-height/width` | `RubyAnimateHeight` host directive | different name |
| `data-open`, `data-closed`, `data-starting-style`, `data-ending-style`, `data-panel-open` | ng-primitives `data-open`/`data-closed` | same |
| - | `--ruby-collapsible-padding`, `-gap`, `-radius`, `-font-size` | ruby-ui only |

#### Tabs
| shadcn (Base UI Tabs) | ruby-ui | Mark |
|---|---|---|
| `Tabs` `value`/`defaultValue`/`onValueChange` | `ruby-tabs` `[(value)]` | same (no default) |
| `orientation` | not forwarded (exists on NgpTabset) | shadcn only |
| `TabsList` `variant: default \| line` | `variant: 'well' \| 'pill' \| 'ghost'` on root | different name |
| `List` `activateOnFocus`, `loopFocus` | `activateOnFocus`; wrap not forwarded | same / shadcn only |
| `TabsTrigger` `value`, `disabled` | `[rubyTab]` `value`, `disabled` | same |
| `TabsContent` `keepMounted` | `[rubyTabPanel]` `value` | same (no keepMounted) |
| `Tabs.Indicator` + `--active-tab-*` vars | built-in sliding thumb | different name |
| `data-active`, `data-orientation`, `data-activation-direction` | `data-variant`, `data-fill`, `data-active` | same (partly) |
| - | `fill`, panels that melt into the list (inverted corners) | ruby-ui only |
| - | `--ruby-tabs-height`, `-padding`, `-radius`, `-font-size` | ruby-ui only |

#### Card
| shadcn Card | ruby-ui | Mark |
|---|---|---|
| `Card` `size: default \| sm` | `ruby-card` / `[rubyCard]`; size via `--ruby-card-padding`/`-gap` | different name |
| `CardHeader`, `CardTitle`, `CardDescription` | `[rubyCardHeader]` content slot (no title or description parts) | different name, coarser |
| `CardAction` | `[rubyCardAction]` (card notches around it) | same |
| `CardContent` | default content | same |
| `CardFooter` | `[rubyCardFooter]` slot | same |
| - | `layer: -1 \| 0`, `interactive`, `notch`, `notchTarget` | ruby-ui only |

#### Badge
| shadcn Badge | ruby-ui | Mark |
|---|---|---|
| `variant: default \| secondary \| destructive \| outline \| ghost \| link` | `tone: neutral \| accent \| success \| warning \| info \| danger` | different name |
| `render` (as link) | none | shadcn only |
| children | content, or `count` + `max` | same / ruby-ui only |
| - | `ruby-chip` for removable labels (`removable`, `(removed)`) | ruby-ui only |
| - | `--ruby-badge-height`, `-padding`, `-radius`, `-font-size` | ruby-ui only |

#### Avatar
| shadcn (Base UI Avatar) | ruby-ui | Mark |
|---|---|---|
| `Avatar` `size: default \| sm \| lg` | `size: number` (px) | different name |
| `AvatarImage` `src` | `src` | same |
| `Image` `onLoadingStatusChange`, `data-loading`, `data-error` | none | shadcn only |
| `AvatarFallback` (children), `delay` | initials from `name`, `label`; delay not forwarded | different name / shadcn only |
| `AvatarBadge` | `status: online \| away \| busy \| offline` | different name |
| `AvatarGroup`, `AvatarGroupCount` | `ruby-avatar-group` `people`, `total`, `size` | different name |
| - | `shape: circle \| square`, `--ruby-avatar-radius` | ruby-ui only |

#### Alert (inline alert, banner)
| shadcn Alert | ruby-ui | Mark |
|---|---|---|
| `variant: default \| destructive` | `status: neutral \| success \| warning \| info \| danger` | different name |
| icon as child | `icon` input (status default) | different name |
| `AlertTitle` | `heading` input | different name |
| `AlertDescription` | content | same |
| `AlertAction` | `[rubyAlertAction]` / `[rubyBannerAction]` | same |
| - | `variant: block \| compact`; `ruby-banner` `dismissible`, `[(open)]` | ruby-ui only |

#### Progress
| shadcn (Base UI Progress) | ruby-ui | Mark |
|---|---|---|
| `value` (null = indeterminate), `min`, `max` | same | same |
| `format`, `locale`, `getAriaValueText`, `aria-valuetext` | none (`valueLabel` not forwarded) | shadcn only |
| `ProgressLabel`, `ProgressValue` parts | `showValue` (sliding number) | different name |
| `ProgressTrack`, `ProgressIndicator` | internal | shadcn only |
| `data-complete`, `data-indeterminate`, `data-progressing` | same (from ng-primitives) + `data-variant`, `data-empty` | same |
| - | `variant: bar \| ring`, `size`, `--ruby-progress-height`, `-radius`; `ruby-meter` | ruby-ui only |

#### Skeleton
| shadcn Skeleton | ruby-ui | Mark |
|---|---|---|
| `Skeleton` (a div sized by classes) | `ruby-skeleton` `shape: text \| pill \| card \| circle` | different name |
| - | `[rubySkeleton]` auto skeleton: `delay`, `minDuration`, `from`; `skeletonSamples()` | ruby-ui only |

#### Spinner
| shadcn Spinner | ruby-ui | Mark |
|---|---|---|
| `Spinner` (svg, size by class) | `ruby-spinner` `size`, `label` | same |
| `role="status"`, `aria-label` | `label` (translatable) | same |

#### Separator
| shadcn (Base UI Separator) | ruby-ui | Mark |
|---|---|---|
| `orientation` | `orientation` | same |
| `data-orientation` | same | same |
| - | `--ruby-separator-color` | ruby-ui only |

#### Scroll area
| shadcn (Base UI ScrollArea) | ruby-ui | Mark |
|---|---|---|
| `ScrollArea` + `ScrollBar orientation` (both may be present) | `orientation: vertical \| horizontal` (one) | different name (narrower) |
| `overflowEdgeThreshold` | none | shadcn only |
| `data-has-overflow-x/y`, `data-overflow-*-start/end`, `data-scrolling`, `data-hovering` | `data-overflow`, `data-scrolling`, `data-dragging` | same (partly) |
| `--scroll-area-overflow-*`, `--scroll-area-thumb-*` | none public | shadcn only |
| - | `edge: none \| fade \| blur`, `focusable`, `[rubyScrollFade]` | ruby-ui only |

#### Aspect ratio
| shadcn AspectRatio | ruby-ui | Mark |
|---|---|---|
| `ratio: number` | `ruby-aspect-frame` `ratio: string \| number` | same |
| - | `[rubyFrameAction]` corner action, `shape`, `--ruby-aspect-frame-radius`; `ruby-image` | ruby-ui only |

#### Resizable
| shadcn (react-resizable-panels v4) | ruby-ui `ruby-split-pane` | Mark |
|---|---|---|
| `ResizablePanelGroup` `orientation` | `orientation` | same |
| any number of `ResizablePanel` | exactly two: `[rubyStart]`, `[rubyEnd]` | different name (narrower) |
| `defaultSize`, `minSize`, `maxSize` per panel | `[(size)]` (percent of start), `min` (px, both) | different name |
| `collapsible`, `collapsedSize` | none | shadcn only |
| `defaultLayout` / `onLayoutChange` (persist) | `(sizeChange)` | different name (app persists) |
| `ResizableHandle` `withHandle`, `disabled` | built-in handle, `ticks: start \| end \| none` | different name |
| - | `snaps`, `aria-label`, `--ruby-split-pane-color`, `-gap` | ruby-ui only |

#### Sidebar
| shadcn Sidebar | ruby-ui | Mark |
|---|---|---|
| `SidebarProvider` `open`/`defaultOpen`/`onOpenChange`, `useSidebar()` | `ruby-sidebar` `[(collapsed)]`, `[(open)]` (mobile drawer) | different name |
| `side: left \| right` | none | shadcn only |
| `variant: sidebar \| floating \| inset` | `scroll: panel \| page` | different name (different model) |
| `collapsible: offcanvas \| icon \| none` | `collapsible` (rail only), `mobile: drawer \| rail` | different name (narrower) |
| cookie persistence, mod+B shortcut | none | shadcn only |
| `SidebarTrigger`, `SidebarRail` | `[rubySidebarTrigger]` | same / shadcn only |
| `SidebarHeader`, `SidebarFooter`, `SidebarContent`, `SidebarInset` | `[rubySidebarHeader]`, `[rubySidebarTop]`, `[rubySidebarFooter]`, `[rubySidebarBar]`, `[rubySidebarMain]` | different name |
| `SidebarGroup`, `GroupLabel`, `GroupAction`, `GroupContent` | `ruby-sidebar-section` `label`, `[(open)]` | different name (no group action) |
| `SidebarMenu`, `MenuItem`, `MenuButton` `isActive`, `tooltip`, `variant`, `size` | `[rubySidebarItem]` `label`, `active`, `icon`, `badge`, `keywords`; tooltip automatic when collapsed | different name |
| `SidebarMenuAction` `showOnHover`, `SidebarMenuSub*` | none | shadcn only |
| `SidebarMenuBadge` | `badge` | different name |
| `SidebarMenuSkeleton` | auto skeleton (generic) | different name |
| `SidebarInput` | `query` (filters items) | different name, richer |
| `--sidebar-width`, `--sidebar-width-icon`; `sidebar-*` colour tokens | `--ruby-sidebar-width`, `-row-height`, `-row-radius`, `-font-size` | different name |

#### Breadcrumb
| shadcn Breadcrumb | ruby-ui | Mark |
|---|---|---|
| `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem` (composed) | `ruby-breadcrumbs` `items: RubyCrumb[]` (data driven) | different name (different model) |
| `BreadcrumbLink` `render` (router link) | `RubyCrumb.href` (native `<a>`) + `(navigate)` | different name (narrower) |
| `BreadcrumbPage` | last crumb | same |
| `BreadcrumbSeparator` (custom children) | built in | shadcn only |
| `BreadcrumbEllipsis` (+ app dropdown) | `max` with an overflow menu | different name, richer |
| - | `RubyCrumb.siblings` hover menu, `icon`, `label` | ruby-ui only |

#### Pagination
| shadcn Pagination | ruby-ui | Mark |
|---|---|---|
| composed `PaginationContent/Item/Link/Previous/Next/Ellipsis` | `ruby-pagination` (closed) | different name (different model) |
| `PaginationLink` `href`, `isActive`, `size` | buttons; `[(page)]`, `pageCount` | different name (narrower) |
| `PaginationPrevious/Next` `text` | labels via `provideRubyLabels` | different name |
| - | `size` (slot count), `disabled`, sliding thumb | ruby-ui only |

#### Table and data table
| shadcn Table + TanStack data table | ruby-ui `ruby-table` | Mark |
|---|---|---|
| `Table`, `TableHeader/Body/Footer/Row/Head/Cell/Caption` (markup) | `data`, `columns: RubyColumn[]` | different name (different model) |
| `ColumnDef` `accessorKey`/`accessorFn` | `key`, `value(row)` | different name |
| `header` render | `label` string | different name (narrower) |
| `cell` render | `ng-template[rubyCell]` | different name |
| sorting state, `manualSorting` | `[(sort)]`, `sortable`; always client side | different name (narrower) |
| row selection, `getRowId` | `selectable`, `[(selection)]` (by reference) | different name (narrower) |
| pagination, filtering, column visibility | none | shadcn only |
| `TableFooter`, `TableCaption` | none | shadcn only |
| - | `look`, `density`, `narrow`, `loading`, empty-state slot, `trackBy`, sticky header | ruby-ui only |

#### Carousel
| shadcn Carousel (Embla) | ruby-ui | Mark |
|---|---|---|
| `orientation` | none | shadcn only |
| `opts` (loop, align, dragFree…) | `look: peek \| deck` (deck loops) | different name (narrower) |
| `plugins` (autoplay, wheel) | none | shadcn only |
| `setApi` (`scrollNext`, `canScrollNext`, events) | `[(index)]` | different name (narrower) |
| `CarouselContent`, `CarouselItem` | content, `[rubySlide]` | different name |
| `CarouselPrevious/Next` (placeable) | built-in bar with dots | different name |
| - | `label` (required), keyboard, roledescription, `--ruby-carousel-*` | ruby-ui only |

#### Chart
| shadcn Chart (Recharts v3) | ruby-ui | Mark |
|---|---|---|
| `ChartContainer` `config: ChartConfig` (label, icon, color/theme per key) | `series[].name`, `series[].slot` | different name |
| any Recharts chart inside | `ruby-line-chart`, `-area-`, `-bar-`, `-donut-` | different name (narrower) |
| `ChartTooltip` + `ChartTooltipContent` `indicator`, `hideLabel`, `hideIndicator`, `formatter`, `labelFormatter`, `nameKey`, `labelKey` | built-in tip, `format: Intl.NumberFormatOptions` | different name (narrower) |
| `ChartLegend` + `ChartLegendContent` `verticalAlign`, `nameKey` | automatic legend | different name (narrower) |
| `--chart-1..5`, `--color-<key>` | `--chart-1..8`, `chartColor(slot)` | different name |
| axes, grid (Recharts props) | built in | shadcn only (control) |
| - | `state: ready \| loading \| empty \| error`, `mini`, `[(active)]`, bar `orientation`/`layout`/`focus`, donut `label`, `--ruby-*-chart-height`/`-gap` | ruby-ui only |

#### Kbd
| shadcn Kbd | ruby-ui | Mark |
|---|---|---|
| `Kbd` children | `ruby-kbd` `keys: string` | different name |
| `KbdGroup` | `keys="mod+shift+k"` renders the group | different name |
| - | `platform: auto \| apple \| other` (mod becomes ⌘ or Ctrl), `[rubyHotkey]` | ruby-ui only |

#### Empty
| shadcn Empty | ruby-ui | Mark |
|---|---|---|
| `Empty`, `EmptyHeader` | `ruby-empty-state` | different name |
| `EmptyMedia variant: default \| icon` | `icon` | different name (narrower) |
| `EmptyTitle` + `EmptyDescription` | `text` (one string) | different name (narrower) |
| `EmptyContent` (actions) | content (action slot) | same |
| - | `variant: badge \| well \| row` | ruby-ui only |

#### Item
| shadcn Item | ruby-ui `ruby-list` / `ruby-list-item` | Mark |
|---|---|---|
| `ItemGroup`, `ItemSeparator` | `ruby-list` `look: plain \| tray` | different name |
| `Item` `variant: default \| outline \| muted`, `size: default \| sm \| xs`, `render` (link) | `[rubyListItem]` on any element, `selected` | different name |
| `ItemMedia variant: default \| icon \| image` | `[rubyLead]` | different name |
| `ItemContent`, `ItemTitle`, `ItemDescription` | default content (title), `[rubyMeta]` | different name |
| `ItemActions` | `[rubyTrail]` | different name |
| `ItemHeader`, `ItemFooter` | none | shadcn only |

#### Button group
| shadcn ButtonGroup | ruby-ui | Mark |
|---|---|---|
| `orientation` | none | shadcn only |
| `ButtonGroupSeparator`, `ButtonGroupText` | none | shadcn only |
| - | `variant: primary \| secondary`, fused shape, `--ruby-button-group-radius`; `ruby-split-button` | ruby-ui only |

#### Typography
| shadcn | ruby-ui | Mark |
|---|---|---|
| typography page (h1 to h4, p, blockquote, list, code, lead, large, small, muted) | `_text.scss` mixins (`truncate` with fade), `--font` | shadcn only (as classes) |
| `typeset` container (`--typeset-size`, `-leading`, `-flow`) | AI markdown parser for streamed text only | shadcn only |

## Where the developer is limited

What a shadcn user can do and a ruby-ui user cannot without a fork. Ranked by severity and by how many agents hit it on their own. Where a persona rated the same problem lower than the review, the higher severity is kept. A row where a code review and a persona's app found the same thing says "review and usage".

| Rank | Component | Limit | Severity | Found by |
| --- | --- | --- | --- | --- |
| 1 | Table | The table always sorts the data it gets on the client, so server sorting and correct sort-then-page need a workaround. There is no paging, filtering or column visibility, no header-cell template and no row event | Serious | review and usage: c02-display-data-system-02, p02-enterprise-08, p11-crud-backend-07; header template and row click also asked in p02 and p08 "Where I was limited" |
| 2 | Table | Selection is a `Set` of row objects. A refetch returns new objects, so every checkbox clears while `selection()` still holds the old rows. Read from source, not reproduced | Serious | c02-display-data-system-03; p02 asked for `selectionKey` |
| 3 | Dialog, drawer | They open only from a trigger element. There is no `[open]` input and no service, so a dialog cannot open after a route change, a store event or an async check. Escape cannot be blocked while a form is dirty, there is no opened event and no width input. Opening a drawer through `NgpDialogManager` is undocumented | Moderate | review and usage: c01 summary gap 4 and dialog table, p02-enterprise-10, p07-mobile-10 |
| 4 | Popover, menu, context menu, hover card, select, tooltip | No controlled or programmatic open. Only the popover forwards `openChange`, and the exported trigger classes have no members. Anchor, portal container, collision padding, offsets on tooltip and hover card, and hover card and nav menu delays are all fixed, though ng-primitives has every one of them | Serious | c01-controls-overlays-03 |
| 5 | Date picker, date range picker | No `min`, `max` or `dateDisabled`, though the inner calendar has them. Presets are fixed (the range picker offers "Next 2 weeks" for a creation date). The range picker is not a form control | Serious | review and usage: c01-controls-overlays-01, p02-enterprise-15, p02-enterprise-04 |
| 6 | Combobox, multi-select | The typed query is private and filtering is always on, so a server search is impossible. Multi-select has no `compareWith` | Serious | c01-controls-overlays-02; `compareWith` asked in p02 "Where I was limited" |
| 7 | Breadcrumbs | `href` crumbs are plain `<a href>`. In a Router app that reloads the whole app, and dropping `href` loses open in a new tab | Serious | review and usage: c02-display-data-system-04, p11-crud-backend-06 |
| 8 | Charts | One `Intl.NumberFormatOptions` for everything. No axis or tooltip formatters, no tooltip or legend slot, no way to hide the legend. Only four chart types, and the frame is not exported, so there is no fifth | Moderate | review and usage: c02-display-data-system-06; p08 also missed series colours, `null` gaps (p08-dataviz-06), an axis domain and a click output |
| 9 | Select, combobox, multi-select | Options are a flat data array: no groups, separators or custom row templates (avatars, two lines, status dots) | Moderate | c01-controls-overlays-06 |
| 10 | Pagination | Buttons only: no link pages, no first and last, no page size, no "21-40 of 312" text | Moderate | c02-display-data-system-05; page size and range label asked in p02 "Where I was limited" |
| 11 | Toast | One line only: no description, no dismiss-all, no `onDismiss` or `onAutoClose`, no custom content, and the close button is always on | Moderate | c01-controls-overlays-05 |
| 12 | Sidebar | Left side only, one look, collapsed state not saved, no shortcut, no per-item action or sub-list, no offcanvas mode on desktop. Buttons in the top and footer slots do not close the phone drawer | Moderate | review and usage: c02-display-data-system-09, p06-ai-coder-10; item actions asked in p06 "Where I was limited" |
| 13 | Checkbox, switch | `required` does not make an unticked box invalid in Angular forms, though the guide says it does. Read, not run | Moderate | c01-controls-overlays-04 |
| 14 | Slider | No commit event, so an app that saves on change sends a request per step of a drag | Moderate | c01-controls-overlays-07 |
| 15 | Accordion | The header is a `title` string: no badge, count or subtitle. No `keepMounted` and no find-in-page | Moderate | c02-display-data-system-07 |
| 16 | Tabs | No vertical tabs; ng-primitives orientation and wrap are dropped | Moderate | c02-display-data-system-08 |
| 17 | Form field | No horizontal layout for settings rows, no `data-invalid` or `data-disabled` on the field. Personas also wanted a server error's own message in `rubyError`, `aria-required` from `Validators.required`, and focus reaching the input of a composite control | Serious (p05-a11y-03), the rest Moderate | c01 form table and limits, p01-junior-08, p05-a11y-02, p05-a11y-03 |
| 18 | Drawer | Bottom and right only: no left, no top. No controlled snap point, no non-dismissible mode, no handle-only drag. RTL users asked for logical `start` and `end` | Minor | c01 sheet and drawer table, p13 "Where I was limited", p13-rtl-i18n-12 |
| 19 | Menu | No `danger` item; `rubyMenuLabel` is a CSS hook with no group semantics | Minor | c01-controls-overlays-08 |
| 20 | Popover | No documented way to close it from a button inside | Minor | c01-controls-overlays-09 |
| 21 | Menubar, native select | Missing. ng-primitives has the menubar pieces | Minor | c01-controls-overlays-10 |
| 22 | Progress, avatar | Progress drops `valueLabel` ("3 of 8 files"); avatar drops the fallback delay and load status | Minor | c02-display-data-system-11 |
| 23 | Scroll area, split pane, empty state, carousel, typography | One scroll axis at a time; exactly two panes with no collapse; empty state is one string; looping tied to `look="deck"`, no autoplay; no prose container for markdown or CMS HTML | Minor | c02-display-data-system-13 |
| 24 | All components | No per-component defaults; every option is repeated on every instance | Minor | c02-display-data-system-12 |
| 25 | Button, layer (extending) | A wrapper cannot reuse the button look on one element, so a wrapped button as a popover trigger opens the popup at the page's top-left. `rubyLayer` has a required input, so it fails as a host directive | Serious | p14-extender-01 (Serious), p14-extender-02 (Moderate) |

Smaller gaps from the tables, with no finding of their own: no `outline` button or `xs` size, no vertical toggle group or button group, OTP has no paste transform, `name` and `required` are missing on radio, select and OTP, calendar has one month only and no day marking, and the command menu cannot be inline, async or have disabled items.

## API to add

This is the ranked fix list for this record. One list across both reviews, in ruby-ui naming, ordered by how often a real app needs it. Cost: S is under half a day, M is one to three days, L is more (the two reviews use slightly different scales; the larger is kept). "Asked" names a persona who asked for it, or for something close, while building.

| Rank | Add | Component | Cost | From | Asked |
| --- | --- | --- | --- | --- | --- |
| 1 | `rowKey: (row) => unknown` used by selection, select-all and `isSelected` | `ruby-table` | S | c02-display-data-system-03 | p02 (`selectionKey`) |
| 2 | `sortMode: 'client' \| 'server'`; server only reports `sort` | `ruby-table` | S | c02-display-data-system-02 | p02-enterprise-08, p11-crud-backend-07 |
| 3 | `min`, `max`, `dateDisabled` forwarded to the inner calendar and the segment parser | `ruby-date-picker`, `ruby-date-range-picker` | S | c01-controls-overlays-01 | p02-enterprise-15 |
| 4 | `(queryChange)` and a `filter` switch (off lets the app fetch and set `loading`) | `ruby-combobox`, `ruby-multi-select` | S | c01-controls-overlays-02 | no |
| 5 | Controlled open: `[(rubyPopoverTriggerOpen)]` or `show()` and `hide()` on the exported trigger, `[(open)]` on `ruby-select`, `…OpenChange` on menu, context menu and hover card triggers | floats | S each | c01-controls-overlays-03 | no |
| 6 | `RubyDialogs` service: `open(template, { origin?, data? })` returning the typed result; also opens `ruby-drawer` | dialog, drawer | M | c01 summary gap 4 and proposals | p02-enterprise-10, p07-mobile-10 |
| 7 | `RubyCrumb.link` (commands or UrlTree) rendered with `routerLink` | `ruby-breadcrumbs` | S | c02-display-data-system-04 | p11-crud-backend-06 |
| 8 | `rubyDialogTriggerCloseOnEscape` (with a guard), `(rubyDialogTriggerOpened)` | dialog | S | c01 dialog proposals | p02-enterprise-10 |
| 9 | `ng-template[rubyHeaderCell]` and `(rowActivate)` | `ruby-table` | S | c02-display-data-system-02 | p02, p08 (`rowClick`, `headerTemplate`) |
| 10 | `description` in `RubyToastData`, `toaster.dismissAll()`, a `dismissed` callback on the ref | toast | S | c01-controls-overlays-05 | no |
| 11 | `group` field on `RubyPickOption`, rendered as labelled sections with separators | select, combobox, multi-select | M | c01-controls-overlays-06 | no |
| 12 | `tickFormat`, `tipFormat`, `legend: 'auto' \| 'none'` | charts | S | c02-display-data-system-06 | p08 |
| 13 | `hrefFor: (page) => string \| null` and `edges` (first and last) | `ruby-pagination` | S | c02-display-data-system-05 | p02 asked for page size and range text instead; c02 leaves those to composition |
| 14 | `(valueCommit)` on pointer up and key up | `ruby-slider`, `ruby-range-slider` | S | c01-controls-overlays-07 | no |
| 15 | `presets: { label, date }[]` (and `{ label, start, end }[]` on the range picker) | date pickers | S | c01 date picker proposals | p02-enterprise-15 |
| 16 | `orientation="horizontal"` and `data-invalid`, `data-disabled` on the host | `ruby-form-field` | M | c01 form proposals | no |
| 17 | `provideRubyDefaults({ table: { density: 'compact' } })` read as `input()` defaults, one family at a time | all | M | c02-display-data-system-12 | p09 asked for one `provideRuby(...)`, p04-themer-06 for a default speed |
| 18 | `danger` on `rubyMenuItem`; `rubyMenuGroup` with `role="group"` and `aria-labelledby` | menu | S | c01-controls-overlays-08 | no |
| 19 | `ng-template rubyOption let-option` row slot | pickers | M | c01-controls-overlays-06 | no |
| 20 | `[rubyAccordionTitle]` template that falls back to `title`; later `keepMounted`, `hiddenUntilFound` | accordion | S, then M | c02-display-data-system-07 | no |
| 21 | `persist` (storage key) and a mod+B hotkey (S); `[rubySidebarItemAction]` (S); `side` (M); nested items (M) | sidebar | S to M | c02-display-data-system-09 | p06 (item actions) |
| 22 | Forward the rest of the ng-primitives trigger inputs: `…Anchor`, `…Container`, `…Offset` on tooltip and hover card, `…ShowDelay` and `…HideDelay` on hover card and nav menu, `rubyTooltipShowOnOverflow` | floats | S each | c01-controls-overlays-03 | no |
| 23 | `[rubyPopoverClose]`, like `[rubyDialogClose]` | popover | S | c01-controls-overlays-09 | no |
| 24 | `disabled` on `RubyCommand` (S); `(queryChange)` and `loading` for async commands (M); inline `ruby-command-list` (M) | command menu | S to M | c01 command proposals | no |
| 25 | `side="left"`, `[(snap)]`, `dismissible` | drawer | S each | c01 drawer proposals | p13 asked for `start` and `end` |
| 26 | `required` and `name` on checkbox, radio group, switch, select, OTP; a `requiredTrue` validator when `required` is set on checkbox and switch | form controls | S | c01-controls-overlays-04 | no |
| 27 | `orientation` | `ruby-tabs` | M | c02-display-data-system-08 | no |
| 28 | `description` | `ruby-empty-state` | S | c02-display-data-system-13 | no |
| 29 | `valueLabel` on progress; `fallbackDelay` and `(loadingStatus)` on avatar | progress, avatar | S | c02-display-data-system-11 | no |
| 30 | `ruby-menubar` on `ngpMenuTriggerGroup` | new | M | c01-controls-overlays-10 | no |
| 31 | `months`, day marking (`dayState`), month and year dropdowns | calendar | M each | c01 calendar proposals | no |
| 32 | `loop` separate from `look` (S), `autoplay` that pauses on hover and focus (M) | carousel | S, M | c02-display-data-system-13 | no |
| 33 | `orientation="both"` | scroll area | M | c02-display-data-system-13 | no |
| 34 | `collapsible` (M), then more than two panes (L) | split pane | M, L | c02-display-data-system-13 | no |
| 35 | `orientation` on toggle group, segmented and button group | choice, actions | M each | c01, c02 proposals | no |
| 36 | `pasteTransform`, `name`, `autofocus` | OTP | S | c01 OTP proposals | no |
| 37 | `select[rubyNativeSelect]` styled like a field | new | S | c01-controls-overlays-10 | no |
| 38 | `[rubyProse]` reading container with size, leading and flow knobs | new | M | c02-display-data-system-13 | no |
| 39 | Export `RubyChartFrame` for custom charts | charts | L | c02-display-data-system-06 | p08 (scatter, heatmap) |
| 40 | Virtual scrolling in picker panels | pickers | L | c01 proposals | no |

Asked by personas while comparing, but not in either review (cost not estimated): `color` per chart series and `null` values with gaps (p08-dataviz-06, p08 "Where I was limited"); `width`, `align` and a typed `key: keyof T` on `RubyColumn` (p02-enterprise-09, p08); a button style directive for `hostDirectives` (p14-extender-01); a default for `rubyLayer` (p14-extender-02); a single brand input per theme (p04-themer-01, p12-tech-lead-09).

Left out on purpose: `asChild`, `className`, `classNames`, `unstyled`, `forceMount` and inline `style` props (React and Tailwind needs; selectors and `--ruby-*` knobs cover them), `dir` per component, and the `outline` and `link` button looks (c01 proposals).

## Where ruby-ui is ahead

| Area | What ruby-ui does that shadcn leaves to the app | Ids |
| --- | --- | --- |
| Loading and empty states | `loading` on buttons (width-stable), skeleton rows in pickers, `busy` on OTP, auto skeletons with delay and minimum duration on table, timeline and virtual list, chart `state="loading \| empty \| error"`. p08 notes Tremor has no chart states | c01 summary, c02 summary, p08 "Compared with" |
| Forms | ControlValueAccessor on every value control with typed values; `ruby-form-field` wires ids, keys errors by validator, shows them only after touch, animates the message area | c01 summary and "What works well" |
| Command menu | Nested pages, an action panel with shortcuts, recents, a phone sheet and a global hotkey from one `RubyCommand` tree. shadcn gives a bare cmdk list | c01 summary |
| Date entry | Three date picker looks, including typed segments. shadcn has a recipe | c01 summary |
| Motion and depth | One global speed with Instant; floats grow from their trigger; the nav menu panel slides between triggers; drawers drag and snap like vaul; the tooltip slides along toolbars; spring accordions; G2 shapes with notches | c01 summary, c02 summary, p07 "Compared with" (vaul feel matched) |
| Sidebar search | `query` filters items by label and keywords and opens matching sections. shadcn's `SidebarInput` has no behaviour | c02 summary |
| Table extras | Narrow stack layout under 520px, sticky header, `pills` look, select-all with the indeterminate state | c02 summary |
| Labels and a11y | `provideRubyLabels` for every built-in string; carousel roledescription, progress value label, `aria-sort`; a hidden data table behind charts. p08 rated chart a11y above Recharts, Tremor and AG Grid | c02 summary, p08 "Compared with" |
| Restyling | Per-component `--ruby-*` variables and a written restyling contract. p04 found them nicer than shadcn and Radix; p12 found the contract clearer than Material's; p14 found custom components pick up tokens and speed with no mixin | c02 "What works well", p04, p12, p14 "Compared with" |
| Dark mode | Scoped themes with `data-theme` on any element, device default and saved choice built in | c02 system table |
| Navigation helpers | Keep-alive and page transitions, which Next and Astro do not match directly | p09 "Compared with" |
| Icons | All 24 lucide names a migrant guessed exist under `ruby…` | p03-shadcn session log 21:42 |

## What to copy from shadcn's system and what not

Copy:

- A machine-readable docs surface: `llms.txt` and one Markdown file per component generated from the guides, with the frontmatter kept, plus a composition tree at the top of each guide. Copy for AI should hand over the example on screen, not a stub (c02 copy list, p06-ai-coder-01, -02, -13).
- A base layer on install. shadcn's install writes the body ground and colour into `globals.css`; ruby-ui leaves the page in Times New Roman (known run-wide issue; p01, p08 "Compared with").
- Semantic colour roles on top of the ruby ramp and layers (`--ruby-danger`, `--ruby-muted-fg`), so a rebrand takes a few values per mode, as shadcn's `--primary` and `--primary-foreground` do (c02 copy list, p04-themer-04, p04 "Compared with").
- Defaults per component through DI. spartan-ng shows the Angular form: `provideHlmCardConfig({ size: 'sm' })` sets the default of `input()` from an injection token (c02-display-data-system-12, c02 spartan section).
- An update story: a changelog per version with breaking changes and `ng update` schematics for renames (c02 copy list, p12-tech-lead-02).
- App blocks: a dashboard shell with sidebar, table, charts and empty states, built only from public components. It would also have caught the sidebar build failure (c02 copy list).
- `ng add @reazndev/ruby-ui` to wire the SCSS import, fonts and providers. An install CLI only if ruby-ui ever offers source ownership (c02 copy list).
- A "Coming from shadcn" name map. The docs never say "shadcn", and a migrant found Sheet and Sonner only by searching summaries (p03-shadcn session log 21:28).
- A sidebar state service that reads a cookie on the server, as spartan's `HlmSidebarService` does (c02 spartan section).

Do not copy:

- Copy-in source distribution. The shape engine, motion and layer rules cut across every component, so copied components would drift and the lowered-first look would erode app by app (c02 "What it should not").
- Tailwind class APIs (`className`, `cva`, `cn`). Host classes, `data-*` hooks and `--ruby-*` variables already do the job (c02 "What it should not").
- `render` and `asChild` polymorphism. Attribute selectors on native elements are the Angular way. The real gap behind it is a button style directive for wrappers (c02 "What it should not", p14-extender-01).
- Swappable primitive bases. Supporting Base UI, Radix and Aria triples the surface; one ng-primitives stack is right (c02 "What it should not").
- A headless data table with every feature left to the app. ruby-ui's opinionated table is a strength. It needs the escape hatches in the API list, not a rewrite (c02 "What it should not").

## Docs and source disagreements

| Where | Docs say | Source does | Id |
| --- | --- | --- | --- |
| `docs/components/menu.md:75` | `rubyMenuLabel` is a menu part next to the directives | Only a CSS hook (`overlays/menu.scss:193`): no directive, no `role="group"`, no `aria-labelledby`; `docs/api.md` does not list it | c01-controls-overlays-08 |
| `docs/components/checkbox.md:50` | `required` is "for a box that must be ticked" | Angular's `RequiredValidator` treats `false` as a value, so an unticked box is valid; apps need `Validators.requiredTrue`. Same for `ruby-switch`. Read, not run | c01-controls-overlays-04 |
| `overlays/popover.ts:16`, `overlays/menu.ts:55` | (no guide uses these names) | `exportAs` on classes with no members, so `#t="rubyPopoverTrigger"` gives nothing to call | c01-controls-overlays-03 |
| Popover guide | Silent on closing from a button inside the popover | (gap, not a contradiction) | c01-controls-overlays-09 |
| `docs/api.md` Foundations | Kbd and Hotkey import from `@reazndev/ruby-ui` | `RubyKbd` is exported from `/fields`, `RubyHotkey` from `/patterns`; the root exports neither, so the import fails | c02-display-data-system-10 |
| `docs/api.md` card and others | Lists only `RubyCard` and `RubyCardAction` | Content slots `[rubyCardHeader]`, `[rubyCardFooter]` (`layout/card.ts:66-68`), `[rubyAlertAction]`, `[rubyBannerAction]`, `[rubyFrameAction]`, `[rubyStart]`, `[rubyEnd]`, five `rubySidebar*` slots and `[rubyLead]`, `[rubyMeta]`, `[rubyTrail]` appear only in the guides; api.md has no column for slots | c02 disagreement 2 |
| `layout/card.ts:50-53` comment | Documents `--card-pad`, `--card-gap`, `--card-action`, `--notch-gap`, `--notch-shoulder` | The public names are `--ruby-card-padding`, `-gap`, `-radius`; the comment makes internals look public | c02 disagreement 3 |
| `docs/api.md`, `chart-frame.md` | List `ruby-chart-frame` as a component | `charts/index.ts` does not export it; the guide says so, api.md does not | c02-display-data-system-06, c02 disagreement 4 |

Checked and consistent: every in-scope input, model and output in the guides and api.md exists in source, and every documented `--ruby-*` variable is read in the component or a shared mixin (c01 `evidence/c01-controls-overlays/docs-vs-source.py`, `vars-check.txt`; c02 script over 29 guides).

## What works well

- The guides are accurate. Every in-scope input, model, output and `--ruby-*` knob in them exists in the source, and the hover card guide states its fixed delays openly (c01, c02 "What works well").
- `docs/restyling.md` defines one stable surface: host class, documented `data-*` attributes and `--ruby-*` variables. That is clearer than shadcn's "edit the class string" when it comes to upgrades (c02 "What works well").
- Import groups (`RubyTableImports`, `RubySidebarImports`) mirror shadcn's lists of sub-components without making the user write the composition (c02 "What works well").
- Install for a shadcn migrant: the tarball installed in 3 seconds with peers, the Installation page is three steps, and every guide has the same shape, so the third guide reads fast (p03-shadcn session log 21:27 to 21:30).
- Chart `slot` keeps series colours stable when series are filtered out, which shadcn's `ChartConfig` leaves to the app (c02 "What works well").

## Not covered

- p03-shadcn is a partial report. It stopped at its first build failure (NG3004, 21:45). Not done: the settings area port, the `shadcn to ruby-ui map` table, the scorecard, the screenshots in both themes and widths, `Where I was limited`, `Compared with what I know` and the time to first screen. The map in "What each exposes" comes from the code reviews, not from a migrant's timed search.
- Neither review rendered anything. Both compared APIs from source; c02 left the showcase alone on purpose. c01-controls-overlays-04 was read, not run in an app. c02-display-data-system-03 was read, not reproduced in a browser.
- RTL was outside c02's scope; see the p13 record. Forms depth is in the m01 record. SSR behaviour is in the p09 record.
- Costs are rough estimates by the reviewers. No proposed API was prototyped.
- shadcn's Radix and React Aria bases were read only where they differ from the Base UI default.
