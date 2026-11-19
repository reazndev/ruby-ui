# Component inventory, v1

The v1 list for the Angular + SCSS library. ng-primitives and the Angular CDK give behavior and
accessibility; we write the visuals and motion. The look comes from the sketch in
`sketch/` (see `docs/sketch.md`): Linear's cool neutrals, ruby `#a50f18`, five elevation layers, pill
controls, 20px cards, G2 corners from our SVG shape engine, inverted corners, and one global
motion speed.

**Layers** used in the Notes column: −2 well, −1 field, 0 ground, +1 raised, +2 float.
**Priority:** P0 = others build on it, P1 = v1, P2 = nice for v1.
**Status** (as of the night run, 2026-11-20): Built = in `projects/ui`; the path is the showcase route that
shows it, and the letters are the competing versions there, which you pick at `/picks`. Partial = code exists but
something is missing. Not built = no code. APIs: `docs/api.md`.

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
| Design tokens | Built (A–C) `/colors` | SCSS maps that emit color, type, radius, spacing and layer CSS variables. | Custom | sketch `base.css`, `palette.*.css`, `layers.js` | P0 | Gray, ruby and status scales; radius `--r` (pill) and `--r-card` (20px). Needs status colors (see open questions). |
| Theme service | Built `/pat-appearance` | Sets light, dark or system on `<html data-theme>` and stores the choice. | Custom | sketch `initGlobalControls` | P0 | Signal for current theme. No layout shift between themes. |
| Elevation layer directive | Built `/layers` | `[ruLayer]` sets the `--s-*` paint bundle for a layer from −2 to +2. | Custom | sketch `shape.css` layer rules | P0 | Also exposes hover and pressed paint. Sketch has an extra card paint `s1`; decide if it is layer +1 or its own. |
| Shape directive | Built `/shape` | `[ruShape]` draws the element's surface as an SVG path with G2 corners. | Custom | sketch `shape.js` (figma-squircle algorithm, MIT) | P0 | Reads `border-radius` and `--smooth`; one ResizeObserver per element. All paint stays in CSS. |
| Shape kind registry | Built `/shape` | Lets a component register a geometry kind (points + radii) for the shape engine. | Custom | sketch `Shape.kinds` | P0 | Kinds ship as tree-shakable functions, not globals. |
| Inverted corner kinds | Built `/shape` | Built-in kinds: `notch` (card cut around a corner button), `tabs` (panel joined to tab), `badge-notch` (cut around an icon). | Custom | sketch `shape.js`, `variants/toast.shape.js` | P0 | The signature shape. Later kinds: edge tab, inner cutout, speech tail. |
| Motion service | Built `/motion` | Holds the global speed (Instant + 5 speeds), maps reduced motion to Instant, and exposes `ms()` and the spring easing. | Custom | sketch `--speed`, `springEasing()` | P0 | CSS `linear()` spring with a fallback ease. One signal, read by every effect. |
| Interaction states | Built `/interactions` | Hover, press and focus-visible attributes on any element. | ng-primitives interactions | sketch button lift/press | P0 | Drives `:hover` lift and press sink on shaped elements; touch-safe press. |
| Focus ring | Built `/interactions` | A shared focus outline that follows the shaped outline. | ng-primitives interactions (focus) | sketch `:focus-visible` | P0 | Pills and notches need the ring drawn by the shape engine, not `outline`. |
| Icon | Built (A–D) `/icons` | 16px stroke icon from a sprite, sized by font. | Custom | sketch `.ic`, `sprite.html` | P0 | Stroke 1.5, `currentColor`. Pick one icon set (open question). |
| Overlay host | Built `/ovl-popover` | One portal and positioning layer for all floating UI, with a z-index scale. | ng-primitives portal + CDK overlay | — | P0 | Pick one positioning engine for both libraries (open question). |
| Sliding indicator | Built `/sliding-indicator` | A thumb that springs to the active item's box; shared by segmented control, tabs, nav, toggle group, action bar tooltip. | Custom | sketch `placeThumb`, `placeTabIndicator` | P0 | Snaps without animation on first layout and resize. |
| Kbd | Built (A–C) `/field-kbd` | A key hint chip, for shortcuts in menus, tooltips and fields. | Custom | sketch `kbd` | P1 | Layer −1. Shows ⌘ or Ctrl by platform. |
| Hotkey service | Built `/pat-command-menu` | Registers keyboard shortcuts with scopes so overlays can take priority. | Custom | Linear, Raycast | P1 | Feeds Kbd labels, command menu and action bar. |
| Live announcer | Built `/ext-services` | Polite and assertive screen reader announcements. | CDK a11y (LiveAnnouncer) | — | P1 | Used by toasts, sliding number, async buttons. |
| Breakpoints | Built `/ext-services` | Signals for viewport size and pointer type. | CDK layout | — | P1 | Drives drawer vs popover and dialog vs sheet on mobile. |
| Scroll lock | Built `/ext-services` | Locks page scroll under modal overlays without layout shift. | CDK overlay (block scroll strategy) | — | P1 | Keep scrollbar gutter stable. |

## Actions

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Button | Built (A–C) `/act-button` | Primary, secondary, ghost and danger buttons in sm, md and lg. | ng-primitives button | sketch `.btn` | P0 | Primary uses the ruby paint; secondary +1; ghost has hover fill only. Pill shape. Loading state swaps label for spinner without width change. |
| Icon button | Built (A–C) `/act-icon-button` | A square or round button with only an icon and an accessible label. | ng-primitives button | sketch `.ibtn` | P0 | Requires `aria-label`; pairs with tooltip. |
| Split button | Built (A–B) `/act-split-button` | A primary action joined to a menu toggle. | ng-primitives button + menu | sketch `.split` | P1 | Inner seam could use a small concave join. |
| Button group | Built (A–C) `/act-button-group` | Buttons joined into one pill with shared outer corners. | Custom | Linear toolbar groups | P1 | Shape engine draws one outline for the group. |
| Toggle button | Built (A–C) `/act-toggle-button` | A button that stays pressed. | ng-primitives toggle | sketch `.chip[aria-pressed]` | P1 | Off = ghost, on = +1. |
| Copy button | Built (A–C) `/act-copy-button` | Copies text and morphs its icon to a check. | CDK clipboard | Animate UI copy button (reimplement) | P1 | Uses icon cross-fade effect. |
| Action bar | Built (A–C) `/act-action-bar` | A tray of actions with one tooltip that slides between buttons. | ng-primitives toolbar + tooltip | sketch `.actionbar`, `initTip` | P1 | Tray on −2, buttons on +1 or ghost. Roving focus. |
| Toolbar | Built (A–C) `/act-toolbar` | A row of grouped controls with arrow-key focus. | ng-primitives toolbar | Figma toolbar | P1 | Base for action bar and editor bars. |
| Link | Built (A–C) `/act-link` | An inline or standalone text link with an underline on hover. | Custom | Linear | P1 | External-link icon option. |
| Hold-to-confirm button | Built (A–B) `/act-hold-button` | A destructive button that fills while held and fires on release. | ng-primitives button (press) | Emil Kowalski hold-to-delete | P2 | Fill duration scales with motion speed; Instant falls back to a confirm dialog. |
| Floating action button | Built (A–B) `/act-fab` | A floating primary button for compose on mobile. | ng-primitives button | X compose button | P2 | Layer +2; hides on scroll down. |

## Form controls

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Form field | Built (A–C) `/field-form-field` | Label, control, help text and error message wired together. | ng-primitives form-field | sketch `.fieldset` | P0 | Error text animates height. Works with signal forms and reactive forms. |
| Text input | Built (A–C) `/field-input` | A single-line text field with optional leading icon and trailing slot. | ng-primitives input | sketch `.field` | P0 | Layer −1. Focus ring follows the pill. |
| Textarea | Built (A–C) `/field-textarea` | A multi-line field that grows with content. | ng-primitives textarea | — | P1 | Layer −1; 20px corners, not pill. Auto-height uses the animate-height effect. |
| Search field | Built (A–C) `/field-search` | A search input with clear button and shortcut hint. | ng-primitives search | sketch search field with `⌘K` | P1 | Clear button fades in when there is text. |
| Password field | Built (A–C) `/field-password` | A password input with a show/hide toggle. | ng-primitives password | — | P1 | Eye icon morph. |
| Number field | Built (A–C) `/field-number` | A numeric input with step buttons and keyboard stepping. | ng-primitives number-field | NumberFlow (digits roll) | P1 | Step buttons can sit in an inverted-corner pocket at the field's end. |
| OTP input | Built (A–C) `/field-otp` | Separate boxes for a one-time code with paste support. | ng-primitives input-otp | — | P1 | Each cell layer −1; filled cell pops with spring. |
| Checkbox | Built (A–C) `/choice-checkbox` | A checkbox with an animated check stroke and indeterminate state. | ng-primitives checkbox | — | P0 | Checked = ruby paint. Path draw scales with speed. |
| Radio group | Built (A–C) `/choice-radio` | A set of radios with roving focus. | ng-primitives radio | — | P1 | Dot springs in. Card variant uses +1 cards. |
| Switch | Built (A–C) `/choice-switch` | An on/off toggle with a sliding knob. | ng-primitives switch | sketch `.switch` | P0 | Track −1, knob +1, on = ruby. Knob stretches on press. |
| Segmented control | Built (A–C) `/choice-segmented` | Pick one of a few options with a sliding thumb. | ng-primitives toggle-group (single) | sketch `.seg` | P0 | Track −1, thumb +1. Uses the sliding indicator. |
| Toggle group | Built (A–C) `/choice-toggle-group` | Pick several options from a row of toggles. | ng-primitives toggle-group | — | P1 | Shares segmented control styles. |
| Slider | Built (A–C) `/choice-slider` | A single or range slider with a value tooltip. | ng-primitives slider | — | P1 | Track −2, fill ruby, thumb +1. Thumb grows on press. |
| Rating | Built (A–C) `/choice-rating` | A star or custom-icon rating input. | ng-primitives rating | — | P2 | Hover preview, pop on select. |
| File upload | Built (A–C) `/field-upload` | A dropzone and file list with progress. | ng-primitives file-upload | — | P1 | Dropzone is a −2 well; drag-over raises to −1 with a dashed shaped ring. |
| Fieldset | Built (A–C) `/field-fieldset` | Groups related fields under a legend with spacing rules. | Custom | — | P1 | No border; spacing and type only. |
| Tag input | Built (A–C) `/ext-tag-input` | A field that turns entries into removable chips. | ng-primitives combobox | Linear labels | P2 | Chips animate in and out with layout transition. |

## Pickers

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Listbox | Built (A–C) `/pick-listbox` | A selectable list with keyboard navigation; base for select and combobox. | ng-primitives listbox | sketch `.menu` items | P0 | Highlight is a sliding indicator, not per-item fill. |
| Select | Built (A–C) `/pick-select` | A button that opens a list to pick one value. | ng-primitives select | Linear select | P1 | Trigger +1 pill, panel +2. Panel scales from the trigger. |
| Combobox | Built (A–C) `/pick-combobox` | A text field with a filtered list of suggestions. | ng-primitives combobox | cmdk filtering | P1 | Uses command-score for ranking. |
| Multi-select | Built (A–C) `/pick-multi-select` | A combobox that picks several values shown as chips. | ng-primitives combobox | Linear labels | P1 | Depends on chip and tag input. |
| Calendar | Built (A–C, two groups) `/pick-calendar` | A month grid for picking dates. | ng-primitives date-picker | — | P1 | Month change slides; selected day ruby. |
| Date picker | Built (A–C) `/pick-date-picker` | A field that opens a calendar in a popover. | ng-primitives date-picker | — | P1 | Natural-language input ("next fri") is P2. |
| Date range picker | Built (A–C) `/pick-date-range` | Picks a start and end date with a range band. | ng-primitives date-picker (range) | — | P1 | Range band uses concave joins at the ends. |
| Time field | Built (A–C) `/pick-time-field` | Segmented hour and minute input. | Custom (ng-primitives input + roving-focus) | — | P2 | Same segment model as date field. |
| Color picker | Built (A–C) `/pick-color` | Area, hue slider, swatches and hex field in one popover. | ng-primitives color (area, wheel, slider, swatches, field, picker) | Figma color picker | P2 | Used by the theme playground; checkerboard for alpha. |

## Overlays and floating

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Popover | Built (A–C) `/ovl-popover` | A floating panel anchored to a trigger. | ng-primitives popover | — | P0 | Layer +2. Scales from the anchor side with spring. Optional arrow drawn as a convex bump by the shape engine. |
| Tooltip | Built (A–C) `/ovl-tooltip` | A short dark label on hover or focus, with shortcut hint. | ng-primitives tooltip | sketch `.tip` | P0 | Inverted paint (gray-1000). Delay group so moving between triggers is instant. |
| Menu | Built (A–C) `/ovl-menu` | A dropdown list of actions with submenus, icons and shortcuts. | ng-primitives menu | sketch `.menu` | P0 | Layer +2. Sliding highlight. Submenu opens on hover intent. |
| Context menu | Built (A–B) `/ovl-context-menu` | A menu opened by right-click or long press. | ng-primitives context-menu | — | P1 | Shares menu styles. |
| Dialog | Built (A–C) `/ovl-dialog` | A modal panel with focus trap and backdrop. | ng-primitives dialog | — | P1 | Layer +2, 20px corners. Enters with scale + fade; backdrop blur. |
| Alert dialog | Built (A–B) `/ovl-alert-dialog` | A dialog that asks to confirm a risky action. | ng-primitives dialog (role alertdialog) | — | P1 | Primary action on the right; danger variant. |
| Drawer | Built (A–C) `/ovl-drawer` | A bottom or side sheet that follows the finger and snaps. | ng-primitives dialog + custom drag | Vaul (reimplement drag and snap points) | P1 | Mobile replacement for dialog and popover. Handle is a −1 pill. |
| Hover card | Built (A–C) `/ovl-hover-card` | A preview card shown on hover over a link or avatar. | ng-primitives preview-card | — | P2 | Layer +2. |
| Morphing popover | Built (A–B) `/show-morph-popover` | A trigger that grows into its popover. | ng-primitives popover + layout transition | Motion Primitives morphing popover | P2 | Depends on FLIP effect and shape engine animating radius. |
| Morphing dialog | Built (A–B) `/show-morph-dialog` | A card that expands into a full dialog. | ng-primitives dialog + layout transition | Motion Primitives morphing dialog | P2 | Used by project showcase. |
| Toaster | Built (A–C) `/fb-toast` | A stack of toasts that expands on hover and dismisses by swipe. | ng-primitives toast | Sonner (MIT), sketch `toaster` | P0 | Toast shape uses `badge-notch` around the icon. Layer +2. |
| Dynamic island | Built (A–C) `/show-island` | A pill at the top that morphs to show status or progress. | Custom | Cult UI dynamic island | P2 | Showcase piece; depends on morph and shape radius animation. |

## Navigation

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Tabs (joined) | Built (A–C) `/nav-joined-tabs` | Tabs where the active tab melts into its panel. | ng-primitives tabs | sketch `.tabs-wrap` | P1 | Signature inverted corner (`tabs` kind). Panel content cross-fades. |
| Tabs (pill and underline) | Built (A–C) `/nav-tabs` | Lighter tab styles with a sliding indicator. | ng-primitives tabs | Linear, Vercel | P1 | Uses sliding indicator. |
| Navigation menu | Built (A–B) `/nav-menu` | A top nav with dropdown panels that slide between items. | ng-primitives navigation-menu | Stripe/Radix nav menu | P1 | One panel that resizes and slides between triggers. |
| Sidebar | Built (A–C) `/nav-sidebar` | A collapsible app sidebar with sections and active item. | Custom (ng-primitives roving-focus + collapsible) | Linear sidebar | P1 | Active item +1 with a concave join to the content edge (optional). |
| Top bar | Built (A–C) `/nav-top-bar` | A sticky header with blur that hides on scroll down. | Custom | sketch `.bar`, X top bar | P1 | Uses scroll direction signal. |
| Breadcrumbs | Built (A–C) `/nav-breadcrumbs` | The path to the current page with overflow menu. | ng-primitives breadcrumbs | — | P1 | Collapsed middle goes into a menu. |
| Pagination | Built (A–C) `/nav-pagination` | Page numbers with previous and next. | ng-primitives pagination | — | P1 | Active page uses sliding indicator. |
| Stepper | Built (A–C) `/nav-stepper` | Steps of a multi-step flow with progress. | CDK stepper | — | P1 | Connector line fills with spring. |
| Table of contents | Built (A–B) `/nav-toc` | In-page section links that track scroll. | Custom (IntersectionObserver) | — | P2 | Indicator slides along the list. |
| Dock | Built (A–B) `/show-dock` | A row of app icons that magnify near the cursor. | Custom | Cult UI dock | P2 | Depends on magnetic/proximity effect. Layer +2 tray. |
| Mobile tab bar | Built (A–C) `/nav-tab-bar` | A bottom bar with 3–5 destinations. | ng-primitives tabs | X, iOS tab bar | P2 | Active pill slides. |

## Disclosure and lists

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Collapsible | Built (A–C) `/disp-collapsible` | Shows and hides content with animated height. | ng-primitives collapsible | — | P0 | Base for accordion, sidebar sections, reasoning blocks. |
| Accordion | Built (A–C) `/disp-accordion` | A stack of collapsibles where one or several can be open. | ng-primitives accordion | — | P1 | Chevron rotates with spring. |
| List | Built (A–C) `/disp-list` | A vertical list of rows with leading, title, meta and trailing slots. | Custom | Linear issue rows | P1 | Rows have hover fill; selected row +1. |
| Selectable list | Built (A–C) `/data-selectable-list` | A list with keyboard selection and multi-select. | ng-primitives listbox | Linear | P1 | Shift-click range selection. |
| Tree | Built (A–B) `/data-tree` | Nested expandable items. | CDK tree | VS Code explorer | P2 | Indent guides; expand uses collapsible. |
| Virtual list | Built (A–B) `/data-virtual-list` | A list that renders only visible rows. | CDK scrolling | — | P1 | Needed for command menu and long tables. Shape engine must skip or batch here. |
| Sortable list | Built (A–B) `/data-sortable-list` | Reorder items by dragging, with keyboard support. | CDK drag-drop | — | P2 | Dragged item lifts to +2 with a spring settle. |
| Description list | Built (A–C) `/disp-description-list` | Label and value pairs in a grid. | Custom | — | P1 | Used in settings and details panels. |

## Data display

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Table | Built (A–C) `/data-table` | A data table with sticky header, sorting and row selection. | CDK table | sketch `.tbl` | P1 | Tabular numbers; row lines from `--row-line`. Sits on 0 or inside a panel. |
| Badge | Built (A–C) `/disp-badge` | A small count or status label. | Custom | — | P1 | Numbers use sliding number. Status colors needed. |
| Chip | Built (A–C) `/disp-chip` | A compact label, filter or removable tag. | ng-primitives toggle (filter) / Custom | sketch `.chip` | P1 | Pill; removable variant animates out. |
| Avatar | Built `/disp-avatar` | A user image with initials fallback and status dot. | ng-primitives avatar | — | P1 | Status dot sits in a `badge-notch` style cutout. |
| Avatar group | Built (A–B) `/disp-avatar` | Overlapping avatars with a "+n" count. | ng-primitives avatar | — | P2 | Each avatar cut around its neighbor (inverted ring). |
| Stat card | Built (A–C) `/disp-stat` | A metric with label, value and trend. | Custom | sketch notch card | P1 | Value uses sliding number; optional notch around a corner action. |
| Progress | Built (A–C) `/disp-progress` | A linear or circular progress indicator. | ng-primitives progress | — | P1 | Track −2, fill ruby; indeterminate shimmer. |
| Meter | Built (A–B) `/disp-meter` | A gauge for a known range, such as quota used. | ng-primitives meter | — | P1 | Thresholds change fill color. |
| Code block | Built (A–C) `/data-code` | Highlighted code with copy button and file name tab. | Custom (Shiki or existing highlighter) | sketch diff panel | P1 | File name tab joins the block with an inverted corner. Layer −2. |
| Diff view | Built (A–B) `/data-diff` | Added and removed lines with gutters. | Custom | sketch `.diff` | P2 | Shares code block styles. |
| Timeline | Built (A–C) `/data-timeline` | A vertical list of dated events. | Custom | Linear activity | P2 | Connector line, entrance stagger. |
| Key-value inline | Built twice (A–C each) `/disp-meta`, `/data-meta` | Inline metadata like "Updated 2h ago · main". | Custom | — | P1 | Relative time pipe. |
| Sparkline | Built (A–C) `/data-sparkline` | A tiny inline trend chart. | Custom (SVG) | — | P2 | Draw-in path scales with speed. |

## Layout and surfaces

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Surface | Built (A–C) `/lay-surface` | A box that takes a layer (−2 to +2) and shape. | Custom | sketch `.lt` | P0 | The generic wrapper; most components compose it. |
| Card | Built (A–C) `/lay-card` | A 20px-corner panel with header, body and footer slots. | Custom | sketch `.stage` | P0 | Layer 0 or +1. Hover lift variant for clickable cards. |
| Notch card | Built (A–C) `/lay-notch-card` | A card with its corner cut around a corner button. | Custom | sketch `.notch-card` | P1 | `notch` kind; button sits in the notch with an even gap. |
| Well | Built `/lay-surface` | A sunken area for grouped controls or empty drop targets. | Custom | sketch `.tray` | P1 | Layer −2. |
| Stack, cluster, grid | Built `/lay-stack` | Layout primitives for vertical, wrapping and grid spacing. | Custom | — | P0 | Spacing from tokens; density knob scales gaps. |
| Separator | Built (A–C) `/lay-separator` | A horizontal or vertical divider. | ng-primitives separator | — | P1 | Use rarely; spacing first. |
| Scroll area | Built (A–C) `/lay-scroll-area` | A scroll container with subtle scrollbars that show while scrolling. | Custom | repo commit `ab34397` | P1 | Reuse the portfolio's current scrollbar behavior. Edge fade with progressive blur option. |
| Bento grid | Built (A–B) `/lay-bento` | A grid of cards with mixed spans. | Custom | — | P1 | Portfolio project grid. Cards can notch into neighbors. |
| Aspect frame | Built (A–C) `/lay-aspect-frame` | Holds media at a fixed ratio with corner shape. | Custom | `cover:` 7:5 covers | P1 | Clips media to the G2 path. |
| Split pane | Built (A–C) `/ext-split-pane` | Two panes with a draggable divider. | Custom (ng-primitives resize) | — | P2 | Divider handle is a −1 pill. |
| Section | Built (A–B) `/lay-section` | A page section with heading, description and content. | Custom | sketch `.sec-head` | P1 | Type and spacing only. |

## Feedback and status

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Toast | Built (A–C) `/fb-toast` | One notification with icon, title, body and action. | ng-primitives toast | Sonner, sketch `.toast` | P0 | Shown by the toaster. `badge-notch` shape. |
| Banner | Built (A–C) `/fb-banner` | A full-width message at the top of a page or panel. | Custom | — | P1 | Info, success, warning, danger. Dismiss collapses height. |
| Inline alert | Built (A–C) `/fb-alert` | A message box inside content. | Custom | — | P1 | Layer −1 with a colored icon; no colored border. |
| Spinner | Built (A–C) `/fb-spinner` | A small loading indicator. | Custom | — | P0 | Used inside buttons and fields. Respects Instant (static dots). |
| Skeleton | Built (A–B) `/fb-skeleton` | Placeholder shapes while content loads. | Custom | — | P1 | Shimmer slows to static at Instant. Matches final shape radii. |
| Status dot | Built (A–C) `/fb-status-dot` | A colored dot for online, building, failed and similar states. | Custom | Vercel deploy status | P1 | Pulse for "in progress". |
| Empty state block | Built (A–C) `/fb-empty-state` | Icon, one line and one action for an empty list. | Custom | Linear empty views | P1 | See page-level empty state for full pages. |

## Media and showcase

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Image | Built (A–C) `/media-image` | An image with blur-up placeholder and shaped corners. | Custom | — | P1 | Uses aspect frame. |
| Video player | Built (A–B) `/media-video` | A video with minimal controls and poster. | Custom | — | P2 | Controls on a +2 pill; showcase recordings. |
| Device mockup | Built (A–C) `/media-device` | Phone, laptop and browser frames around media. | Custom | Cult UI device mockups (MIT) | P1 | Portfolio already has laptop media; reuse its sizing. |
| Carousel | Built (A–C) `/media-carousel` | A swipeable row of slides with snap and controls. | Embla carousel (vanilla) | Animate UI carousel (reimplement) | P1 | Project covers. Controls +1 icon buttons. |
| Lightbox | Built (A–C) `/media-lightbox` | Opens an image full-screen from its thumbnail. | ng-primitives dialog + layout transition | Motion Primitives morphing dialog | P2 | Depends on FLIP effect. |
| Compare slider | Built (A–C) `/media-compare` | Drag a handle to compare before and after images. | Custom (ng-primitives slider) | — | P2 | Handle is a +1 pill. |
| Marquee | Built (A–C) `/media-marquee` | A looping row of logos or items. | Custom | — | P2 | Pauses on hover; static at Instant. |
| Showcase frame | Built (A–C) `/media-showcase-frame` | A stage that shows a live component with a code tab. | Custom | sketch `.stage` + tabs | P1 | Used by the library docs. Joined tabs between preview and code. |

## AI

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Prompt composer | Built (A–C) `/ai-composer` | A growing text box with attachments, model picker and send. | ng-primitives ai (prompt composer) | — | P1 | Layer +1 on a −2 tray. Send button in a notch at the corner. |
| Message thread | Built (A–B) `/ai-message`, full demo `/ai-chat` | A scrolling list of messages that sticks to the bottom while streaming. | ng-primitives ai (thread) | — | P1 | Uses virtual list for long threads. |
| Message | Built (A–C) `/ai-message` | One user or assistant message with actions on hover. | Custom | — | P1 | User bubble +1; assistant on 0. Action bar appears on hover. |
| Streaming text | Built (A–C) `/ai-streaming` | Text that reveals smoothly as tokens arrive. | Custom | — | P1 | Fades in by word; no caret jump. |
| Reasoning block | Built (A–C, plus tool call A–C) `/ai-reasoning` | A collapsible "thinking" or tool-call section. | ng-primitives collapsible | — | P2 | Shimmer label while running. |
| Suggestion chips | Built (A–C) `/ai-suggestions` | Starter prompts below the composer. | Custom | — | P2 | Chips stagger in. |

## Effects

Directives that add motion to any element. All read the motion service and do nothing at Instant.

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Sliding number | Built (A–C) `/fx-sliding-number` | Digits roll to a new value, column by column. | Custom | sketch `slidingNumber`, Motion Primitives sliding number | P0 | Already in the sketch; used by stat card, badge, number field. |
| Number flow | Built (A–C) `/show2-number-flow` | Animated number formatting with locale, units and sign changes. | NumberFlow (MIT) or Custom | NumberFlow | P2 | Decide: wrap `number-flow` web component or extend sliding number. |
| Text loop | Built (A–C) `/fx-text-loop` | Cycles through a list of words in place. | Custom | Motion Primitives text loop | P1 | Sketch hero `.loop`. Width animates between words. |
| Text shimmer | Built (A–C) `/fx-text-shimmer` | A light sweep across text for loading labels. | Custom | Motion Primitives text shimmer | P1 | Used by reasoning block and AI "thinking". |
| Text reveal | Built (C–D) `/fx-text-scramble` | Splits text into words or lines and reveals them in sequence. | Custom | Motion Primitives text effect | P2 | Screen readers read the whole string. |
| Text scramble | Built (A–B) `/fx-text-scramble` | Characters scramble before settling on the final text. | Custom | Motion Primitives text scramble | P2 | — |
| Animate height | Built (A–C) `/fx-animate-height` | Animates an element's height when its content changes. | Custom | — | P0 | Used by collapsible, form errors, banners, toasts. |
| Layout transition | Built (A–C) `/fx-layout` | FLIP animation when an element moves or resizes. | Custom | Motion layout animations | P1 | Base for morphing popover, morphing dialog, chip lists, lightbox. Shape engine must re-path per frame or scale. |
| Content swap | Built (A–C) `/fx-content-swap` | Cross-fades or slides between two states of the same slot. | Custom | — | P1 | Icon morphs (copy → check), tab panels, button labels. |
| In view | Built (A–C) `/fx-in-view` | Runs an entrance when the element scrolls into view. | Custom (IntersectionObserver) | Motion Primitives in-view | P1 | Fade + rise by default; runs once. |
| Stagger | Built `/fx-in-view` | Delays children's entrances in sequence. | Custom | — | P1 | Pairs with in view. |
| Tilt | Built (A–C, shared) `/fx-pointer` | Tilts a card toward the pointer in 3D. | Custom | Motion Primitives tilt | P2 | Project cards; off on touch. |
| Spotlight | Built (A–C, shared) `/fx-pointer` | A soft light that follows the pointer over a surface. | Custom | Motion Primitives spotlight | P2 | Uses `--s-hl` so it works in both themes. |
| Magnetic | Built `/fx-pointer` | Pulls an element toward the pointer when close. | Custom | Motion Primitives magnetic | P2 | Used by dock. |
| Progressive blur | Built (A–B) `/fx-progressive-blur` | A blur that grows toward an edge. | Custom | Motion Primitives progressive blur | P2 | Scroll-area edges, top bar. |
| Cursor | Built (A–C, plus trail A–C) `/show2-cursor` | A custom cursor or follower that reacts to targets. | Custom | Animate UI cursor (reimplement) | P2 | Portfolio only; off on touch. |
| Motion grid | Built (A–C) `/show2-motion-grid` | A grid of cells that animate in patterns. | Custom | Animate UI motion grid (reimplement) | P2 | Loading or hero decoration. |

## Page-level patterns

| Component | Status | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|---|
| Command menu | Built (A–C) `/pat-command-menu` | A ⌘K palette that searches actions and pages, with groups and nested pages. | ng-primitives combobox + dialog + CDK a11y (ActiveDescendantKeyManager) | cmdk (port command-score), Raycast | P1 | Layer +2. Sliding highlight; page change animates height. Needs hotkey service and virtual list. |
| Settings section | Built (A–C) `/pat-settings` | A titled group of settings rows. | Custom | Linear settings | P1 | Section on 0, rows on +1 card. |
| Settings row | Built `/pat-settings` | Label, description and one control on the right. | Custom | Linear settings | P1 | Takes switch, select, segmented control or button in a slot. |
| Page header | Built (A–C) `/pat-page-header` | Title, description, primary action and overflow menu. | Custom | Linear | P1 | One primary action per screen. |
| Empty state | Built (A–C) `/pat-empty-state` | A full-page or panel empty view with one action. | Custom | Linear, Notion | P1 | Illustration slot uses the pixel-art dither style. |
| Error state | Built (A–C) `/pat-error-state` | A failed-load view with retry. | Custom | — | P1 | Same layout as empty state. |
| Not found page | Built (A–C) `/pat-not-found` | The 404 page. | Custom | — | P2 | Reuses error state. |
| Onboarding checklist | Built (A–C) `/pat-onboarding` | A list of first-use steps with progress. | Custom | Linear onboarding | P2 | Ties into the Powerbar first-use flags. |
| Auth form | Built (A–C) `/pat-auth` | Sign-in and sign-up layouts with OTP step. | Custom | — | P2 | Composes form field, OTP input, button. |
| Theme and motion settings | Built (A–C) `/pat-appearance` | Controls for theme, font and motion speed. | Custom | sketch control bar | P1 | Dogfoods segmented control and the motion service. |

## Added during the night run

Built on 2026-11-20 but not in the list above. Same columns, with the selector in place of a base.

### Signature components

| Component | Status | What it is | Selector | Notes |
|---|---|---|---|---|
| Smooth caret | Built (A–C) `/sig-caret` | A text caret that glides between positions. | `input[ruSmoothCaret]` | A glide, B smear, C caret grows into the selection. |
| Hover roster | Built (A–C) `/sig-roster` | An avatar row that shows the hot person's name with a letter roll. | `ru-roster`, `ru-letter-roll` | Uses the hover zone, so there is no dead zone between avatars. |
| Expand gallery | Built (A–C) `/sig-gallery` | A row of image strips; the one under the pointer widens. | `ru-expand-gallery` | A notched action, B fisheye, C focus and blur. |
| Amount field | Built (A–C) `/sig-amount` | A currency converter with a swap button. | `ru-amount-field`, `[ruAutoFit]` | `ruAutoFit` shrinks the amount's font to fit. |
| Pinch-off player | Built (A–C) `/sig-player` | A play button that pinches off into a progress bar. | `ru-pinch-player` | The neck is a concave join from the shape engine. |
| Split accordion | Built (A–C) `/sig-accordion` | An accordion whose open item breaks away from the rest. | `ru-split-accordion` | Competes with the plain accordion at `/disp-accordion`. |
| Shape clip | Built, no own page | Clips an element to its G2 shape path. | `[ruShapeClip]` | Used by the pixel and showpiece pages. |

### Dot matrix

| Component | Status | What it is | Selector | Notes |
|---|---|---|---|---|
| Dot matrix | Built (A–D) `/dot-matrix` | An LED grid that morphs between frames. | `ru-dot-matrix` | Versions differ by stagger order. Base for everything below. |
| Dot text | Built (A–C) `/dot-text` | Text in a 5×7 or 3×5 dot font. | `ru-dot-text` | |
| Dot loaders | Built (A–E) `/dot-loaders` | Looping loaders on the dot grid. | `ru-dot-loader` | Orbit, scan, pulse, snake, rain. |
| Dot progress | Built (A–C) `/dot-progress` | Bar, ring and percent readout in dots. | `ru-dot-bar`, `ru-dot-ring`, `ru-dot-percent` | |
| Dot chart | Built (A–C) `/dot-chart` | A column chart in dots with keyboard focus. | `ru-dot-chart` | |
| Pixel icons | Built (A–C) `/dot-icons` | 20 dot icons that morph into each other. | `ru-dot-icon` | |
| Glyph widgets | Built (A–C) `/dot-glyphs` | Countdown and battery glyphs. | `ru-dot-countdown`, `ru-dot-battery` | |

### Pixel effects

| Component | Status | What it is | Selector | Notes |
|---|---|---|---|---|
| Dither | Built (A–C) `/pixel-dither` | Dithers an image or video to a token palette. | `[ruDither]` | Six algorithms; trigger on view, hover or scroll. |
| ASCII | Built (A–C) `/pixel-ascii` | Renders an image or video as ASCII. | `[ruAscii]` | Optional pointer ripple. |
| ASCII art | Built (A–C) `/pixel-ascii-art` | Generated ASCII patterns: torus, noise, wave. | `ru-ascii-art` | |
| Shaders | Built (A–C) `/pixel-shader` | Pixelate, halftone and CRT in WebGL. | `[ruPixelFx]` | |
| ASCII drawing | Built, no own page | A static ASCII illustration. | `ru-ascii-drawing` | Used by the empty, error and not-found patterns. |

### Showpieces

| Component | Status | What it is | Selector | Notes |
|---|---|---|---|---|
| Preloaders | Built (three groups, A–C each) `/show2-preloaders` | Intro screens: words, counter and pixel dissolve. | `ru-words-preloader`, `ru-counter-preloader`, `ru-pixel-preloader` | |
| Cursor trail | Built (A–C) `/show2-cursor` | Photos, icon chips or stamps that trail the pointer. | `ru-cursor-trail` | |
| Waveform | Built, no own page | Animated audio bars. | `ru-waveform` | Part of the dynamic island. |

### Smaller pieces

| Component | Status | What it is | Selector | Notes |
|---|---|---|---|---|
| Icon state | Built `/icons` | An icon that morphs between idle, busy, done and error, with reactions. | `ru-icon-state` | |
| Inline select | Built `/pick-select` (version B) | A select that expands in place instead of floating. | `ru-inline-select` | |
| Range slider | Built `/choice-slider` | A two-thumb slider. | `ru-range-slider` | |
| Card deck | Built `/media-carousel` (version C) | A fanning stack of cards. | `ru-deck` | |
| Tool call | Built (A–C) `/ai-reasoning` | A tool-call row with running, done and error states. | `ru-tool-call` | |
| Attachment | Built `/ai-composer` | A removable file chip in the composer. | `ru-attachment` | |
| Code frame | Built, used by code block | The tab or notch frame around code. | `ru-code-frame` | |
| Segments | Built, used by time and date fields | Segmented numeric input. | `ru-segments` | |
| Relative time pipe | Built `/disp-meta`, `/data-meta` | "2h ago" that ticks. | `ruRelativeTime` | |
| Hover zone | Built `/interactions` | Keeps the nearest item hot in a group. | `[ruHoverZone]` | Motion rule 5. |
| Showcase home and picks | Built `/`, `/picks` | Home page and the version picker with markdown export. | showcase only | |

## Open questions

1. **Overlay engine.** ng-primitives positions with Floating UI; CDK overlay has its own. Use one
   for everything, or let each component use its base's engine?
2. **Animation engine.** CSS `linear()` springs and WAAPI only, or add Motion's vanilla
   `animate()` (MIT) for layout transitions and gestures?
3. **Card paint.** The sketch's `s1` paint sits between 0 and +1. Fold it into +1, or make it a
   named "card" variant of +1?
4. **Status colors.** The sketch has gray and ruby only. Add success, warning, info and danger
   scales, and make sure danger is distinct from the ruby brand.
5. **Shape engine cost.** One SVG and ResizeObserver per element is fine for controls, but not for
   table cells or virtual list rows. Plain `border-radius` there, or a shared observer?
6. **Shape engine and SSR.** If the app uses SSR, shaped elements render without a surface until
   hydration. Ship a CSS `border-radius` + `box-shadow` fallback that matches the layer?
7. **Icon set.** The sketch uses a hand-made sprite. Adopt Lucide (ISC) or keep custom icons?
8. **Instant speed.** Confirm that speed 0 and `prefers-reduced-motion` behave the same, and that
   Instant still allows opacity fades for state clarity.
9. **Package location.** A library project inside this repo (`projects/ui`) or a separate repo?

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
