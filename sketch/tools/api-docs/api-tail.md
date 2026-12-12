
## Services

All are `providedIn: 'root'`; inject them.

| Service | Members | Example |
|---|---|---|
| `RubyMotion` | `speed`: signal index into `RUBY_SPEEDS` (Instant 0, Swift .55, Default .875, Calm 1.35)<br>`factor`, `instant`: computed<br>`spring`, `bouncy`: CSS `linear()` easings<br>`ms(base)`: base ms × speed | `motion.speed.set(0)` |
| `RubyTheme` | `mode`: signal `'system' \| 'light' \| 'dark'`, stored<br>`resolved`: computed `'light' \| 'dark'` | `theme.mode.set('dark')` |
| `RubyToaster` | `show(text \| RubyToastOptions): RubyToastRef` with `dismiss()` and `update()`<br>`promise(task, { loading, success, error }, options?)`<br>Options: `title`, `body`, `status`, `icon`, `action { label, run }`, `placement`, `duration` | `toaster.show({ title: 'Saved', status: 'success' })` |
| `RubyHotkeys` | `bind(shortcut, handler, options?)`: returns an unbind function<br>`enter(scope, { modal? })`: returns a leave function<br>`scope`, `active`: computed<br>`labels(shortcut)`, `text(shortcut)`: key labels for the platform | `hotkeys.bind('mod+k', open)` |
| `RubyAnnouncer` | `polite(msg)`, `assertive(msg)`, `announce(msg, politeness)`, `clear()` | `announcer.polite('Copied')` |
| `RubyBreakpoints` | `isMobile`, `isTablet`, `hover`: signals<br>`pointer`: computed `'fine' \| 'coarse'` | `@if (bp.isMobile()) { … }` |
| `RubyScrollLock` | `lock()`: returns an unlock function, counts nested locks<br>`locked`: computed | `const unlock = scrollLock.lock()` |
| `RubyInstantNav` | `enabled`: signal<br>`prefetch(url, { data? })`: loads the lazy code of the routes `url` lands on, and runs their `rubyPrefetch` hooks with `data: true` | `nav.prefetch('/users/42', { data: true })` |
| `RubyShapeAnimator` | Animates shape paths frame by frame for morphs. Used by `ruby-fuse` and the showpieces. | – |

## Functions, providers and shape kinds

| Export | What it does |
|---|---|
| `provideShapeKinds({ name: kind })` | Registers shape kinds by name for `[rubyShape]="'name'"`. |
| `rectShape`, `notchShape`, `tabsShape`, `badgeNotchShape` | The built-in single-outline kinds. |
| `groupShape`, `bridgeShape`, `edgeNotchShape` | Joins: one outline around several elements, a concave bridge between two, a notch at an edge. Pass the elements with `rubyShapeTargets`. For a run of items that fuse and split as their state changes, use `ruby-fuse` instead. |
| `provideRubyOverlays({ scrollBehavior })` | Sets what open menus, popovers, tooltips and hover cards do when the page scrolls (`'block'`, `'reposition'` or `'close'`) for the part of the app it is provided in. Unset, each float keeps its own default. |
| `provideRubyInstantNav(options?)` | Instant navigation: prefetches route code for visible links and code plus data (`data: { rubyPrefetch }`) on hover, focus and press. Options `enabled`, `viewport`, `intent`, `hoverDelay`, `concurrency`; per link `data-ruby-prefetch="intent" \| "off"`. See `components/instant-nav.md`. |
| `withRubyViewTransitions()` | Router feature for `provideRouter`: Angular's view transitions with the library's motion. Pairs with `rubyRouteTransition` and `rubyTransitionName`. See `components/view-transitions.md`. |
| `skeletonSamples(count, sample)` | Placeholder items so a list or table can lay out rows under `[rubySkeleton]` before data arrives. |
| `springEasing(bounce?)`, `springCurve(bounce?)` | A spring as a CSS `linear()` string, or as a JS curve. |
| `motionBlur(el, duration, amount, axis?)` | The directional blur for travelling elements (motion rule 3). |
| `motionBlurFilter(doc, duration, amount, axis, done?)` | The filter behind `motionBlur`, as a CSS `url(#…)`, for places that can't set `style.filter`, such as view transition pseudo-elements. |
| `originFrom(trigger, popup)` | Points a popup's `transform-origin` at its trigger (motion rule 1). |
| `relativeTime(value, now?, style?, locale?)` | The string behind the `rubyRelativeTime` pipe. |
| `injectMorph(bounce?, base?)` | The FLIP helper behind the morphing popover and dialog. |
| `chartColor(slot)` | `var(--chart-N)` for series slot 1–8, wrapping after 8; the colour the charts use. |

The calendars and date pickers start the week on Monday. To change it app-wide, provide
ng-primitives' `provideDatePickerConfig({ firstDayOfWeek })`; the pickers pass it on.

Icons are documented in `icons.md`.
