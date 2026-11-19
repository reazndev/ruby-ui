# Component inventory, v1

The v1 list for the Angular + SCSS library. ng-primitives and the Angular CDK give behavior and
accessibility; we write the visuals and motion. The look comes from the sketch in
`sketch/` (see `docs/sketch.md`): Linear's cool neutrals, ruby `#a50f18`, five elevation layers, pill
controls, 20px cards, G2 corners from our SVG shape engine, inverted corners, and one global
motion speed.

**Layers** used in the Notes column: −2 well, −1 field, 0 ground, +1 raised, +2 float.
**Priority:** P0 = others build on it, P1 = v1, P2 = nice for v1.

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

| Component | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|
| Design tokens | SCSS maps that emit color, type, radius, spacing and layer CSS variables. | Custom | sketch `base.css`, `palette.*.css`, `layers.js` | P0 | Gray, ruby and status scales; radius `--r` (pill) and `--r-card` (20px). Needs status colors (see open questions). |
| Theme service | Sets light, dark or system on `<html data-theme>` and stores the choice. | Custom | sketch `initGlobalControls` | P0 | Signal for current theme. No layout shift between themes. |
| Elevation layer directive | `[ruLayer]` sets the `--s-*` paint bundle for a layer from −2 to +2. | Custom | sketch `shape.css` layer rules | P0 | Also exposes hover and pressed paint. Sketch has an extra card paint `s1`; decide if it is layer +1 or its own. |
| Shape directive | `[ruShape]` draws the element's surface as an SVG path with G2 corners. | Custom | sketch `shape.js` (figma-squircle algorithm, MIT) | P0 | Reads `border-radius` and `--smooth`; one ResizeObserver per element. All paint stays in CSS. |
| Shape kind registry | Lets a component register a geometry kind (points + radii) for the shape engine. | Custom | sketch `Shape.kinds` | P0 | Kinds ship as tree-shakable functions, not globals. |
| Inverted corner kinds | Built-in kinds: `notch` (card cut around a corner button), `tabs` (panel joined to tab), `badge-notch` (cut around an icon). | Custom | sketch `shape.js`, `variants/toast.shape.js` | P0 | The signature shape. Later kinds: edge tab, inner cutout, speech tail. |
| Motion service | Holds the global speed (Instant + 5 speeds), maps reduced motion to Instant, and exposes `ms()` and the spring easing. | Custom | sketch `--speed`, `springEasing()` | P0 | CSS `linear()` spring with a fallback ease. One signal, read by every effect. |
| Interaction states | Hover, press and focus-visible attributes on any element. | ng-primitives interactions | sketch button lift/press | P0 | Drives `:hover` lift and press sink on shaped elements; touch-safe press. |
| Focus ring | A shared focus outline that follows the shaped outline. | ng-primitives interactions (focus) | sketch `:focus-visible` | P0 | Pills and notches need the ring drawn by the shape engine, not `outline`. |
| Icon | 16px stroke icon from a sprite, sized by font. | Custom | sketch `.ic`, `sprite.html` | P0 | Stroke 1.5, `currentColor`. Pick one icon set (open question). |
| Overlay host | One portal and positioning layer for all floating UI, with a z-index scale. | ng-primitives portal + CDK overlay | — | P0 | Pick one positioning engine for both libraries (open question). |
| Sliding indicator | A thumb that springs to the active item's box; shared by segmented control, tabs, nav, toggle group, action bar tooltip. | Custom | sketch `placeThumb`, `placeTabIndicator` | P0 | Snaps without animation on first layout and resize. |
| Kbd | A key hint chip, for shortcuts in menus, tooltips and fields. | Custom | sketch `kbd` | P1 | Layer −1. Shows ⌘ or Ctrl by platform. |
| Hotkey service | Registers keyboard shortcuts with scopes so overlays can take priority. | Custom | Linear, Raycast | P1 | Feeds Kbd labels, command menu and action bar. |
| Live announcer | Polite and assertive screen reader announcements. | CDK a11y (LiveAnnouncer) | — | P1 | Used by toasts, sliding number, async buttons. |
| Breakpoints | Signals for viewport size and pointer type. | CDK layout | — | P1 | Drives drawer vs popover and dialog vs sheet on mobile. |
| Scroll lock | Locks page scroll under modal overlays without layout shift. | CDK overlay (block scroll strategy) | — | P1 | Keep scrollbar gutter stable. |

## Actions

| Component | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|
| Button | Primary, secondary, ghost and danger buttons in sm, md and lg. | ng-primitives button | sketch `.btn` | P0 | Primary uses the ruby paint; secondary +1; ghost has hover fill only. Pill shape. Loading state swaps label for spinner without width change. |
| Icon button | A square or round button with only an icon and an accessible label. | ng-primitives button | sketch `.ibtn` | P0 | Requires `aria-label`; pairs with tooltip. |
| Split button | A primary action joined to a menu toggle. | ng-primitives button + menu | sketch `.split` | P1 | Inner seam could use a small concave join. |
| Button group | Buttons joined into one pill with shared outer corners. | Custom | Linear toolbar groups | P1 | Shape engine draws one outline for the group. |
| Toggle button | A button that stays pressed. | ng-primitives toggle | sketch `.chip[aria-pressed]` | P1 | Off = ghost, on = +1. |
| Copy button | Copies text and morphs its icon to a check. | CDK clipboard | Animate UI copy button (reimplement) | P1 | Uses icon cross-fade effect. |
| Action bar | A tray of actions with one tooltip that slides between buttons. | ng-primitives toolbar + tooltip | sketch `.actionbar`, `initTip` | P1 | Tray on −2, buttons on +1 or ghost. Roving focus. |
| Toolbar | A row of grouped controls with arrow-key focus. | ng-primitives toolbar | Figma toolbar | P1 | Base for action bar and editor bars. |
| Link | An inline or standalone text link with an underline on hover. | Custom | Linear | P1 | External-link icon option. |
| Hold-to-confirm button | A destructive button that fills while held and fires on release. | ng-primitives button (press) | Emil Kowalski hold-to-delete | P2 | Fill duration scales with motion speed; Instant falls back to a confirm dialog. |
| Floating action button | A floating primary button for compose on mobile. | ng-primitives button | X compose button | P2 | Layer +2; hides on scroll down. |

## Form controls

| Component | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|
| Form field | Label, control, help text and error message wired together. | ng-primitives form-field | sketch `.fieldset` | P0 | Error text animates height. Works with signal forms and reactive forms. |
| Text input | A single-line text field with optional leading icon and trailing slot. | ng-primitives input | sketch `.field` | P0 | Layer −1. Focus ring follows the pill. |
| Textarea | A multi-line field that grows with content. | ng-primitives textarea | — | P1 | Layer −1; 20px corners, not pill. Auto-height uses the animate-height effect. |
| Search field | A search input with clear button and shortcut hint. | ng-primitives search | sketch search field with `⌘K` | P1 | Clear button fades in when there is text. |
| Password field | A password input with a show/hide toggle. | ng-primitives password | — | P1 | Eye icon morph. |
| Number field | A numeric input with step buttons and keyboard stepping. | ng-primitives number-field | NumberFlow (digits roll) | P1 | Step buttons can sit in an inverted-corner pocket at the field's end. |
| OTP input | Separate boxes for a one-time code with paste support. | ng-primitives input-otp | — | P1 | Each cell layer −1; filled cell pops with spring. |
| Checkbox | A checkbox with an animated check stroke and indeterminate state. | ng-primitives checkbox | — | P0 | Checked = ruby paint. Path draw scales with speed. |
| Radio group | A set of radios with roving focus. | ng-primitives radio | — | P1 | Dot springs in. Card variant uses +1 cards. |
| Switch | An on/off toggle with a sliding knob. | ng-primitives switch | sketch `.switch` | P0 | Track −1, knob +1, on = ruby. Knob stretches on press. |
| Segmented control | Pick one of a few options with a sliding thumb. | ng-primitives toggle-group (single) | sketch `.seg` | P0 | Track −1, thumb +1. Uses the sliding indicator. |
| Toggle group | Pick several options from a row of toggles. | ng-primitives toggle-group | — | P1 | Shares segmented control styles. |
| Slider | A single or range slider with a value tooltip. | ng-primitives slider | — | P1 | Track −2, fill ruby, thumb +1. Thumb grows on press. |
| Rating | A star or custom-icon rating input. | ng-primitives rating | — | P2 | Hover preview, pop on select. |
| File upload | A dropzone and file list with progress. | ng-primitives file-upload | — | P1 | Dropzone is a −2 well; drag-over raises to −1 with a dashed shaped ring. |
| Fieldset | Groups related fields under a legend with spacing rules. | Custom | — | P1 | No border; spacing and type only. |
| Tag input | A field that turns entries into removable chips. | ng-primitives combobox | Linear labels | P2 | Chips animate in and out with layout transition. |

## Pickers

| Component | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|
| Listbox | A selectable list with keyboard navigation; base for select and combobox. | ng-primitives listbox | sketch `.menu` items | P0 | Highlight is a sliding indicator, not per-item fill. |
| Select | A button that opens a list to pick one value. | ng-primitives select | Linear select | P1 | Trigger +1 pill, panel +2. Panel scales from the trigger. |
| Combobox | A text field with a filtered list of suggestions. | ng-primitives combobox | cmdk filtering | P1 | Uses command-score for ranking. |
| Multi-select | A combobox that picks several values shown as chips. | ng-primitives combobox | Linear labels | P1 | Depends on chip and tag input. |
| Calendar | A month grid for picking dates. | ng-primitives date-picker | — | P1 | Month change slides; selected day ruby. |
| Date picker | A field that opens a calendar in a popover. | ng-primitives date-picker | — | P1 | Natural-language input ("next fri") is P2. |
| Date range picker | Picks a start and end date with a range band. | ng-primitives date-picker (range) | — | P1 | Range band uses concave joins at the ends. |
| Time field | Segmented hour and minute input. | Custom (ng-primitives input + roving-focus) | — | P2 | Same segment model as date field. |
| Color picker | Area, hue slider, swatches and hex field in one popover. | ng-primitives color (area, wheel, slider, swatches, field, picker) | Figma color picker | P2 | Used by the theme playground; checkerboard for alpha. |

## Overlays and floating

| Component | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|
| Popover | A floating panel anchored to a trigger. | ng-primitives popover | — | P0 | Layer +2. Scales from the anchor side with spring. Optional arrow drawn as a convex bump by the shape engine. |
| Tooltip | A short dark label on hover or focus, with shortcut hint. | ng-primitives tooltip | sketch `.tip` | P0 | Inverted paint (gray-1000). Delay group so moving between triggers is instant. |
| Menu | A dropdown list of actions with submenus, icons and shortcuts. | ng-primitives menu | sketch `.menu` | P0 | Layer +2. Sliding highlight. Submenu opens on hover intent. |
| Context menu | A menu opened by right-click or long press. | ng-primitives context-menu | — | P1 | Shares menu styles. |
| Dialog | A modal panel with focus trap and backdrop. | ng-primitives dialog | — | P1 | Layer +2, 20px corners. Enters with scale + fade; backdrop blur. |
| Alert dialog | A dialog that asks to confirm a risky action. | ng-primitives dialog (role alertdialog) | — | P1 | Primary action on the right; danger variant. |
| Drawer | A bottom or side sheet that follows the finger and snaps. | ng-primitives dialog + custom drag | Vaul (reimplement drag and snap points) | P1 | Mobile replacement for dialog and popover. Handle is a −1 pill. |
| Hover card | A preview card shown on hover over a link or avatar. | ng-primitives preview-card | — | P2 | Layer +2. |
| Morphing popover | A trigger that grows into its popover. | ng-primitives popover + layout transition | Motion Primitives morphing popover | P2 | Depends on FLIP effect and shape engine animating radius. |
| Morphing dialog | A card that expands into a full dialog. | ng-primitives dialog + layout transition | Motion Primitives morphing dialog | P2 | Used by project showcase. |
| Toaster | A stack of toasts that expands on hover and dismisses by swipe. | ng-primitives toast | Sonner (MIT), sketch `toaster` | P0 | Toast shape uses `badge-notch` around the icon. Layer +2. |
| Dynamic island | A pill at the top that morphs to show status or progress. | Custom | Cult UI dynamic island | P2 | Showcase piece; depends on morph and shape radius animation. |

## Navigation

| Component | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|
| Tabs (joined) | Tabs where the active tab melts into its panel. | ng-primitives tabs | sketch `.tabs-wrap` | P1 | Signature inverted corner (`tabs` kind). Panel content cross-fades. |
| Tabs (pill and underline) | Lighter tab styles with a sliding indicator. | ng-primitives tabs | Linear, Vercel | P1 | Uses sliding indicator. |
| Navigation menu | A top nav with dropdown panels that slide between items. | ng-primitives navigation-menu | Stripe/Radix nav menu | P1 | One panel that resizes and slides between triggers. |
| Sidebar | A collapsible app sidebar with sections and active item. | Custom (ng-primitives roving-focus + collapsible) | Linear sidebar | P1 | Active item +1 with a concave join to the content edge (optional). |
| Top bar | A sticky header with blur that hides on scroll down. | Custom | sketch `.bar`, X top bar | P1 | Uses scroll direction signal. |
| Breadcrumbs | The path to the current page with overflow menu. | ng-primitives breadcrumbs | — | P1 | Collapsed middle goes into a menu. |
| Pagination | Page numbers with previous and next. | ng-primitives pagination | — | P1 | Active page uses sliding indicator. |
| Stepper | Steps of a multi-step flow with progress. | CDK stepper | — | P1 | Connector line fills with spring. |
| Table of contents | In-page section links that track scroll. | Custom (IntersectionObserver) | — | P2 | Indicator slides along the list. |
| Dock | A row of app icons that magnify near the cursor. | Custom | Cult UI dock | P2 | Depends on magnetic/proximity effect. Layer +2 tray. |
| Mobile tab bar | A bottom bar with 3–5 destinations. | ng-primitives tabs | X, iOS tab bar | P2 | Active pill slides. |

## Disclosure and lists

| Component | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|
| Collapsible | Shows and hides content with animated height. | ng-primitives collapsible | — | P0 | Base for accordion, sidebar sections, reasoning blocks. |
| Accordion | A stack of collapsibles where one or several can be open. | ng-primitives accordion | — | P1 | Chevron rotates with spring. |
| List | A vertical list of rows with leading, title, meta and trailing slots. | Custom | Linear issue rows | P1 | Rows have hover fill; selected row +1. |
| Selectable list | A list with keyboard selection and multi-select. | ng-primitives listbox | Linear | P1 | Shift-click range selection. |
| Tree | Nested expandable items. | CDK tree | VS Code explorer | P2 | Indent guides; expand uses collapsible. |
| Virtual list | A list that renders only visible rows. | CDK scrolling | — | P1 | Needed for command menu and long tables. Shape engine must skip or batch here. |
| Sortable list | Reorder items by dragging, with keyboard support. | CDK drag-drop | — | P2 | Dragged item lifts to +2 with a spring settle. |
| Description list | Label and value pairs in a grid. | Custom | — | P1 | Used in settings and details panels. |

## Data display

| Component | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|
| Table | A data table with sticky header, sorting and row selection. | CDK table | sketch `.tbl` | P1 | Tabular numbers; row lines from `--row-line`. Sits on 0 or inside a panel. |
| Badge | A small count or status label. | Custom | — | P1 | Numbers use sliding number. Status colors needed. |
| Chip | A compact label, filter or removable tag. | ng-primitives toggle (filter) / Custom | sketch `.chip` | P1 | Pill; removable variant animates out. |
| Avatar | A user image with initials fallback and status dot. | ng-primitives avatar | — | P1 | Status dot sits in a `badge-notch` style cutout. |
| Avatar group | Overlapping avatars with a "+n" count. | ng-primitives avatar | — | P2 | Each avatar cut around its neighbor (inverted ring). |
| Stat card | A metric with label, value and trend. | Custom | sketch notch card | P1 | Value uses sliding number; optional notch around a corner action. |
| Progress | A linear or circular progress indicator. | ng-primitives progress | — | P1 | Track −2, fill ruby; indeterminate shimmer. |
| Meter | A gauge for a known range, such as quota used. | ng-primitives meter | — | P1 | Thresholds change fill color. |
| Code block | Highlighted code with copy button and file name tab. | Custom (Shiki or existing highlighter) | sketch diff panel | P1 | File name tab joins the block with an inverted corner. Layer −2. |
| Diff view | Added and removed lines with gutters. | Custom | sketch `.diff` | P2 | Shares code block styles. |
| Timeline | A vertical list of dated events. | Custom | Linear activity | P2 | Connector line, entrance stagger. |
| Key-value inline | Inline metadata like "Updated 2h ago · main". | Custom | — | P1 | Relative time pipe. |
| Sparkline | A tiny inline trend chart. | Custom (SVG) | — | P2 | Draw-in path scales with speed. |

## Layout and surfaces

| Component | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|
| Surface | A box that takes a layer (−2 to +2) and shape. | Custom | sketch `.lt` | P0 | The generic wrapper; most components compose it. |
| Card | A 20px-corner panel with header, body and footer slots. | Custom | sketch `.stage` | P0 | Layer 0 or +1. Hover lift variant for clickable cards. |
| Notch card | A card with its corner cut around a corner button. | Custom | sketch `.notch-card` | P1 | `notch` kind; button sits in the notch with an even gap. |
| Well | A sunken area for grouped controls or empty drop targets. | Custom | sketch `.tray` | P1 | Layer −2. |
| Stack, cluster, grid | Layout primitives for vertical, wrapping and grid spacing. | Custom | — | P0 | Spacing from tokens; density knob scales gaps. |
| Separator | A horizontal or vertical divider. | ng-primitives separator | — | P1 | Use rarely; spacing first. |
| Scroll area | A scroll container with subtle scrollbars that show while scrolling. | Custom | repo commit `ab34397` | P1 | Reuse the portfolio's current scrollbar behavior. Edge fade with progressive blur option. |
| Bento grid | A grid of cards with mixed spans. | Custom | — | P1 | Portfolio project grid. Cards can notch into neighbors. |
| Aspect frame | Holds media at a fixed ratio with corner shape. | Custom | `cover:` 7:5 covers | P1 | Clips media to the G2 path. |
| Split pane | Two panes with a draggable divider. | Custom (ng-primitives resize) | — | P2 | Divider handle is a −1 pill. |
| Section | A page section with heading, description and content. | Custom | sketch `.sec-head` | P1 | Type and spacing only. |

## Feedback and status

| Component | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|
| Toast | One notification with icon, title, body and action. | ng-primitives toast | Sonner, sketch `.toast` | P0 | Shown by the toaster. `badge-notch` shape. |
| Banner | A full-width message at the top of a page or panel. | Custom | — | P1 | Info, success, warning, danger. Dismiss collapses height. |
| Inline alert | A message box inside content. | Custom | — | P1 | Layer −1 with a colored icon; no colored border. |
| Spinner | A small loading indicator. | Custom | — | P0 | Used inside buttons and fields. Respects Instant (static dots). |
| Skeleton | Placeholder shapes while content loads. | Custom | — | P1 | Shimmer slows to static at Instant. Matches final shape radii. |
| Status dot | A colored dot for online, building, failed and similar states. | Custom | Vercel deploy status | P1 | Pulse for "in progress". |
| Empty state block | Icon, one line and one action for an empty list. | Custom | Linear empty views | P1 | See page-level empty state for full pages. |

## Media and showcase

| Component | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|
| Image | An image with blur-up placeholder and shaped corners. | Custom | — | P1 | Uses aspect frame. |
| Video player | A video with minimal controls and poster. | Custom | — | P2 | Controls on a +2 pill; showcase recordings. |
| Device mockup | Phone, laptop and browser frames around media. | Custom | Cult UI device mockups (MIT) | P1 | Portfolio already has laptop media; reuse its sizing. |
| Carousel | A swipeable row of slides with snap and controls. | Embla carousel (vanilla) | Animate UI carousel (reimplement) | P1 | Project covers. Controls +1 icon buttons. |
| Lightbox | Opens an image full-screen from its thumbnail. | ng-primitives dialog + layout transition | Motion Primitives morphing dialog | P2 | Depends on FLIP effect. |
| Compare slider | Drag a handle to compare before and after images. | Custom (ng-primitives slider) | — | P2 | Handle is a +1 pill. |
| Marquee | A looping row of logos or items. | Custom | — | P2 | Pauses on hover; static at Instant. |
| Showcase frame | A stage that shows a live component with a code tab. | Custom | sketch `.stage` + tabs | P1 | Used by the library docs. Joined tabs between preview and code. |

## AI

| Component | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|
| Prompt composer | A growing text box with attachments, model picker and send. | ng-primitives ai (prompt composer) | — | P1 | Layer +1 on a −2 tray. Send button in a notch at the corner. |
| Message thread | A scrolling list of messages that sticks to the bottom while streaming. | ng-primitives ai (thread) | — | P1 | Uses virtual list for long threads. |
| Message | One user or assistant message with actions on hover. | Custom | — | P1 | User bubble +1; assistant on 0. Action bar appears on hover. |
| Streaming text | Text that reveals smoothly as tokens arrive. | Custom | — | P1 | Fades in by word; no caret jump. |
| Reasoning block | A collapsible "thinking" or tool-call section. | ng-primitives collapsible | — | P2 | Shimmer label while running. |
| Suggestion chips | Starter prompts below the composer. | Custom | — | P2 | Chips stagger in. |

## Effects

Directives that add motion to any element. All read the motion service and do nothing at Instant.

| Component | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|
| Sliding number | Digits roll to a new value, column by column. | Custom | sketch `slidingNumber`, Motion Primitives sliding number | P0 | Already in the sketch; used by stat card, badge, number field. |
| Number flow | Animated number formatting with locale, units and sign changes. | NumberFlow (MIT) or Custom | NumberFlow | P2 | Decide: wrap `number-flow` web component or extend sliding number. |
| Text loop | Cycles through a list of words in place. | Custom | Motion Primitives text loop | P1 | Sketch hero `.loop`. Width animates between words. |
| Text shimmer | A light sweep across text for loading labels. | Custom | Motion Primitives text shimmer | P1 | Used by reasoning block and AI "thinking". |
| Text reveal | Splits text into words or lines and reveals them in sequence. | Custom | Motion Primitives text effect | P2 | Screen readers read the whole string. |
| Text scramble | Characters scramble before settling on the final text. | Custom | Motion Primitives text scramble | P2 | — |
| Animate height | Animates an element's height when its content changes. | Custom | — | P0 | Used by collapsible, form errors, banners, toasts. |
| Layout transition | FLIP animation when an element moves or resizes. | Custom | Motion layout animations | P1 | Base for morphing popover, morphing dialog, chip lists, lightbox. Shape engine must re-path per frame or scale. |
| Content swap | Cross-fades or slides between two states of the same slot. | Custom | — | P1 | Icon morphs (copy → check), tab panels, button labels. |
| In view | Runs an entrance when the element scrolls into view. | Custom (IntersectionObserver) | Motion Primitives in-view | P1 | Fade + rise by default; runs once. |
| Stagger | Delays children's entrances in sequence. | Custom | — | P1 | Pairs with in view. |
| Tilt | Tilts a card toward the pointer in 3D. | Custom | Motion Primitives tilt | P2 | Project cards; off on touch. |
| Spotlight | A soft light that follows the pointer over a surface. | Custom | Motion Primitives spotlight | P2 | Uses `--s-hl` so it works in both themes. |
| Magnetic | Pulls an element toward the pointer when close. | Custom | Motion Primitives magnetic | P2 | Used by dock. |
| Progressive blur | A blur that grows toward an edge. | Custom | Motion Primitives progressive blur | P2 | Scroll-area edges, top bar. |
| Cursor | A custom cursor or follower that reacts to targets. | Custom | Animate UI cursor (reimplement) | P2 | Portfolio only; off on touch. |
| Motion grid | A grid of cells that animate in patterns. | Custom | Animate UI motion grid (reimplement) | P2 | Loading or hero decoration. |

## Page-level patterns

| Component | What it is | Base | Visual/motion reference | Priority | Notes |
|---|---|---|---|---|---|
| Command menu | A ⌘K palette that searches actions and pages, with groups and nested pages. | ng-primitives combobox + dialog + CDK a11y (ActiveDescendantKeyManager) | cmdk (port command-score), Raycast | P1 | Layer +2. Sliding highlight; page change animates height. Needs hotkey service and virtual list. |
| Settings section | A titled group of settings rows. | Custom | Linear settings | P1 | Section on 0, rows on +1 card. |
| Settings row | Label, description and one control on the right. | Custom | Linear settings | P1 | Takes switch, select, segmented control or button in a slot. |
| Page header | Title, description, primary action and overflow menu. | Custom | Linear | P1 | One primary action per screen. |
| Empty state | A full-page or panel empty view with one action. | Custom | Linear, Notion | P1 | Illustration slot uses the pixel-art dither style. |
| Error state | A failed-load view with retry. | Custom | — | P1 | Same layout as empty state. |
| Not found page | The 404 page. | Custom | — | P2 | Reuses error state. |
| Onboarding checklist | A list of first-use steps with progress. | Custom | Linear onboarding | P2 | Ties into the Powerbar first-use flags. |
| Auth form | Sign-in and sign-up layouts with OTP step. | Custom | — | P2 | Composes form field, OTP input, button. |
| Theme and motion settings | Controls for theme, font and motion speed. | Custom | sketch control bar | P1 | Dogfoods segmented control and the motion service. |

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
