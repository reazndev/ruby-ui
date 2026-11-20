
## Services

All are `providedIn: 'root'`; inject them.

| Service | Members | Example |
|---|---|---|
| `RuMotion` | `speed`: signal index into `RU_SPEEDS` (Instant 0, Swift .55, Brisk .75, Default 1, Calm 1.35, Slow 1.8)<br>`factor`, `instant`: computed<br>`spring`, `bouncy`: CSS `linear()` easings<br>`ms(base)`: base ms × speed | `motion.speed.set(0)` |
| `RuTheme` | `mode`: signal `'system' \| 'light' \| 'dark'`, stored<br>`resolved`: computed `'light' \| 'dark'` | `theme.mode.set('dark')` |
| `RuToaster` | `show(text \| RuToastOptions): RuToastRef` with `dismiss()` and `update()`<br>`promise(task, { loading, success, error }, options?)`<br>Options: `title`, `body`, `status`, `icon`, `action { label, run }`, `placement`, `duration` | `toaster.show({ title: 'Saved', status: 'success' })` |
| `RuHotkeys` | `bind(shortcut, handler, options?)`: returns an unbind function<br>`enter(scope, { modal? })`: returns a leave function<br>`scope`, `active`: computed<br>`labels(shortcut)`, `text(shortcut)`: key labels for the platform | `hotkeys.bind('mod+k', open)` |
| `RuAnnouncer` | `polite(msg)`, `assertive(msg)`, `announce(msg, politeness)`, `clear()` | `announcer.polite('Copied')` |
| `RuBreakpoints` | `isMobile`, `isTablet`, `hover`: signals<br>`pointer`: computed `'fine' \| 'coarse'` | `@if (bp.isMobile()) { … }` |
| `RuScrollLock` | `lock()`: returns an unlock function, counts nested locks<br>`locked`: computed | `const unlock = scrollLock.lock()` |
| `RuShapeAnimator` | Animates shape paths frame by frame for morphs. Used by `ru-fuse` and the showpieces. | – |

## Functions, providers and shape kinds

| Export | What it does |
|---|---|
| `provideShapeKinds({ name: kind })` | Registers shape kinds by name for `[ruShape]="'name'"`. |
| `rectShape`, `notchShape`, `tabsShape`, `badgeNotchShape` | The built-in single-outline kinds. |
| `groupShape`, `bridgeShape`, `edgeNotchShape` | Joins: one outline around several elements, a concave bridge between two, a notch at an edge. Pass the elements with `ruShapeTargets`. For a run of items that fuse and split as their state changes, use `ru-fuse` instead. |
| `provideRuOverlays({ scrollBehavior })` | Sets what open menus, popovers, tooltips and hover cards do when the page scrolls (`'block'`, `'reposition'` or `'close'`) for the part of the app it is provided in. Unset, each float keeps its own default. |
| `skeletonSamples(count, sample)` | Placeholder items so a list or table can lay out rows under `[ruSkeleton]` before data arrives. |
| `springEasing(bounce?)`, `springCurve(bounce?)` | A spring as a CSS `linear()` string, or as a JS curve. |
| `motionBlur(el, duration, amount, axis?)` | The directional blur for travelling elements (motion rule 3). |
| `originFrom(trigger, popup)` | Points a popup's `transform-origin` at its trigger (motion rule 1). |
| `relativeTime(value, now?, style?, locale?)` | The string behind the `ruRelativeTime` pipe. |
| `injectMorph(bounce?, base?)` | The FLIP helper behind the morphing popover and dialog. |
| `chartColor(slot)` | `var(--chart-N)` for series slot 1–8, wrapping after 8; the colour the charts use. |

The calendars and date pickers start the week on Monday. To change it app-wide, provide
ng-primitives' `provideDatePickerConfig({ firstDayOfWeek })`; the pickers pass it on.

Icons are documented in `icons.md`.
