
## Services

All are `providedIn: 'root'`; inject them.

| Service | Members | Example |
|---|---|---|
| `RubyMotion` | `speed`: signal index into `RUBY_SPEEDS` (Instant 0, Swift .55, Default .875, Calm 1.35)<br>`factor`, `instant`: computed<br>`spring`, `bouncy`: CSS `linear()` easings<br>`ms(base)`: base ms × speed | `motion.speed.set(0)` |
| `RubyTheme` | `mode`: signal `'light' \| 'dark'`, starts from `provideRuby({ theme: { mode } })` or the device; a pick that differs from the start is stored | `theme.mode.set('dark')` |
| `RubyConfig` | `options`: the config passed to `provideRuby`<br>`style`: signal of the style options in effect<br>`setStyle(patch)`: merges options and rewrites `<style id="ruby-config">`; shapes redraw when outlines change<br>`resetStyle()`: back to the options passed to `provideRuby` | `config.setStyle({ radius: '10px' })` |
| `RubyPalette` | `palette`: signal of the brand and ground colors in effect<br>`set({ accent, ground })`: rewrites `<style id="ruby-palette">`; canvas effects redraw<br>`reset()`: back to the colors passed to `withRubyPalette` | `palette.set({ accent: '#2563eb' })` |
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
| `provideRuby(config?, ...features)` | The app setup in one call: `theme`, `motion`, `style`, `iconSet`, `labels`, `overlays`, `dates` and `transitions` defaults, plus the features below. See `configuration.md`. |
| `withRubyPalette({ accent, ground })` | Feature: rebuilds the brand scale from `accent` and tints the neutrals and layers toward `ground`, in light and dark. |
| `paletteCss({ accent, ground })` | The stylesheet `withRubyPalette` writes, as a string, for a build script under a CSP without nonces. |
| `withRubyInstantNav(options?)` | Feature: the same as `provideRubyInstantNav(options)`. |
| `withRubyKeepAlive(options?)` | Feature: the same as `provideRubyKeepAlive(options)`. Option `max` (5). |
| `withRubyToaster(options?)` | Feature: the same as `provideRubyToaster(options)`. Options `placement`, `duration`, `maxToasts` (3), `gap` (12), `offset` (24). |
| `withRubyPanelScrolling()` | Feature: the same as `provideRubyPanelScrolling()`. |
| `provideShapeKinds({ name: kind })` | Registers shape kinds by name for `[rubyShape]="'name'"`. |
| `rectShape`, `notchShape`, `tabsShape`, `badgeNotchShape` | The built-in single-outline kinds. |
| `groupShape`, `bridgeShape`, `edgeNotchShape` | Joins: one outline around several elements, a concave bridge between two, a notch at an edge. Pass the elements with `rubyShapeTargets`. For a run of items that fuse and split as their state changes, use `ruby-fuse` instead. |
| `provideRubyOverlays({ scrollBehavior })` | Sets what open menus, popovers, tooltips and hover cards do when the page scrolls (`'block'`, `'reposition'` or `'close'`) for the part of the app it is provided in. Unset, each float keeps its own default. It wins over `provideRuby({ overlays: { scrollBehavior } })` and keeps the rest of those options. |
| `provideRubyInstantNav(options?)` | Instant navigation: prefetches route code for visible links and code plus data (`data: { rubyPrefetch }`) on hover, focus and press. Options `enabled`, `viewport`, `intent`, `hoverDelay`, `concurrency`, `cacheMaxAge` (how long `RubyNavCache` keeps an entry, 30 s); per link `data-ruby-prefetch="intent" \| "off"`. See `components/instant-nav.md`. |
| `withRubyViewTransitions(options?)` | Router feature for `provideRouter`: Angular's view transitions with the library's motion. Options `enabled`, `defaultAxis` and `shift` win over `provideRuby({ transitions })`. Pairs with `rubyRouteTransition` and `rubyTransitionName`. See `components/view-transitions.md`. |
| `skeletonSamples(count, sample)` | Placeholder items so a list or table can lay out rows under `[rubySkeleton]` before data arrives. |
| `motionBlur(el, duration, amount, axis?)` | The directional blur for travelling elements (motion rule 3). |
| `motionBlurFilter(doc, duration, amount, axis, done?)` | The filter behind `motionBlur`, as a CSS `url(#…)`, for places that can't set `style.filter`, such as view transition pseudo-elements. |
| `originFrom(trigger, popup)` | Points a popup's `transform-origin` at its trigger (motion rule 1). |
| `relativeTime(value, now?, style?, locale?)` | The string behind the `rubyRelativeTime` pipe. |
| `injectMorph(bounce?, base?)` | The FLIP helper behind the morphing popover and dialog. |
| `chartColor(slot)` | `var(--chart-N)` for series slot 1–8, wrapping after 8; the colour the charts use. |

The calendars and date pickers start the week on Monday. To change it app-wide, set
`provideRuby({ dates: { firstDayOfWeek } })`, or provide ng-primitives'
`provideDatePickerConfig({ firstDayOfWeek })`, which wins; the pickers pass it on.

Icons are documented in `icons.md`.
