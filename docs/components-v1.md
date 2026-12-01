# Component inventory, v1

The v1 list for the Angular + SCSS library. ng-primitives and the Angular CDK give behavior and
accessibility; we write the visuals and motion. The look comes from the sketch in
`sketch/` (see `docs/sketch.md`): Linear's cool neutrals, ruby `#a50f18`, five elevation layers, pill
controls, 20px cards, G2 corners from our SVG shape engine, inverted corners, and one global
motion speed.

**Layers** used in the Notes column: −2 well, −1 field, 0 ground, +1 raised, +2 float.
**Priority:** P0 = others build on it, P1 = v1, P2 = nice for v1.
**Status** (2026-11-20, after the picks in `picks.md` were applied): Built = in `projects/ui`; the
path is the showcase route that shows it. Where several versions were kept they are named options
of one component, listed after the route with the input that picks them and its default. APIs:
`docs/api.md`.

## Build order

Build the P0 pieces in this order. Each step unblocks the rows listed after it.

1. **Tokens + theme.** Port `palette.*.css` and `layers.js` to SCSS maps that emit CSS variables
   for light and dark. Everything reads from these.
2. **Motion speed + spring.** Port `--speed`, the `--t-*` durations and `springEasing()` into a
   service and SCSS. Every animated component depends on it, and Instant (speed 0) must work from
   day one.
3. **Shape directive + layer directive.** Port `shape.js` to a `[ruShape]` directive with a kind
   registry, and `shape.css` paint bundles to `[ruLayer]`. Buttons, fields, cards, menus, toasts and
   tabs all draw through it.
4. **Inverted-corner kinds** (`notch`, `tabs`, `badge-notch`). Unblocks joined tabs, notch card,
   toast, and every later concave shape.
5. **Interactions, focus ring, icon.** Hover/press/focus states and the icon set. Unblocks every
   control.
6. **Overlay host + sliding indicator.** One positioning stack for floating UI, and one shared
   "thumb that springs to the active item". Unblocks popover, tooltip, menu, select, segmented
   control, tabs, nav, toggle group.
7. **Button → field → popover → menu → toast.** The first real components; most P1 rows compose
   these.

After step 7, P1 rows in different areas can be built in parallel.

## Foundations: tokens and utilities

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Design tokens | Built `/colors`; one status set (tomato danger) | SCSS maps that emit color, type, radius, spacing and layer CSS variables. | Custom | sketch `base.css`, `palette.*.css`, `layers.js` | P0 | Gray, ruby and status scales; radius `--r` (pill) and `--r-card` (20px). Needs status colors (see open questions). |
| Theme service | Built `/pat-appearance` | Sets light, dark or system on `<html data-theme>` and stores the choice. | Custom | sketch `initGlobalControls` | P0 | Signal for current theme. No layout shift between themes. |
| Elevation layer directive | Built `/layers` | `[ruLayer]` sets the `--s-*` paint bundle for a layer from −2 to +2. | Custom | sketch `shape.css` layer rules | P0 | Also exposes hover and pressed paint. Sketch has an extra card paint `s1`; decide if it is layer +1 or its own. |
| Shape directive | Built `/shape` | `[ruShape]` draws the element's surface as an SVG path with G2 corners. | Custom | sketch `shape.js` (figma-squircle algorithm, MIT) | P0 | Reads `border-radius` and `--smooth`; one shared ResizeObserver, redraws batched per frame. All paint stays in CSS. |
| Shape kind registry | Built `/shape` | Lets a component register a geometry kind (points + radii) for the shape engine. | Custom | sketch `Shape.kinds` | P0 | Kinds ship as tree-shakable functions, not globals. |
| Inverted corner kinds | Built `/shape` | Built-in kinds: `notch` (card cut around a corner button), `tabs` (panel joined to tab), `badge-notch` (cut around an icon). | Custom | sketch `shape.js`, `variants/toast.shape.js` | P0 | The signature shape. Later kinds: edge tab, inner cutout, speech tail. |
| Motion service | Built `/motion` | Holds the global speed (Instant + 5 speeds), maps reduced motion to Instant, and exposes `ms()` and the spring easing. | Custom | sketch `--speed`, `springEasing()` | P0 | CSS `linear()` spring with a fallback ease. One signal, read by every effect. |
| Interaction states | Built `/interactions` | Hover, press and focus-visible attributes on any element. | ng-primitives interactions | sketch button lift/press | P0 | Drives `:hover` lift and press sink on shaped elements; touch-safe press. |
| Focus ring | Built `/interactions` | A shared focus outline that follows the shaped outline. | ng-primitives interactions (focus) | sketch `:focus-visible` | P0 | Pills and notches need the ring drawn by the shape engine, not `outline`. |
| Icon | Built `/icons`; options: `morph` ease (default), spring, stagger | 16px stroke icon from a sprite, sized by font. | Custom | sketch `.ic`, `sprite.html` | P0 | Stroke 1.5, `currentColor`. Lucide and Hugeicons redrawn so any icon morphs into any other, one drawing per set (`icons.md`). |
| Overlay host | Built `/ovl-popover` | One portal and positioning layer for all floating UI, with a z-index scale. | ng-primitives portal + CDK overlay | — | P0 | ng-primitives' floating-ui for every float (`decisions.md`). `provideRuOverlays({ scrollBehavior })` sets scroll behaviour app-wide. |
| Sliding indicator | Built `/sliding-indicator` | A thumb that springs to the active item's box; shared by segmented control, tabs, nav, toggle group, action bar tooltip. | Custom | sketch `placeThumb`, `placeTabIndicator` | P0 | Snaps without animation on first layout and resize. |
| Fuse | Built `/fuse` | One shape for neighbouring items that are "on", with concave joins; runs spring as items turn on, off, reorder or leave. | Custom (`foundations/fuse`) | Toggle group B "Fused runs" | P0 | `ru-fuse`. Used by toggle group, rating, toolbar, selectable list, number field and table pills. Paint `control`, `surface`, `primary`, `tint` or `none`. |
| Kbd | Built `/field-kbd` | A key hint chip, for shortcuts in menus, tooltips and fields. | Custom | sketch `kbd` | P1 | Layer −1. Shows ⌘ or Ctrl by platform. |
| Hotkey service | Built `/pat-command-menu` | Registers keyboard shortcuts with scopes so overlays can take priority. | Custom | Linear, Raycast | P1 | Feeds Kbd labels, command menu and action bar. |
| Live announcer | Built `/ext-services` | Polite and assertive screen reader announcements. | CDK a11y (LiveAnnouncer) | — | P1 | Used by toasts, sliding number, async buttons. |
| Breakpoints | Built `/ext-services` | Signals for viewport size and pointer type. | CDK layout | — | P1 | Drives drawer vs popover and dialog vs sheet on mobile. |
| Scroll lock | Built `/ext-services` | Locks page scroll under modal overlays without layout shift. | CDK overlay (block scroll strategy) | — | P1 | Keep scrollbar gutter stable. |

## Actions

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Button | Built `/act-button`; options: `variant` secondary (default, quiet fill), primary, danger, raised, ghost | Primary, secondary, ghost and danger buttons in sm, md and lg. | ng-primitives button | sketch `.btn` | P0 | Primary uses the ruby paint; secondary +1; ghost has hover fill only. Pill shape. Loading state swaps label for spinner without width change. |
| Icon button | Built `/act-icon-button`; ghost G2 square by default, `variant="raised" round` for the raised circle | A square or round button with only an icon and an accessible label. | ng-primitives button | sketch `.ibtn` | P0 | Requires `aria-label`; pairs with tooltip. |
| Split button | Built `/act-split-button` | A primary action joined to a menu toggle. | ng-primitives button + menu | sketch `.split` | P1 | Inner seam could use a small concave join. |
| Button group | Built `/act-button-group` | Buttons joined into one pill with shared outer corners. | Custom | Linear toolbar groups | P1 | Shape engine draws one outline for the group. |
| Toggle button | Built `/act-toggle-button` | A button that stays pressed. | ng-primitives toggle | sketch `.chip[aria-pressed]` | P1 | Off = ghost, on = +1. |
| Copy button | Built `/act-copy-button`; icon morph when icon-only, label swap when it has text (picked from its content) | Copies text and morphs its icon to a check. | CDK clipboard | Animate UI copy button (reimplement) | P1 | Uses icon cross-fade effect. |
| Action bar | Built `/act-action-bar` | A tray of actions with one tooltip that slides between buttons. | ng-primitives toolbar + tooltip | sketch `.actionbar`, `initTip` | P1 | Tray on −2, buttons on +1 or ghost. Roving focus. |
| Toolbar | Built `/act-toolbar`; neighbouring buttons fuse (`ru-fuse`) | A row of grouped controls with arrow-key focus. | ng-primitives toolbar | Figma toolbar | P1 | Base for action bar and editor bars. |
| Link | Built `/act-link` | An inline or standalone text link with an underline on hover. | Custom | Linear | P1 | External-link icon option. |
| Hold-to-confirm button | Built `/act-hold-button` | A destructive button that fills while held and fires on release. | ng-primitives button (press) | Emil Kowalski hold-to-delete | P2 | Fill duration scales with motion speed; Instant falls back to a confirm dialog. |
| Floating action button | Built `/act-fab` | A floating primary button for compose on mobile. | ng-primitives button | X compose button | P2 | Layer +2; hides on scroll down. |

## Form controls

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Form field | Built `/field-form-field` | Label, control, help text and error message wired together. | ng-primitives form-field | sketch `.fieldset` | P0 | Error text animates height. Works with signal forms and reactive forms. |
| Text input | Built `/field-input`; options: `variant` well (default), floating | A single-line text field with optional leading icon and trailing slot. | ng-primitives input | sketch `.field` | P0 | Layer −1. Focus ring follows the pill. |
| Textarea | Built `/field-textarea`; growing well (default) or a footer row with actions | A multi-line field that grows with content. | ng-primitives textarea | — | P1 | Layer −1; 20px corners, not pill. Auto-height uses the animate-height effect. |
| Search field | Built `/field-search` | A search input with clear button and shortcut hint. | ng-primitives search | sketch search field with `⌘K` | P1 | Clear button fades in when there is text. |
| Password field | Built `/field-password` | A password input with a show/hide toggle. | ng-primitives password | — | P1 | Eye icon morph. |
| Number field | Built `/field-number`; options: `buttons` split (default), start, end | A numeric input with step buttons and keyboard stepping. | ng-primitives number-field | NumberFlow (digits roll) | P1 | Step buttons can sit in an inverted-corner pocket at the field's end. |
| OTP input | Built `/field-otp` | Separate boxes for a one-time code with paste support. | ng-primitives input-otp | — | P1 | Each cell layer −1; filled cell pops with spring. |
| Checkbox | Built `/choice-checkbox` | A checkbox with an animated check stroke and indeterminate state. | ng-primitives checkbox | — | P0 | Checked = ruby paint. Path draw scales with speed. |
| Radio group | Built `/choice-radio` | A set of radios with roving focus. | ng-primitives radio | — | P1 | Dot springs in. Card variant uses +1 cards. |
| Switch | Built `/choice-switch` | An on/off toggle with a sliding knob. | ng-primitives switch | sketch `.switch` | P0 | Track −1, knob +1, on = ruby. Knob stretches on press. |
| Segmented control | Built `/choice-segmented` | Pick one of a few options with a sliding thumb. | ng-primitives toggle-group (single) | sketch `.seg` | P0 | Track −1, thumb +1. Uses the sliding indicator. |
| Toggle group | Built `/choice-toggle-group`; fused runs (`ru-fuse`) | Pick several options from a row of toggles. | ng-primitives toggle-group | — | P1 | Shares segmented control styles. |
| Slider | Built `/choice-slider`; value bar with a rolling number; range slider shows tips while dragging | A single or range slider with a value tooltip. | ng-primitives slider | — | P1 | Track −2, fill ruby, thumb +1. Thumb grows on press. |
| Rating | Built `/choice-rating`; filled pills fuse (`ru-fuse`) | A star or custom-icon rating input. | ng-primitives rating | — | P2 | Hover preview, pop on select. |
| File upload | Built `/field-upload`; options: `variant` well (default), row | A dropzone and file list with progress. | ng-primitives file-upload | — | P1 | Dropzone is a −2 well; drag-over raises to −1 with a dashed shaped ring. |
| Fieldset | Built `/field-fieldset` | Groups related fields under a legend with spacing rules. | Custom | — | P1 | No border; spacing and type only. |
| Tag input | Built `/ext-tag-input` | A field that turns entries into removable chips. | ng-primitives combobox | Linear labels | P2 | Chips animate in and out with layout transition. |

## Pickers

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Listbox | Built `/pick-listbox`; options: `look` raised (default), pill | A selectable list with keyboard navigation; base for select and combobox. | ng-primitives listbox | sketch `.menu` items | P0 | Highlight is a sliding indicator, not per-item fill. |
| Select | Built `/pick-select`; optional `search` in the popover | A button that opens a list to pick one value. | ng-primitives select | Linear select | P1 | Trigger +1 pill, panel +2. Panel scales from the trigger. |
| Combobox | Built `/pick-combobox` | A text field with a filtered list of suggestions. | ng-primitives combobox | cmdk filtering | P1 | Uses command-score for ranking. |
| Autocomplete | Built `/pick-autocomplete` | A free-text field that suggests completions; any text is valid. | ng-primitives combobox | Mantine Autocomplete | P1 | Command-score ranking; Enter keeps the typed text unless a row is active; no empty panel. |
| Multi-select | Built `/pick-multi-select`; options: `look` chips (default), count | A combobox that picks several values shown as chips. | ng-primitives combobox | Linear labels | P1 | Depends on chip and tag input. |
| Calendar | Built `/pick-calendar`; options: `view` month (default), week; range calendar with the pill band | A month grid for picking dates. | ng-primitives date-picker | — | P1 | Month change slides; selected day ruby. |
| Date picker | Built `/pick-date-picker`; options: `look` presets (default), field, segments | A field that opens a calendar in a popover. | ng-primitives date-picker | — | P1 | Natural-language input ("next fri") is P2. |
| Date range picker | Built `/pick-date-range`; options: `look` presets (default), field | Picks a start and end date with a range band. | ng-primitives date-picker (range) | — | P1 | Range band uses concave joins at the ends. |
| Time field | Built `/pick-time-field` | Segmented hour and minute input. | Custom (ng-primitives input + roving-focus) | — | P2 | Same segment model as date field. |
| Color picker | Built `/pick-color`; options: `look` popover (default), inline, swatches | Area, hue slider, swatches and hex field in one popover. | ng-primitives color (area, wheel, slider, swatches, field, picker) | Figma color picker | P2 | Used by the theme playground; checkerboard for alpha. |

## Overlays and floating

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Popover | Built `/ovl-popover` | A floating panel anchored to a trigger. | ng-primitives popover | — | P0 | Layer +2. Scales from the anchor side with spring. Optional arrow drawn as a convex bump by the shape engine. |
| Tooltip | Built `/ovl-tooltip`; rich option with `ruTooltipDescription` | A short dark label on hover or focus, with shortcut hint. | ng-primitives tooltip | sketch `.tip` | P0 | Inverted paint (gray-1000). Delay group so moving between triggers is instant. |
| Menu | Built `/ovl-menu`; submenus fuse into the parent surface | A dropdown list of actions with submenus, icons and shortcuts. | ng-primitives menu | sketch `.menu` | P0 | Layer +2. Sliding highlight. Submenu opens on hover intent. |
| Context menu | Built `/ovl-context-menu` | A menu opened by right-click or long press. | ng-primitives context-menu | — | P1 | Shares menu styles. |
| Dialog | Built `/ovl-dialog`; morphs from its trigger | A modal panel with focus trap and backdrop. | ng-primitives dialog | — | P1 | Layer +2, 20px corners. Enters with scale + fade; backdrop blur. |
| Alert dialog | Built `/ovl-alert-dialog` | A dialog that asks to confirm a risky action. | ng-primitives dialog (role alertdialog) | — | P1 | Primary action on the right; danger variant. |
| Drawer | Built `/ovl-drawer`; options: `side` bottom (default, snap points), right | A bottom or side sheet that follows the finger and snaps. | ng-primitives dialog + custom drag | Vaul (reimplement drag and snap points) | P1 | Mobile replacement for dialog and popover. Handle is a −1 pill. |
| Hover card | Built `/ovl-hover-card`; options: `arrow` true (default), false | A preview card shown on hover over a link or avatar. | ng-primitives preview-card | — | P2 | Layer +2. |
| Menubar | Built `/ovl-menubar`; options: `surface` well (default), none | File / Edit / View entries that open `ru-menu`s. | ng-primitives menu trigger + roving focus | macOS menu bar, shadcn Menubar | P1 | Hover or ← → switches menus once one is open; one sliding highlight that rises to +1 on the open entry. |
| Tour | Built `/ovl-tour` | A spotlight walkthrough with a step card. | ng-primitives overlay (floating-ui) | Mantine Tour, Ark Tour | P1 | G2 hole cut from the scrim by the shape engine; the hole travels between targets, the card glides and its text slides. |
| Morphing popover | Built `/show-morph-popover`; options: `variant` pill (default), corner | A trigger that grows into its popover. | ng-primitives popover + layout transition | Motion Primitives morphing popover | P2 | Depends on FLIP effect and shape engine animating radius. |
| Morphing dialog | Built `/show-morph-dialog`; options: `variant` stack (default), split | A card that expands into a full dialog. | ng-primitives dialog + layout transition | Motion Primitives morphing dialog | P2 | Used by project showcase. |
| Toaster | Built `/fb-toast` | A stack of toasts that expands on hover and dismisses by swipe. | ng-primitives toast | Sonner (MIT), sketch `toaster` | P0 | Toast shape uses `badge-notch` around the icon. Layer +2. |
| Dynamic island | Built `/show-island` | A pill at the top that morphs to show status or progress. | Custom | Cult UI dynamic island | P2 | Showcase piece; depends on morph and shape radius animation. |

## Navigation

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Tabs (joined) | Built `/nav-joined-tabs`; options: `variant` raised (default), well | Tabs where the active tab melts into its panel. | ng-primitives tabs | sketch `.tabs-wrap` | P1 | Signature inverted corner (`tabs` kind). Panel content cross-fades. |
| Tabs (pill and underline) | Built `/nav-tabs`; options: `variant` pill, ghost | Lighter tab styles with a sliding indicator. | ng-primitives tabs | Linear, Vercel | P1 | Uses sliding indicator. |
| Navigation menu | Built `/nav-menu`; options: `variant` slide (default), morph | A top nav with dropdown panels that slide between items. | ng-primitives navigation-menu | Stripe/Radix nav menu | P1 | One panel that resizes and slides between triggers. |
| Sidebar | Built `/nav-sidebar` | A collapsible app sidebar with sections and active item. | Custom (ng-primitives roving-focus + collapsible) | Linear sidebar | P1 | Active item +1 with a concave join to the content edge (optional). |
| Top bar | Built `/nav-top-bar` | A sticky header with blur that hides on scroll down. | Custom | sketch `.bar`, X top bar | P1 | Uses scroll direction signal. |
| Breadcrumbs | Built `/nav-breadcrumbs` | The path to the current page with overflow menu. | ng-primitives breadcrumbs | — | P1 | Collapsed middle goes into a menu. |
| Pagination | Built `/nav-pagination`; previous and next sit inside the tray | Page numbers with previous and next. | ng-primitives pagination | — | P1 | Active page uses sliding indicator. |
| Stepper | Built `/nav-stepper`; segment bars (`ru-step-track`) | Steps of a multi-step flow with progress. | CDK stepper | — | P1 | Connector line fills with spring. |
| Step track | Built `/nav-stepper` | The row of segment bars that shows done, current and next steps. | Custom | — | P1 | `ru-step-track`, used by the stepper and the onboarding checklist. |
| Table of contents | Built `/nav-toc` | In-page section links that track scroll. | Custom (IntersectionObserver) | — | P2 | Indicator slides along the list. |
| Dock | Built `/show-dock` | A row of app icons that magnify near the cursor. | Custom | Cult UI dock | P2 | Magnifies by pointer distance on its own. Layer +2 tray. |
| Mobile tab bar | Built `/nav-tab-bar` | A bottom bar with 3–5 destinations. | ng-primitives tabs | X, iOS tab bar | P2 | Active pill slides. |

## Disclosure and lists

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Collapsible | Built `/disp-collapsible` | Shows and hides content with animated height. | ng-primitives collapsible | — | P0 | Base for accordion, sidebar sections, reasoning blocks. |
| Accordion | Built `/disp-accordion`; options: `look` stack (default), tray, compact; the former split accordion | A stack of collapsibles where one or several can be open. | ng-primitives accordion | — | P1 | Chevron rotates with spring. |
| List | Built `/disp-list`; options: `look` plain (default), tray | A vertical list of rows with leading, title, meta and trailing slots. | Custom | Linear issue rows | P1 | Rows have hover fill; selected row +1. |
| Selectable list | Built `/data-selectable-list`; options: `look` check (default), raised; selected neighbours fuse | A list with keyboard selection and multi-select. | ng-primitives listbox | Linear | P1 | Shift-click range selection. |
| Tree | Built `/data-tree` | Nested expandable items. | CDK tree | VS Code explorer | P2 | Indent guides; expand uses collapsible. |
| Virtual list | Built `/data-virtual-list`; options: `look` well (default), lines | A list that renders only visible rows. | CDK scrolling | — | P1 | Needed for command menu and long tables. Shape engine must skip or batch here. |
| Sortable list | Built `/data-sortable-list`; options: `look` cards (default), rows | Reorder items by dragging, with keyboard support. | CDK drag-drop | — | P2 | Dragged item lifts to +2 with a spring settle. |
| Description list | Built `/disp-description-list`; options: `layout` rows (default), tiles, `surface` well (default), none | Label and value pairs in a grid. | Custom | — | P1 | `ru-description-list` element: pairs go in `div`s and are projected into an inner `<dl>`, so the well's SVG never lands inside the list. Used in settings and details panels. |

## Data display

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Table | Built `/data-table`; options: `look` lines (default), panel, pills | A data table with sticky header, sorting and row selection; filter toolbar, column menu, resize, pinned columns and row details. | CDK table | sketch `.tbl` | P1 | Tabular numbers; row lines from `--row-line`. Sits on 0 or inside a panel. |
| Badge | Built `/disp-badge` | A small count or status label. | Custom | — | P1 | Numbers use sliding number. Status colors needed. |
| Indicator | Built `/disp-indicator` | A dot or count pinned to a corner of an avatar, icon or button. | Custom | Mantine Indicator, MUI Badge | P1 | The content gets a concave pocket around the mark (shape-engine G2 outline); counts roll. Class `RuIndicatorBadge`. |
| Tag group | Built `/disp-tag-group` | Selectable or removable tags with one tab stop. | ng-primitives roving focus | React Aria TagGroup | P1 | Picked neighbours fuse across the gap (`ru-fuse`); tags scale in and fold away. |
| Countdown | Built `/disp-countdown`; options: `look` inline (default), tiles | Time left to a moment or through a span. | Custom | — | P2 | Units roll down with the sliding number; a non-live timer for screen readers. |
| Typography | Built `/disp-prose` | Prose styles, a pull-quote card and a sweeping highlight. | Custom | Tailwind Typography, shadcn Typography | P1 | `[ruProse]`, `ru-blockquote` (badge-notch card), `mark[ruMark]`. |
| Chip | Built `/disp-chip`; options: `variant` sunken (default), raised, tint | A compact label, filter or removable tag. | ng-primitives toggle (filter) / Custom | sketch `.chip` | P1 | Pill; removable variant animates out. |
| Avatar | Built `/disp-avatar`; inverted ring cuts the content | A user image with initials fallback and status dot. | ng-primitives avatar | — | P1 | Status dot sits in a `badge-notch` style cutout. |
| Avatar group | Built `/disp-avatar`; fans out on hover, names in tooltips | Overlapping avatars with a "+n" count. | ng-primitives avatar | — | P2 | Each avatar cut around its neighbor (inverted ring). |
| Stat card | Built `/disp-stat`; raised card (default) or on the ground with a `goal` | A metric with label, value and trend. | Custom | sketch notch card | P1 | Value uses sliding number; optional notch around a corner action. |
| Progress | Built `/disp-progress`; options: `variant` bar (default), ring | A linear or circular progress indicator. | ng-primitives progress | — | P1 | Track −2, fill ruby; indeterminate shimmer. |
| Meter | Built `/disp-meter`; options: `variant` bar (default), gauge | A gauge for a known range, such as quota used. | ng-primitives meter | — | P1 | Thresholds change fill color. |
| Code block | Built `/data-code` | Highlighted code with copy button and file name tab. | Custom (Shiki or existing highlighter) | sketch diff panel | P1 | File name tab joins the block with an inverted corner. Layer −2. |
| Diff view | Built `/data-diff` | Added and removed lines with gutters. | Custom | sketch `.diff` | P2 | Shares code block styles. |
| Timeline | Built `/data-timeline`; options: `look` badges (default), rail | A vertical list of dated events. | Custom | Linear activity | P2 | Connector line, entrance stagger. |
| Key-value inline | Built `/disp-meta`; one component (`ru-meta`) | Inline metadata like "Updated 2h ago · main". | Custom | — | P1 | Relative time pipe. |
| Sparkline | Built `/data-sparkline` | A tiny inline trend chart. | Custom (SVG) | — | P2 | Draw-in path scales with speed. |

## Layout and surfaces

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Surface | Built `/lay-surface` | A box that takes a layer (−2 to +2) and shape. | Custom | sketch `.lt` | P0 | The generic wrapper; most components compose it. |
| Card | Built `/lay-card`; options: `layer` 1 (default, raised), 0 | A 20px-corner panel with header, body and footer slots. | Custom | sketch `.stage` | P0 | Layer 0 or +1. Hover lift variant for clickable cards. |
| Notch card | Built `/lay-notch-card` | A card with its corner cut around a corner button. | Custom | sketch `.notch-card` | P1 | `notch` kind; button sits in the notch with an even gap. |
| Well | Built `/lay-surface` | A sunken area for grouped controls or empty drop targets. | Custom | sketch `.tray` | P1 | Layer −2. |
| Stack, cluster, grid | Built `/lay-stack` | Layout primitives for vertical, wrapping and grid spacing. | Custom | — | P0 | Spacing from tokens; density knob scales gaps. |
| Separator | Built `/lay-separator` | A horizontal or vertical divider. | ng-primitives separator | — | P1 | Use rarely; spacing first. |
| Scroll fade | Built `/lay-scroll-area` | Fades a scroller's edges where more content hides; each fade grows with the distance left, up to 28px. | Custom (`layout/scroll-fade.ts`) | — | P1 | `[ruScrollFade]` (`"x"` or `"y"`). The scroll area, option lists, tab rows and dialogs use it. |
| Scroll area | Built `/lay-scroll-area`; options: `edge` fade (default), blur, none | A scroll container with subtle scrollbars that show while scrolling. | Custom | repo commit `ab34397` | P1 | Reuse the portfolio's current scrollbar behavior. Edge fade with progressive blur option. |
| Bento grid | Built `/lay-bento` | A grid of cards with mixed spans. | Custom | — | P1 | Portfolio project grid. Cards can notch into neighbors. |
| Aspect frame | Built `/lay-aspect-frame`; plain G2 frame (default) or a shape with a corner action | Holds media at a fixed ratio with corner shape. | Custom | `cover:` 7:5 covers | P1 | Clips media to the G2 path. |
| Split pane | Built `/ext-split-pane`; size readout while dragging, optional `snaps` with `ticks` | Two panes with a draggable divider. | Custom (ng-primitives resize) | — | P2 | Divider handle is a −1 pill. |
| Section | Built `/lay-section`; options: `layout` stacked (default), aside | A page section with heading, description and content. | Custom | sketch `.sec-head` | P1 | Type and spacing only. |

## Feedback and status

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Toast | Built `/fb-toast` | One notification with icon, title, body and action. | ng-primitives toast | Sonner, sketch `.toast` | P0 | Shown by the toaster. `badge-notch` shape. |
| Banner | Built `/fb-banner` | A full-width message at the top of a page or panel. | Custom | — | P1 | Info, success, warning, danger. Dismiss collapses height. |
| Inline alert | Built `/fb-alert`; options: `variant` block (default), compact | A message box inside content. | Custom | — | P1 | Layer −1 with a colored icon; no colored border. |
| Spinner | Built `/fb-spinner` | A small loading indicator. | Custom | — | P0 | Used inside buttons and fields. Respects Instant (static dots). |
| Skeleton | Built `/fb-skeleton`; the auto skeleton `[ruSkeleton]` is the default loading state | Placeholder shapes while content loads. | Custom | — | P1 | Shimmer slows to static at Instant. Matches final shape radii. |
| Auto skeleton | Built `/fb-skeleton` | Measures a region's real content and draws bones over it while loading, then cross-fades to the content. | Custom (`feedback/auto-skeleton`) | skullet.lochie.me (approach only) | P1 | `[ruSkeleton]="loading()"` with `ruSkeletonDelay` (150ms) and `ruSkeletonMinDuration` (400ms). The default loading state: table, lists, timeline, charts, pickers and settings forward `loading` to it. `skeletonSamples()` lays out rows before data arrives. |
| Status dot | Built `/fb-status-dot` | A colored dot for online, building, failed and similar states. | Custom | Vercel deploy status | P1 | Pulse for "in progress". |
| Empty state block | Built `/fb-empty-state`; options: `variant` well (default), badge, row | Icon, one line and one action for an empty list. | Custom | Linear empty views | P1 | See page-level empty state for full pages. |

## Media and showcase

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Image | Built `/media-image` | An image with blur-up placeholder and shaped corners. | Custom | — | P1 | Uses aspect frame. |
| Video player | Built `/media-video` | A video with minimal controls and poster. | Custom | — | P2 | Controls on a +2 pill; showcase recordings. |
| Carousel | Built `/media-carousel`; options: `look` peek (default), deck; the former card deck | A swipeable row of slides with snap and controls. | Embla carousel (vanilla) | Animate UI carousel (reimplement) | P1 | Project covers. Controls +1 icon buttons. |
| Lightbox | Built `/media-lightbox` | Opens an image full-screen from its thumbnail. | ng-primitives dialog + layout transition | Motion Primitives morphing dialog | P2 | Depends on FLIP effect. |
| Compare slider | Built `/media-compare` | Drag a handle to compare before and after images. | Custom (ng-primitives slider) | — | P2 | Handle is a +1 pill. |
| Marquee | Built `/media-marquee`; options: `look` strip (default), rail, tray | A looping row of logos or items. | Custom | — | P2 | Pauses on hover; static at Instant. |
| Showcase frame | Built `/media-showcase-frame`; options: `look` tabs (default), drawer, split | A stage that shows a live component with a code tab. | Custom | sketch `.stage` + tabs | P1 | Used by the library docs. Joined tabs between preview and code. |

## AI

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Prompt composer | Built `/ai-composer`; options: `look` auto (default: tray on desktop, pill on phones), tray, pill | A growing text box with attachments, model picker and send. | ng-primitives ai (prompt composer) | — | P1 | Layer +1 on a −2 tray. Send button in a notch at the corner. |
| Message thread | Built `/ai-message`, full demo `/ai-chat` | A scrolling list of messages that sticks to the bottom while streaming. | ng-primitives ai (thread) | — | P1 | Uses virtual list for long threads. |
| Message | Built `/ai-message`; actions `look` tray (default), quiet | One user or assistant message with actions on hover. | Custom | — | P1 | User bubble +1; assistant on 0. Action bar appears on hover. |
| Streaming text | Built `/ai-streaming` | Text that reveals smoothly as tokens arrive. | Custom | — | P1 | Fades in by word; no caret jump. |
| Reasoning block | Built `/ai-reasoning` | A collapsible "thinking" or tool-call section. | ng-primitives collapsible | — | P2 | Shimmer label while running. |
| Suggestion chips | Built `/ai-suggestions` | Starter prompts below the composer. | Custom | — | P2 | Chips stagger in. |
| Message scroller | Built `/ai-scroller` | A scroller that follows new content, with a jump pill that counts new entries. | ng-primitives thread | shadcn Message Scroller | P1 | `ru-thread` uses the same jump pill. |
| Citation | Built `/ai-citation`; options: `look` number (default), chip | An inline source marker with a hover card. | ng-primitives preview card | shadcn Marker, Perplexity | P1 | Site, title, snippet and address in the card. |

## Effects

Directives that add motion to any element. All read the motion service and do nothing at Instant.

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Sliding number | Built `/fx-sliding-number` | Digits roll to a new value, column by column. | Custom | sketch `slidingNumber`, Motion Primitives sliding number | P0 | Already in the sketch; used by stat card, badge, number field. |
| Number flow | Built `/show2-number-flow` | Animated number formatting with locale, units and sign changes. | NumberFlow (MIT) or Custom | NumberFlow | P2 | Decide: wrap `number-flow` web component or extend sliding number. |
| Text loop | Built `/fx-text-loop` | Cycles through a list of words in place. | Custom | Motion Primitives text loop | P1 | Sketch hero `.loop`. Width animates between words. |
| Text shimmer | Built `/fx-text-shimmer` | A light sweep across text for loading labels. | Custom | Motion Primitives text shimmer | P1 | Used by reasoning block and AI "thinking". |
| Text reveal | Built `/fx-text-scramble` | Splits text into words or lines and reveals them in sequence. | Custom | Motion Primitives text effect | P2 | Screen readers read the whole string. |
| Text scramble | Built `/fx-text-scramble` | Characters scramble before settling on the final text. | Custom | Motion Primitives text scramble | P2 | — |
| Animate height | Built `/fx-animate-height` | Animates an element's height when its content changes. | Custom | — | P0 | Used by collapsible, form errors, banners, toasts. |
| Layout transition | Built `/fx-layout` | FLIP animation when an element moves or resizes. | Custom | Motion layout animations | P1 | Base for morphing popover, morphing dialog, chip lists, lightbox. Shape engine must re-path per frame or scale. |
| Content swap | Built `/fx-content-swap` | Cross-fades or slides between two states of the same slot. | Custom | — | P1 | Icon morphs (copy → check), tab panels, button labels. |
| In view | Built `/fx-in-view` | Runs an entrance when the element scrolls into view. | Custom (IntersectionObserver) | Motion Primitives in-view | P1 | Fade + rise by default; runs once. |
| Stagger | Built `/fx-in-view` | Delays children's entrances in sequence. | Custom | — | P1 | Pairs with in view. |
| Tilt | Built `/fx-pointer` | Tilts a card toward the pointer in 3D. | Custom | Motion Primitives tilt | P2 | Project cards; off on touch. |
| Spotlight | Built `/fx-pointer` | A soft light that follows the pointer over a surface. | Custom | Motion Primitives spotlight | P2 | Uses `--s-hl` so it works in both themes. |
| Progressive blur | Built `/fx-progressive-blur` | A blur that grows toward an edge. | Custom | Motion Primitives progressive blur | P2 | Scroll-area edges, top bar. |
| Cursor | Built `/show2-cursor` | A custom cursor or follower that reacts to targets. | Custom | Animate UI cursor (reimplement) | P2 | Portfolio only; off on touch. |
| Motion grid | Built `/show2-motion-grid`; options: `pattern` ripple (default), wave, twinkle | A grid of cells that animate in patterns. | Custom | Animate UI motion grid (reimplement) | P2 | Loading or hero decoration. |

## Page-level patterns

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Command menu | Built `/pat-command-menu` | A ⌘K palette that searches actions and pages, with groups and nested pages. | ng-primitives combobox + dialog + CDK a11y (ActiveDescendantKeyManager) | cmdk (port command-score), Raycast | P1 | Layer +2. Sliding highlight; page change animates height. Needs hotkey service and virtual list. |
| Settings section | Built `/pat-settings`; options: `layout` stacked (default), aside | A titled group of settings rows. | Custom | Linear settings | P1 | Section on 0, rows on +1 card. |
| Settings row | Built `/pat-settings` | Label, description and one control on the right. | Custom | Linear settings | P1 | Takes switch, select, segmented control or button in a slot. |
| Page header | Built `/pat-page-header` | Title, description, primary action and overflow menu. | Custom | Linear | P1 | One primary action per screen. |
| Empty state | Built `/pat-empty-state` | A full-page or panel empty view with one action. | Custom | Linear, Notion | P1 | Illustration slot uses the pixel-art dither style. |
| Error state | Built `/pat-error-state` | A failed-load view with retry. | Custom | — | P1 | Same layout as empty state. |
| Not found page | Built `/pat-not-found` | The 404 page. | Custom | — | P2 | Reuses error state. |
| Onboarding checklist | Built `/pat-onboarding`; options: `look` ring (default), list | A list of first-use steps with progress. | Custom | Linear onboarding | P2 | Ties into the Powerbar first-use flags. |
| Auth form | Built `/pat-auth`; options: `surface` bare (default), raised, lowered | Sign-in and sign-up layouts with OTP step. | Custom | — | P2 | Composes form field, OTP input, button. |
| Theme and motion settings | Built `/pat-appearance`; options: `look` tiles (default), compact | Controls for theme, font and motion speed. | Custom | sketch control bar | P1 | Dogfoods segmented control and the motion service. |
| Save bar | Built `/pat-save-bar` | A floating pill that appears when a form is dirty, with save and discard. | Custom | — | P1 | `ru-save-bar`. |

## Added during the night run and the picks

Built on 2026-11-20 but not in the list above. Same columns, with the selector in place of a base.

### Signature components

| Component | Status | What it is | Selector | Notes |
|---|---|---|---|---|
| Smooth caret | Built `/sig-caret` | A text caret that glides between positions. | `input[ruSmoothCaret]` | Smear: the caret stretches toward its new place and keeps up with fast typing. |
| Hover roster | Built `/sig-roster`; options: `variant` display (default), tray, stack | An avatar row that shows the hot person's name with a letter roll. | `ru-roster`, `ru-letter-roll` | Uses the hover zone, so there is no dead zone between avatars. |
| Expand gallery | Built `/sig-gallery` | A row of image strips; the one under the pointer widens. | `ru-expand-gallery` | The open strip carries a notched action button. |
| Amount field | Built `/sig-amount`; options: `variant` well (default), cards | A currency converter with a swap button. | `ru-amount-field`, `[ruAutoFit]` | `ruAutoFit` shrinks the amount's font to fit. |
| Pinch-off player | Built `/sig-player`; optional call-to-action paint | A play button that pinches off into a progress bar. | `ru-pinch-player` | The neck is a concave join from the shape engine. |
| Shape clip | Built, no own page | Clips an element to its G2 shape path. | `[ruShapeClip]` | Used by the pixel and showpiece pages. |

### Dot matrix

| Component | Status | What it is | Selector | Notes |
|---|---|---|---|---|
| Dot matrix | Built `/dot-matrix`; options: `transition` auto (default: touch after a pointer, dissolve otherwise), touch, dissolve, wave, scanline, travel | An LED grid that morphs between frames. | `ru-dot-matrix` | `transition` sets the dot order. Base for everything below. |
| Dot text | Built `/dot-text`; options: `transition` as dot matrix | Text in a 5×7 or 3×5 dot font. | `ru-dot-text` | |
| Dot loaders | Built `/dot-loaders`; options: `variant` sweep (default), pulse, snake | Looping loaders on the dot grid. | `ru-dot-loader` | Sweep, pulse, snake. |
| Dot progress | Built `/dot-progress`; `ru-dot-bar` (default) and `ru-dot-ring` | Bar and ring in dots. | `ru-dot-bar`, `ru-dot-ring` | |
| Dot chart | Built `/dot-chart` | A column chart in dots with keyboard focus. | `ru-dot-chart` | |
| Pixel icons | Built `/dot-icons`; options: `transition` as dot matrix | 20 dot icons that morph into each other. | `ru-dot-icon` | |

### Pixel effects

| Component | Status | What it is | Selector | Notes |
|---|---|---|---|---|
| Dither | Built `/pixel-dither`; algorithm `'atkinson'` with hover by default | Dithers an image or video to a token palette. | `[ruDither]` | Six algorithms; trigger on view, hover or scroll. |
| ASCII | Built `/pixel-ascii`; colour ripple by default | Renders an image or video as ASCII. | `[ruAscii]` | Optional pointer ripple. |
| ASCII art | Built `/pixel-ascii-art`; options: `pattern` noise (default), torus, wave | Generated ASCII patterns: torus, noise, wave. | `ru-ascii-art` | |
| Shaders | Built `/pixel-shader`; mode `'halftone'` with the pointer lens by default | Pixelate, halftone and CRT in WebGL. | `[ruPixelFx]` | |
| Gradient | Built `/pixel-gradient` | An animated melt gradient in OKLab on its own canvas, so a pixel effect can sit on top. | `canvas[ruGradient]` | Pauses off screen and at Instant. Used by the Browse hero. |
| Video source | Built, used by the pixel pages | Feeds a playing video to a pixel effect. | `ru-pixel-playback` | |

### Showpieces

| Component | Status | What it is | Selector | Notes |
|---|---|---|---|---|
| Preloaders | Built `/show2-preloaders`; words (lifting curtain), pixels (radial dissolve), counter `variant` corner (default), ring, rise | Intro screens: words, counter and pixel dissolve. | `ru-words-preloader`, `ru-counter-preloader`, `ru-pixel-preloader` | |
| Cursor trail | Built `/show2-cursor`; options: `variant` photo (default), icon | Photos, icon chips or stamps that trail the pointer. | `ru-cursor-trail` | |
| Waveform | Built, no own page | Animated audio bars. | `ru-waveform` | Part of the dynamic island. |

### Smaller pieces

| Component | Status | What it is | Selector | Notes |
|---|---|---|---|---|
| Icon state | Built `/icons` | An icon that morphs between idle, busy, done and error, with reactions. | `ru-icon-state` | |
| Range slider | Built `/choice-slider` | A two-thumb slider. | `ru-range-slider` | |
| Tool call | Built `/ai-reasoning` | A tool-call row with running, done and error states. | `ru-tool-call` | |
| Attachment | Built `/ai-composer` | A removable file chip in the composer. | `ru-attachment` | |
| Code frame | Built, used by code block | The tab or notch frame around code. | `ru-code-frame` | |
| Segments | Built, used by time and date fields | Segmented numeric input. | `ru-segments` | |
| Relative time pipe | Built `/disp-meta` | "2h ago" that ticks. | `ruRelativeTime` | |
| Hover zone | Built `/interactions` | Keeps the nearest item hot in a group. | `[ruHoverZone]` | Motion rule 5. |

### Page blocks

Built from library pieces; every block with a heading takes `layout` stacked or aside.

| Component | Status | What it is | Selector | Notes |
|---|---|---|---|---|
| Hero | Built `/blk-hero` | Headline, lede and actions over an ASCII backdrop. | `ru-hero` | |
| Feature bento | Built `/blk-bento` | Feature cards with live demo wells. | `ru-feature-card` | |
| Project grid | Built `/blk-projects`; options: `look` gallery (default), covers, index | Filterable project cards. | `ru-project-grid` | Kept thin, on purpose. |
| Pricing | Built `/blk-pricing` | Price tiers with an edge badge. | `ru-pricing`, `ru-price-tier` | |
| Logos and quotes | Built `/blk-social` | A logo strip and a quote rail. | `ru-logo-strip`, `ru-quotes` | |
| FAQ | Built `/blk-faq` | A centred accordion of questions; two-way `value` for the open one. | `ru-faq` | |
| Call to action | Built `/blk-cta`; options: `look` ripple (default), ruby | A closing band with one action. | `ru-cta-band` | |
| Footer | Built `/blk-footer` | Link columns. | `ru-site-footer` | |

### Charts

| Component | Status | What it is | Selector | Notes |
|---|---|---|---|---|
| Line chart | Built `/chart-line` | Lines with a slight fill, no glow; time axis morphs on range change. | `ru-line-chart` | |
| Area chart | Built `/chart-area` | Soft stacked washes. | `ru-area-chart` | |
| Bar chart | Built `/chart-bar`; options: `layout` grouped (default), stacked | Columns or ranked bars; focus dims the others. | `ru-bar-chart` | |
| Donut chart | Built `/chart-donut` | A thin ring with gaps. | `ru-donut-chart` | |
| Chart frame | Built `/chart-states` | Title, legend, tooltip, loading and empty states around a chart. | `ru-chart-frame` | |

## Open questions

The questions this list started with are settled in `decisions.md`, which also keeps the ones still
open (status colours are picked; shape engine cost, SSR fallback and extra themes remain).

## License notes

- **ng-primitives** is Apache-2.0: keep its NOTICE if we vendor or patch any of its code.
- **figma-squircle** (MIT) is the source of the corner-smoothing math in `shape.js`; keep the
  attribution comment.
- **Motion Primitives, Cult UI, Sonner, Vaul, cmdk, NumberFlow, Embla** are MIT. Ports are allowed
  with the copyright notice kept in the ported file. cmdk's command-score needs its header kept.
- **Animate UI** is MIT with the Commons Clause. Reimplement carousel, cursor and motion grid from
  scratch; do not copy code.
- **Skiper UI** is inspiration only; no code.
- Most references are React. Port the ideas and math, not the component code.
- **Figtree** is SIL OFL 1.1; self-hosting is fine.
