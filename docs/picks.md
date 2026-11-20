# Version picks (2026-11-20)

**Status:** applied on 2026-11-20. Losing versions are deleted and kept versions are named options;
`components-v1.md` and `api.md` describe the result, and `/review` lists every request below. This
file stays as the record of what was picked and why.

The night run built 2–3 versions of every component. The user picked on 2026-11-20. This file is
the record: what stays, what is cut, and what must change. Version letters and labels are the ones
shown on each showcase page (`sc-version name label`).

## Rules for applying the picks

1. **Cut every version that is not listed under Keep.** Remove its code, styles, inputs, option
   values, shape kinds used only by it, and its showcase tile. No dead code, no commented code.
2. **One version kept:** remove the version-switch input (`look`, `variant`, a version class) and
   make the kept version the only behaviour. Keep inputs that set a real kind (button `primary`,
   `danger`), a size, or a state.
3. **Several versions kept:** they are now named options of one component. Rename letter values to
   words that say what the option is (`look="well"`, not `look="B"`). The default is the version
   marked **default**. Share everything the options have in common; an option is a small difference
   on a shared base, never a second copy of the component.
4. **Modular and tweakable.** Every kept difference is an `input()` or a CSS custom property a user
   can set per instance. Layout choices such as aside or stacked headings are inputs.
5. **Build components from components.** Before writing markup, look for a library piece that does
   it (button, icon button, field, list row, popover, sliding number, indicator, shape kinds).
   Replace copies with the shared piece.
6. **Fused design.** The user likes fused shapes (toggle group "Fused runs": adjacent items share
   one shape with concave joins). Use the foundation shape kinds for it (`groupShape`,
   `bridgeShape`, joins in `foundations/shape`). Apply it wherever adjacent raised or filled items
   sit next to each other and the result reads better. Requests below name the required places.
7. **Loading states** use the auto skeleton (request `R-skeleton`) by default once it has landed.
8. Showcase pages: keep `sc-versions` / `sc-version` only where several options are kept, with the
   option's real name as the label. A page with one version shows it in `sc-section` blocks with
   its states, sizes and settings.

## Requests

Each request has an id. The review page (`/review`) lists them so the user can check each one.

### Actions

| Group | Keep | Requests |
| --- | --- | --- |
| Button | B Pillow cap for the call to action, plus a quiet regular button | `R-button`: `primary` (and `danger`) use the pillow cap. The regular button (`secondary`, the default) is a plain neutral fill, dark in dark theme and light in light theme, that does not stand out. Cut the gradient cap look and the look classes. |
| Icon button | A Ghost square **default**, B as an option | `R-icon-button`: both stay, A is the default. |
| Button group | A Hairline seams | |
| Split button | A Hairline seam | |
| Toggle button | A Ghost to raised | |
| Copy button | A when it is only an icon, B Label swap when it has text | `R-copy`: the component picks the look from its content, no input needed. |
| Link | B Faint underline | |
| Toolbar | A Well tray | `R-toolbar-fuse`: buttons that sit next to each other are fused into one shape. |
| Action bar | A Sliding tooltip | |
| Hold to confirm | A Sweep fill | |
| Floating action button | B Folds to icon | |

### Form controls (choice)

| Group | Keep | Requests |
| --- | --- | --- |
| Checkbox | A Ruby fill | |
| Switch | B Icon knob | |
| Segmented control | A Sketch thumb | |
| Toggle group | B Fused runs | |
| Radio group | A Ruby dot | |
| Slider | B Value bar | `R-slider-number`: the number animates as it does in version A. `R-slider-range`: the two-thumb range slider shows each value in a tooltip while dragging, as A does. |
| Rating | B Pill meter | `R-rating-fuse`: the filled pills are fused into one shape. |

### Form controls (fields)

| Group | Keep | Requests |
| --- | --- | --- |
| Form field | A Stacked messages | |
| Text input | A Recessed well **default**, B | `R-input-b`: the user likes B's idea, but the layout looks odd once the label or text has moved. Rework B's filled and focused layout until it looks intended. |
| Textarea | A Growing well **default**, B | Both stay, they do different jobs. |
| Search field | A Well with ⌘K | |
| Password field | B Strength meter | |
| Number field | B Split ends **default** | `R-number-side`: add an option where both buttons sit together on the left or on the right, fused. |
| OTP input | A Separate cells | `R-otp-thumb`: add the sliding thumb from B to A. |
| File upload | A Well and rows **default**, B | |
| Fieldset | A Stacked | |
| Kbd | C Raised keycaps | |

### Pickers

| Group | Keep | Requests |
| --- | --- | --- |
| Listbox | B Raised thumb **default**, A | |
| Select | A Popover list | `R-select-search`: add an optional search box in the popover. |
| Combobox | C Bold matches | |
| Multi-select | A Chips inside **default**, C | |
| Calendar | A Ruby disc **default**, C | They do different jobs. |
| Calendar (Range) | B Pill band | |
| Date picker | B Pill presets **default**, A, C | `R-date-b`: fix B. The popover is too narrow, so the Sunday column is cut off, and the preset list shows a ruby outline on "Today". See `docs/picks/date-picker-b.png`. |
| Date range picker | B Preset ranges **default**, A | `R-range-design`: use the picked calendar designs (ruby disc, pill band) and apply the same fixes as `R-date-b`. |
| Time field | B Sliding thumb | `R-time-roll`: the numbers roll when they change (sliding number). |
| Color picker | A Swatch popover **default**, B, C | `R-color-tabular`: A uses tabular numbers so the box does not change width when a value changes. |

### Overlays

| Group | Keep | Requests |
| --- | --- | --- |
| Popover | A Spring scale | |
| Tooltip | A Glide | `R-tooltip-rich`: add an option for longer text, as version C has (title plus description, wraps). |
| Menu | A Sliding pill | `R-menu-fuse`: an open submenu is an extension of the parent menu's shape: one fused surface with a concave join, not two separate cards. See `docs/picks/menu-submenu.png` for the current look. |
| Context menu | A Canvas | Gets `R-menu-fuse` too if it shares the menu surface. |
| Dialog | B Morph from trigger | |
| Alert dialog | A Plain danger | |
| Drawer | A Snap points **default**, B | |
| Hover card | A Profile, arrow **default**, C | |

### Navigation

| Group | Keep | Requests |
| --- | --- | --- |
| Joined tabs | A Raised panel **default**, B | |
| Tabs | A Pill tray **default**, B | |
| Navigation menu | A Sliding panel **default**, B | |
| Sidebar | A Raised item | |
| Breadcrumbs | B Raised current | |
| Pagination | A Tray thumb | `R-pagination-tray`: the previous and next buttons sit inside the lowered tray. |
| Stepper | C Segment bars | `R-stepper-buttons`: Back and Continue do not animate when the next step shows the same button in the same place. They animate only when a button truly appears or leaves. |
| Mobile tab bar | A Icon pill | |
| Table of contents | A Ruby rail | |
| Top bar | B Floating pill | |

### Disclosure, lists and data display

| Group | Keep | Requests |
| --- | --- | --- |
| Collapsible | A Inline row | |
| Accordion | A Split stack **default**, B | |
| List | A Raised selection **default**, B | |
| Description list | C Rows in well **default**, A, B | |
| Selectable list | A Check rows **default**, C | `R-selectable-fuse`: neighbouring selected rows fuse into one shape, as B does. |
| Virtual list | B Fading well **default**, A | |
| Sortable list | A Raised cards **default**, B | |
| Tree | A Indent guides | |
| Badge | B Raised solid | |
| Chip | B Sunken pill **default**, A, C | |
| Avatar | A Inverted ring | `R-avatar-cut`: the inverted ring must cut the avatar's content. Today the initials draw over the cut (see `docs/picks/avatar-stack.png`). `R-avatar-fan`: the stack fans out on hover (port the fan from the avatar version or roster that has it). `R-avatar-tooltip`: each avatar shows its name in a tooltip on hover. |
| Stat card | A Raised card **default**, C | |
| Progress | A Well bar **default**, C | |
| Meter | A Bar with ticks **default**, B | |
| Key-value inline | Icon led | There are two pages for this (`disp-meta`, `data-meta`). Keep one component and one page. |
| Table | A Lines on ground **default**, B, C | |
| Code block | A Joined tab | |
| Diff view | A Tinted rows | |
| Timeline | B Icon badges **default**, A | |
| Sparkline | B Soft area | |

### Layout

| Group | Keep | Requests |
| --- | --- | --- |
| Card | A Raised card **default**, B | |
| Surface and well | B Drop well | |
| Notch card | A Corner add | |
| Separator | A Hairline | |
| Scroll area | B Edge fade **default**, A, C | |
| Bento grid | A Mixed spans | |
| Aspect frame | A G2 frame **default**, B | |
| Section | A Stacked **default**, B | |
| Tag input | A Chips inside | |
| Split pane | B Hairline | `R-split-number`: show the size number while dragging, as C does. `R-split-snaps`: optional snap points, shown as small indicator lines at the top or bottom edge. |

### Feedback

| Group | Keep | Requests |
| --- | --- | --- |
| Toast | A Notched badge | |
| Spinner | A Running arc | |
| Banner | B Raised card | |
| Inline alert | B Raised icon **default**, C | |
| Skeleton | A Light sweep | `R-skeleton`: add an auto skeleton that works the way https://skullet.lochie.me/ does (study the approach, write our own). It is the default loading state for every component that can load. |
| Status dot | B Running ring | |
| Empty state | B Recessed well **default**, A, C | |

### Effects, icons and foundations

| Group | Keep |
| --- | --- |
| Colors | A Tomato danger |
| Icons | A Fine ease |
| Sliding number | A Digit roll |
| Animate height | C Height and fade |
| Content swap | A Slide and blur |
| Text loop | C Letter stagger |
| Text shimmer | A Soft sweep |
| In view and stagger | A Fade and rise |
| Layout transition | B Spring and blur |
| Text scramble | A Scramble sweep |
| Text reveal | C Reveal blur |
| Tilt, spotlight, magnetic | A Spotlight |
| Progressive blur | A Pure blur |

### Dot matrix and pixel effects

| Group | Keep | Requests |
| --- | --- | --- |
| Dot matrix | All transitions as options | `R-dot-default`: "From touch" is the default when a pointer caused the change. "Dissolve" is the default for every other trigger. |
| Dot text | All as options, A Dissolve **default** | |
| Dot loaders | B Sweep **default**, C, D | |
| Dot progress | A Dot bar **default**, B | |
| Dot chart | C Spark, fits width | |
| Pixel icons | All as options, B Dissolve **default** | |
| Glyph widgets | None | Remove the component and its page. |
| Dither, ASCII, ASCII art, Shaders | All versions | Defaults: Dither B Atkinson hover, ASCII B Color ripple, ASCII art B Noise field, Shaders B Halftone lens. |

### Signature

| Group | Keep | Requests |
| --- | --- | --- |
| Smooth caret | B Smear | `R-caret-lag`: the caret trails too far behind the text when the user types fast. It must keep up. |
| Split accordion | A Split stack **default**, B, C | |
| Hover roster | C Display name **default**, A, B | |
| Expand gallery | A Notched action | |
| Amount field | B Single well **default**, A | `R-amount-a`: in A the "Max" button moves down and back up during the animation. It must never move. `R-amount-b`: in B the value morphs to the wrong place and size, then jumps. It must land where it ends. |
| Pinch-off player | A Pinch-off | `R-pinch-cta`: option to paint the primary button in the call-to-action colour instead of gray. |

### AI and media

| Group | Keep | Requests |
| --- | --- | --- |
| Prompt composer | A on desktop, B Growing pill on phones | `R-composer-responsive`: the component switches by width on its own. An input can force either. |
| Message and thread | A Tip tray **default**, Quiet row | |
| Jump to latest | A Round arrow | |
| Streaming text | B Soft blur | |
| Reasoning | B Dot scanner | |
| Tool calls | A Spin to check | |
| Suggestions | A Pill chips | |
| Image | C Sweep rise | |
| Carousel | A Peek cards **default**, C | |
| Lightbox | B Swipe gallery | |
| Compare slider | C Notched split | |
| Marquee | A Logo strip **default**, B, C | |
| Video player | A Floating pill | |
| Device mockup | None | Remove the component and its page. |

### Patterns

| Group | Keep | Requests |
| --- | --- | --- |
| Command menu | A Centered palette | |
| Settings section | A Stacked **default**, B | |
| Page header | A Plain | |
| Save bar | A Floating pill | |
| Empty page | C Quiet line | |
| Error state | C Quiet line | |
| Not found page | C Type only | |
| Onboarding checklist | B Ring and next step **default**, A | |
| Auth form | C Bare | `R-auth-surface`: an input chooses a raised or a lowered surface. |
| Theme and motion | C Preview tiles **default**, B | `R-appearance-bar`: in C, remove the small bar with the ruby pill inside the preview tile (see `docs/picks/appearance-bar.png`). |

### Showpieces

| Group | Keep |
| --- | --- |
| Cursor (follower) | B Snap highlight |
| Cursor (trail) | A Photo trail **default**, Icon trail |
| Preloaders (words) | A Lifting curtain |
| Preloaders (pixels) | A Radial dissolve |
| Preloaders (counter) | A Corner count **default**, all others |
| Number flow | A Spring roll |
| Motion grid | B Pointer ripple **default**, all others |
| Dynamic island | B Hanging notch |
| Dock | A Magnify tray |
| Morphing popover | A Pill to card **default**, B |
| Morphing dialog | A Stacked card **default**, B |

### Blocks and charts

| Group | Keep | Requests |
| --- | --- | --- |
| Hero | A ASCII backdrop | |
| Feature bento | A Demo wells | |
| Project grid | C Expand gallery **default**, A, B | The user doubts this block is needed: the library is about building blocks, not compilations. Keep it thin and built only from library pieces. |
| Pricing | A Edge badge | |
| Logos and quotes | A Quote rail | |
| FAQ | A Centred stack | |
| Call to action | A Dot ripple **default**, C | |
| Footer | A Columns | |
| All blocks | | `R-block-heading`: every block with a heading takes an input that places the heading aside or stacked. |
| Line chart | B | `R-line-fill`: no glow, keep a slight fill under the line. |
| Area chart | A Soft washes | |
| Bar chart (Columns) | C Focus one | |
| Bar chart (Ranked bars) | C Focus one | |
| Donut chart | A Thin ring | |

## New pages

- `/` **Browse**: the library's front page. A hero (gradient backdrop with our dither and ASCII
  effects as alternatives, a headline animated with our text effects, the npm install line, a
  search field) over a grid of live component previews in motion.
- `/review`: every request above with what to check, a link to the page, and a live preview.
