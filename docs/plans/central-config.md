# Central configuration plan

## Goal

Give app developers one place to configure `@reazndev/ruby-ui` across an entire application: motion speed, border radii, padding and density, brand and ground colors, fonts, theme, labels, icon set, overlays, dates, toasts, route prefetching, keep-alive, page transitions, and panel scrolling.

Today this setup is split across eight `provide*` / `with*` functions in seven entry points, global SCSS files, CSS custom properties, `localStorage` keys, and hard-coded component constants. The showcase's own `projects/showcase/src/app/app.config.ts` already needs six separate calls across five imports just to turn on standard app behavior.

This plan defines one central entry point (`provideRuby`) with tree-shakable features, a clear line between build-time SCSS tokens and runtime TypeScript options, server-safe SSR without flash, strict CSP support with nonces, live runtime updates, and a narrow scope that keeps only what the owner named or testers needed.

## Inventory

Every app-wide setting, token, storage key, root attribute, and shared default found in `projects/ui` and `projects/showcase`.

### Providers, router features, and Angular tokens

| Setting | Where it lives | How it is set today | Documented | Binding time |
| --- | --- | --- | --- | --- |
| Built-in UI strings (`RUBY_LABELS`) | `projects/ui/src/lib/services/labels.ts` | `provideRubyLabels(partial)` at root or subtree | Yes (`docs/labels.md`) | Bootstrap (provider; also subtree provider) |
| Toaster defaults (`RUBY_TOASTER_DEFAULTS`, `provideToastConfig`) | `projects/ui/src/lib/feedback/toast/toaster.ts` | `provideRubyToaster({ placement, duration })`; `maxToasts: 3`, `gap: 12`, `offset: 24`, `zIndex: 60` are hard-coded | Yes (`docs/components/toast-card.md`) | Bootstrap (provider) |
| Instant nav prefetching (`RUBY_INSTANT_NAV_OPTIONS`) | `projects/ui/src/lib/navigation/instant-nav/instant-nav.ts` | `provideRubyInstantNav({ enabled, viewport, intent, hoverDelay, concurrency })` | Yes (`docs/components/instant-nav.md`, `docs/api.md`) | Bootstrap (provider); `enabled` is also runtime (signal) |
| Route keep-alive (`KEEP_ALIVE_MAX`) | `projects/ui/src/lib/navigation/instant-nav/keep-alive.ts` | `provideRubyKeepAlive({ max })` (default `5`) | Yes (`docs/components/instant-nav.md`) | Bootstrap (provider) |
| Page view transitions | `projects/ui/src/lib/effects/view-transitions.ts` | `withRubyViewTransitions()` inside `provideRouter(...)`; no options | Yes (`docs/components/view-transitions.md`, `docs/api.md`) | Bootstrap (router feature) |
| Default icon set (`RUBY_ICON_SET`, `RubyIconSet`) | `projects/ui/src/lib/icons/icon-set.ts` | `provideRubyIconSet('lucide' \| 'hugeicons')`; runtime `RubyIconSet.set` | Yes (`docs/icons.md`, `docs/components/icon.md`) | Bootstrap (provider) + runtime (signal) |
| Overlay scroll behavior (`RUBY_OVERLAY_CONFIG`) | `projects/ui/src/lib/overlays/float.ts` | `provideRubyOverlays({ scrollBehavior })` at root or subtree | Yes (`docs/api.md`, `docs/decisions.md`) | Bootstrap (provider; also subtree provider) |
| Sidebar panel scrolling (`ViewportScroller`) | `projects/ui/src/lib/services/scroll-root.ts` | `provideRubyPanelScrolling()` | Yes (`docs/components/sidebar.md`) | Bootstrap (provider) |
| Named shape kinds (`RUBY_SHAPE_KINDS`) | `projects/ui/src/lib/foundations/shape/shape.ts` | `provideShapeKinds({ name: kind })` | Yes (`docs/design.md`, `docs/api.md`, `docs/components/shape.md`) | Bootstrap (provider; also subtree provider) |
| First day of week (`firstDayOfWeek`) | `projects/ui/src/lib/pickers/dates.ts` | ng-primitives `provideDatePickerConfig({ firstDayOfWeek })`, default `1` (Monday) | Yes (`docs/api.md`, `docs/components/date-picker.md`) | Bootstrap (provider) |
| Locale (`LOCALE_ID`) | Angular core; read in `relative-time.ts`, `file-upload.ts`, `sliding-number.ts`, `calendar.ts`, `date-picker.ts` (missed in `charts/scale.ts`) | Angular `{ provide: LOCALE_ID, useValue }` | Partial (`docs/api.md` on sliding number) | Bootstrap (provider; stays Angular's) |
| Writing direction (`dir`) | HTML `dir` attribute; read via `:dir(rtl)` in `_text.scss` and `scroll-fade.ts` | `<html dir="rtl">` | No | Build/HTML or runtime (DOM attribute) |

### Storage keys and root DOM attributes

| Key or attribute | Where it lives | How it is set today | Documented | Binding time |
| --- | --- | --- | --- | --- |
| `localStorage['ru-theme']` | `projects/ui/src/lib/foundations/theme/theme.ts` | Written by `RubyTheme` when mode differs from device; cannot set default or disable persistence | Yes (`docs/components/theme-and-motion-settings.md`) | Runtime (signal + storage) |
| `localStorage['ru-speed']` | `projects/ui/src/lib/foundations/motion/motion.ts` | Written by `RubyMotion.setSpeed(index)`; cannot set app default speed or disable persistence | Yes (`docs/components/theme-and-motion-settings.md`) | Runtime (signal + storage) |
| `sessionStorage['ru-speed-chosen']` | `projects/ui/src/lib/foundations/motion/motion.ts` | Set when user explicitly picks a speed so it beats `prefers-reduced-motion` for the session | Yes (`docs/motion.md`) | Runtime (storage) |
| `localStorage['ru-command-recent']` | `projects/ui/src/lib/patterns/command-menu/command-menu.ts` | Input default `storageKey = 'ru-command-recent'` on `ruby-command-menu` | Yes (`docs/api.md`) | Per-component input |
| Showcase-only keys (`sc-site-palette`, `sc-collapsed-collections`, `sc-stage-surface`, `sc-cmd*`) | `projects/showcase/src/app/` | Showcase app internal persistence; not part of the library | No (showcase internal) | Showcase only |
| `<html data-theme="light\|dark">` | `theme.ts`, `_theme.scss`, `pixel/core/palette.ts`, `auto-skeleton.ts` | Written by `RubyTheme` via `.dataset` (crashes on Domino SSR); also supported on any subtree element | Yes (`docs/design.md`, `docs/components/theme-and-motion-settings.md`) | SSR / runtime (DOM attribute) |
| `<html data-speed="0\|1\|2\|3">` | `motion.ts`, `_tokens.scss`, `effects.scss` | Written by `RubyMotion` via `.dataset` (crashes on Domino SSR) | Yes (`docs/motion.md`) | SSR / runtime (DOM attribute) |
| `<html data-scroll-locked>` | `projects/ui/src/lib/services/scroll-lock.ts` | Set while `RubyScrollLock` holds a lock | No (internal state) | Runtime (internal) |
| `<html data-ruby-vt*>` | `projects/ui/src/lib/effects/view-transitions.ts`, `effects.scss` | Set temporarily during an active route transition | No (internal state) | Runtime (internal) |

### Global style tokens, colors, and SCSS settings

| Setting or token | Where it lives | How it is set today | Documented | Binding time |
| --- | --- | --- | --- | --- |
| Control, card, float, tip, icon radii (`--r`, `--r-card`, `--r-float`, `--r-tip`, `--r-icon`) | `projects/ui/styles/_tokens.scss` | CSS override on `:root` (`999px`, `20px`, `14px`, `10px`, `min(--r, 10px)`) | Yes (`docs/design.md`, `docs/restyling.md`) | Runtime (CSS variable; SVG shapes need redraw on live change) |
| Corner smoothing (`--smooth`) | `projects/ui/styles/_tokens.scss`, `shape.ts` | CSS override on `:root` (`0.6`) | Yes (`docs/design.md`) | Runtime (CSS variable; SVG shapes need redraw on live change) |
| Density and control heights (`--density`, `--h-sm`, `--h-md`, `--h-lg`, `--h-row`) | `projects/ui/styles/_tokens.scss` | CSS override on `:root` (`0.95`; `28 / 34 / 40 / 32px` scaled via `dense()`) | Yes (`docs/design.md`, `docs/restyling.md`) | Runtime (CSS variable; subtrees must re-declare derived vars) |
| Float padding and spacing scale (`--float-pad`, `--row-r`, `--space-0`..`--space-8`) | `projects/ui/styles/_tokens.scss` | CSS override on `:root` (`4px`; `0 2 4 8 12 16 24 32 48px`) | Yes (`docs/design.md`) | Runtime (CSS variable) |
| Card padding (`--card-pad`) | `projects/ui/src/lib/layout/card.scss` | Local variable (`16px 18px 18px`) overridden via `--ruby-card-padding` | Yes (`docs/components/card-and-notch-card.md`) | Runtime (CSS variable) |
| Depth and surface knobs (`--depth`, `--hl`, `--grad`, `--ring`, `--glass`) | `projects/ui/styles/_tokens.scss` | CSS override on `:root` (`0.45`, `0.6`, `0.35`, `1.15`, `0`) | Yes (`docs/design.md`) | Runtime (CSS variable) |
| Push-in scales (`--push-hover`, `--push`, `--push-surface`) | `projects/ui/styles/_tokens.scss` | CSS override on `:root` (`0.985`, `0.955`, `0.99`) | Yes (`docs/motion.md`) | Runtime (CSS variable) |
| Fonts and weights (`--font`, `--font-mono`, `--weight`, `--weight-content`, `--row-font`) | `projects/ui/styles/_tokens.scss` | CSS override on `:root` (Figtree Round, Paper Mono, `500`, `400`) | Yes (`docs/design.md`, `docs/restyling.md`) | Runtime (CSS variable) |
| Self-hosted `@font-face` rules | `projects/ui/styles/_fonts.scss`, `ruby.scss` | Always emitted when importing `ruby.scss`; no flag to skip | Yes (`docs/design.md`) | Build time (SCSS) |
| Motion base durations and easings (`--speed`, `--t-press..morph`, `--ease-*`) | `projects/ui/styles/_tokens.scss`, `motion.ts` | Hard-coded in both `_tokens.scss` and `RUBY_DURATION` / `RUBY_SPEEDS` | Yes (`docs/motion.md`) | Runtime (CSS variable + TS constants) |
| Focus ring (`--focus`, `--focus-width`, `--focus-offset`) | `_tokens.scss`, `_theme.scss`, `_interactions.scss` | CSS override on `:root` (`--gray-800`, `2px`, `1px`) | Yes (`docs/design.md`) | Runtime (CSS variable; SVG shapes need redraw on live change) |
| Disabled opacity and icon strokes (`--disabled-opacity`, `--icon-stroke`, `--icon-stroke-mark`, `--icon-stroke-status`) | `_tokens.scss`, `icons/icon.ts` | CSS override (`0.5`, `1.5`, `2.25`, `2`) | Yes (`docs/design.md`) | Runtime (CSS variable) |
| Z-index scale (`--z-raised`..`--z-toast`) | `projects/ui/styles/_tokens.scss` | CSS override (`1, 10, 20, 30, 40, 50, 60`) | Yes (`docs/design.md`) | Runtime (CSS variable; note `toaster.ts` hard-codes `zIndex: 60`) |
| Palette and layer bundles (`--gray-*`, `--ruby-*`, status roles, `--g0-*`, `--n1-*`, `--p1-*`, `--f1-*`, `--pri-*`, `--scrim*`, `--ink`) | `tools/tokens/palette.js`, `layers.js`, `_palette.scss`, `_layers.scss`, `_theme.scss` | Generated into SCSS; manual CSS overrides or showcase's `SitePalette` (`palette-css.ts`) | Yes (`docs/design.md`, `docs/restyling.md`) | Build time (SCSS) + runtime (generated `<style>`) |
| Showcase site-palette runtime engine | `projects/showcase/src/app/site-palette/palette-css.ts`, `site-palette.ts`, `tools/site-palette/` | Showcase-only service; probes hidden DOM node via `getComputedStyle` (not SSR-safe) | Yes (`docs/decisions.md`) | Runtime (injected `<style>`) |
| Shape kind geometry vars (`--notch-gap`, `--notch-shoulder`, `--tab-join`, `--split-gap`, `--join-radius`, `--neck`, `--neck-radius`) | `foundations/shape/kinds.ts`, `joins.ts` | CSS custom property or `RubyShape.setVars()` | Yes (`docs/design.md`) | Runtime (CSS variable + JS) |
| Touch target minimum (`$touch-size: 40px`) | `projects/ui/styles/_interactions.scss` | Hard-coded SCSS variable | Yes (`docs/design.md`) | Build time (SCSS) |
| Per-component `--ruby-<component>-<knob>` variables (~491 reads) | Across `projects/ui/src/lib/**/*.scss` and `.ts` | CSS rules on `:root`, a container, or an element | Yes (`docs/restyling.md` + each guide) | Runtime (CSS variable) |

### Shared hard-coded defaults inside components

| Setting | Where it lives | Current value | Documented | Binding time |
| --- | --- | --- | --- | --- |
| Overlay screen-edge padding (`EDGE_PADDING`) | `projects/ui/src/lib/overlays/float.ts` | `8` px | Yes (`docs/decisions.md`) | Bootstrap / subtree (provider) |
| Tooltip timing (`showDelay`, `hideDelay`, `cooldown`) | `projects/ui/src/lib/overlays/tooltip.ts` | `450`, `60`, `450` ms (`TOUCH_LINGER = 1500` ms) | Partial (`docs/components/tooltip.md`) | Bootstrap / subtree (provider) |
| Hover card timing (`showDelay`, `hideDelay`) | `projects/ui/src/lib/overlays/hover-card.ts` | `500`, `200` ms | No | Bootstrap / subtree (provider) |
| Nav menu / breadcrumb menu hover delays | `nav-menu/nav-menu.ts`, `breadcrumbs/breadcrumbs.ts` | `showDelay: 90`, `hideDelay: 220`, breadcrumb `cooldown: 300` ms | No | Internal (fine-tuned per widget) |
| Overlay trigger offsets | `popover.ts` (`8`), `menu.ts` (`6`), `context-menu` (`2`), `tooltip.ts` (`8`), `hover-card.ts` (`8`) | Per-float constant | No | Internal (per-float geometry) |
| Route transition slide distance and default axis | `effects/route-swap.ts`, `effects/effects.scss`, `effects/view-transitions.ts` | `SHIFT = 24` px (`--ruby-vt-shift: 24px`), default axis `'x'`, `ARM_MS = 1000` | Yes (`docs/components/view-transitions.md`) | Bootstrap (provider) + runtime (CSS var) |
| Nav data cache TTL (`maxAge`) | `projects/ui/src/lib/navigation/instant-nav/nav-cache.ts` | `30_000` ms (`DATA_REPEAT_MS = 2000` in `instant-nav.ts`) | Yes (`docs/components/instant-nav.md`) | Bootstrap (provider) |
| Time field 12-hour clock default (`hour12`) | `projects/ui/src/lib/pickers/time-field.ts` | `false` (24-hour) | Yes (`docs/api.md`) | Bootstrap / subtree (provider) |
| Pricing currency default (`currency`) | `projects/ui/src/lib/blocks/pricing.ts` | `'EUR'` | Yes (`docs/api.md`) | Bootstrap / subtree (provider) |
| Auto-skeleton timing, lazy queue, scroll fade, stagger | `auto-skeleton.ts`, `lazy.ts`, `scroll-fade.ts`, `enter.ts`, `in-view.ts` | `150/400` ms, `5` ms / `'100% 0px'`, `28` px, `360/50` ms | Yes | Left on per-directive inputs (see "Left for later") |
| Breakpoints (`RUBY_BREAKPOINTS` + SCSS `@media` / `@container`) | `services/breakpoints.ts` + 14 component SCSS files | `mobile < 640px`, `narrowShell < 760px`, `tablet 640-1023px`, container `440px` / `760px` | Yes (`docs/design.md`) | Build time (SCSS) + TS constant |
| Single-component defaults (hold button `1200` ms, command menu `recents: 4` / `storageKey`, accordion `collapsible: true`, dialog `closeOnOutsideClick: true`) | `hold-button.ts`, `command-menu.ts`, `accordion.ts`, `dialog.ts` | Per-component input defaults | Yes (`docs/api.md`) | Per-component input (not multi-page global) |

## Design

### Recommended shape

Use **one root entry point `provideRuby(config, ...features)`** in `@reazndev/ruby-ui`, following Angular's own `provideRouter(routes, with...())` and `provideHttpClient(with...())` pattern, paired with optional Sass `!default` configuration in `@reazndev/ruby-ui/styles/ruby` for build-time-only needs.

1. **Plain config object (`RubyConfigOptions`)** passed as the first argument to `provideRuby(config, ...features)` holds passive app-wide defaults and global CSS token overrides:
   - `theme`: default mode (`'system' | 'light' | 'dark'`) and whether to persist user picks to `localStorage`.
   - `motion`: default speed preset (`'instant' | 'swift' | 'default' | 'calm'` or `0 | 1 | 2 | 3`), whether `prefers-reduced-motion` overrides stored speed on load, and whether to persist picks.
   - `style`: global CSS knobs (`radius`, `cardRadius`, `floatRadius`, `tipRadius`, `smooth`, `density`, `floatPadding`, `cardPadding`, `depth`, `highlight`, `gradient`, `ring`, `glass`, `font`, `fontMono`, `focusWidth`, `focusOffset`).
   - `iconSet`: default icon set (`'lucide' | 'hugeicons'`).
   - `labels`: partial `RubyLabels` overrides (stored in a tiny override token so `RUBY_LABELS_EN` stays tree-shaken if unused).
   - `overlays`: `scrollBehavior`, `edgePadding`, `tooltip` delays, and `hoverCard` delays.
   - `dates`: `firstDayOfWeek` (`1..7`), `hour12`, and `currency`.
   - `transitions`: default `enabled`, `defaultAxis`, and `shift` (read by `withRubyViewTransitions()`, `RubyRouteTransition`, and `RouteSwap`).
2. **Tree-shakable feature functions (`withRuby*`)** passed as rest arguments to `provideRuby(config, ...features)` compose the existing providers for opt-in subsystems that bring their own runtime code:
   - `withRubyPalette({ accent, ground })` from `@reazndev/ruby-ui`: generates the full light and dark OKLCH accent scale and ground-tinted layer tokens into a managed `<style id="ruby-palette">` element, and provides the reactive `RubyPalette` service.
   - `withRubyInstantNav(options?)` from `@reazndev/ruby-ui/navigation`: wraps `provideRubyInstantNav(options)` and adds `cacheMaxAge` for `RubyNavCache`.
   - `withRubyKeepAlive(options?)` from `@reazndev/ruby-ui/navigation`: wraps `provideRubyKeepAlive(options)`.
   - `withRubyToaster(options?)` from `@reazndev/ruby-ui/feedback`: wraps `provideRubyToaster(options)` and adds optional `maxToasts`, `gap`, and `offset`.
   - `withRubyPanelScrolling()` from `@reazndev/ruby-ui/services`: wraps `provideRubyPanelScrolling()`.
   - `withRubyViewTransitions(options?)` from `@reazndev/ruby-ui/effects` stays a standard Angular `RouterFeature` inside `provideRouter(routes, withRubyViewTransitions())`, reading its defaults from `RUBY_CONFIG.transitions` (with optional direct overrides).
3. **Runtime services**:
   - `RubyConfig` (`providedIn: 'root'`): holds the active `style` signal, writes `<style id="ruby-config">` in `DOCUMENT.head` (only when style or transition shift overrides are set), triggers `RubyShapeAnimator.redrawAll()` when geometry tokens change, and exposes `setStyle(patch)` / `resetStyle()`.
   - `RubyPalette` (`providedIn: 'root'`, tree-shaken unless imported): holds the active `{ accent, ground }` signal, generates pure SSR-safe CSS into `<style id="ruby-palette">`, and bumps `data-ruby-palette` on `<html>` via `setAttribute` so canvas effects redraw.
   - `RubyTheme`, `RubyMotion`, `RubyIconSet`, and `RubyInstantNav` stay the single source of truth for their own runtime signals; they read their initial defaults and persistence flags from `RUBY_CONFIG`.
4. **Locale stays Angular's**:
   - `provideRuby` does **not** accept a `locale` option or provide Angular's `LOCALE_ID`. Doing so would collide with an app's own i18n providers depending on provider order.
   - Instead, Step 4 wires `inject(LOCALE_ID)` into `charts/scale.ts` and `chart.ts` (replacing `undefined` in `Intl.NumberFormat` and `Intl.DateTimeFormat`), so every formatted component in the library (`relative-time`, `file-upload`, `sliding-number`, `calendar`, `date-picker`, and all four charts) honors Angular's `LOCALE_ID` uniformly.
5. **Subtree overrides stay on existing tools plus a small CSS fix**:
   - Existing providers (`provideRubyLabels`, `provideRubyOverlays`, `provideRubyIconSet`, `provideShapeKinds`) already cover component and route subtrees.
   - Plain CSS rules on a container already cover subtree token overrides (`--r`, `--r-card`, `--smooth`, `--density`, `data-theme="light|dark"`).
   - To solve the one real CSS snag (derived tokens `--h-sm`, `--h-md`, `--h-lg`, `--h-row`, `--r-icon`, `--row-r` resolve on `:root` and inherit as frozen pixel values into subtrees), `styles/_tokens.scss` exports a 6-line `@mixin derived` and `ruby.scss` applies it on `[data-ruby-scope]`. A subtree that changes `--density`, `--r`, `--r-float`, or `--float-pad` simply puts `data-ruby-scope` on the container (or `@include tokens.derived;`) instead of needing an Angular directive.
6. **Build-time SCSS `@use ... with (...)`**:
   - `projects/ui/styles/ruby.scss` exposes `$fonts: true !default` so apps bringing their own font can skip emitting the 13 self-hosted `@font-face` rules.

### Navigation, prefetching, keep-alive, and page transitions in one view

`withRubyViewTransitions()` stays inside `provideRouter(...)` because it wraps Angular's `withViewTransitions()` `RouterFeature` (which relies on Angular's internal router `ɵproviders`), while `provideRuby({ transitions })` holds its global options centrally. Together, an app that enables instant nav (prefetch + preloading), keep-alive, and page transitions configures them in one `app.config.ts`:

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideRuby, withRubyPalette } from '@reazndev/ruby-ui';
import { withRubyViewTransitions } from '@reazndev/ruby-ui/effects';
import { withRubyToaster } from '@reazndev/ruby-ui/feedback';
import { withRubyInstantNav, withRubyKeepAlive } from '@reazndev/ruby-ui/navigation';
import { withRubyPanelScrolling } from '@reazndev/ruby-ui/services';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
      withRubyViewTransitions(),
    ),
    provideRuby(
      {
        motion: { speed: 'swift' },
        transitions: { defaultAxis: 'x', shift: 24 },
      },
      withRubyPalette({ accent: '#2563eb' }),
      withRubyInstantNav({ hoverDelay: 50, cacheMaxAge: 30_000 }),
      withRubyKeepAlive({ max: 5 }),
      withRubyToaster({ placement: 'bottom-end' }),
      withRubyPanelScrolling(),
    ),
  ],
};
```

Everything else a developer still has to touch outside `app.config.ts`:

| File or place | What to add | Why it stays outside `app.config.ts` |
| --- | --- | --- |
| App shell (`app.ts` and `app.html`) | Import `RubyViewTransitionImports` from `@reazndev/ruby-ui/effects` and put `rubyRouteTransition` on the element wrapping `<router-outlet />` (for example `<main rubyRouteTransition><router-outlet /></main>`), plus `[rubyTransitionName]` on shared morphing elements. | Marks the specific DOM container around `<router-outlet>` that slides. Without it, routes still cross-fade in place, but will not slide along `defaultAxis`. |
| Route table (`app.routes.ts`) | Per-route `data` keys: `data: { rubyKeepAlive: false }` to rebuild a route on every visit (such as forms), and `data: { rubyPrefetch: false }` or `data: { rubyPrefetch: ({ params }) => ... }` to opt out or warm `RubyNavCache`. | Per-route policy belongs next to each route definition. |
| Templates (individual links) | `data-ruby-prefetch="false"` (or `"viewport"` / `"intent"`) on a specific `<a href>`. | Per-link override in markup. |
| Global styles (`styles.scss`) | `@use '@reazndev/ruby-ui/styles/ruby';` (or `with ($fonts: false)` when using your own fonts). | Build-time stylesheet bundling. |
| `index.html` | Optional ~8-line inline `<script>` for returning users with stored `ru-theme` / `ru-speed`, and optional `<link rel="preload">` tags for critical fonts. | Must run before JS loads and before CSS finishes parsing. |

**Font preloading stays in `index.html` (no TypeScript API).** Preload hints only help when the browser's HTML preload scanner sees `<link rel="preload" as="font" type="font/woff2" crossorigin>` before CSS is parsed and before JS runs. In addition, Angular's build hashes `.woff2` filenames from `styles.scss`, so a runtime TypeScript API cannot reliably know the final hashed URL. Instead, `docs/configuration.md` and the Installation page document the 2 to 3 weights most pages fetch first (`FigtreeRound-400.woff2`, `FigtreeRound-500.woff2`, `FigtreeRound-600.woff2`) and how to skip all 13 `@font-face` rules via `@use '@reazndev/ruby-ui/styles/ruby' with ($fonts: false)` when self-hosting a custom font.

### Alternatives rejected

- **Option (a) without feature functions (`provideRuby({ instantNav, toaster, keepAlive, ... })`)**: rejected because importing every subsystem inside `provideRuby` defeats tree-shaking; an app that only configures speed and radius would bundle `@angular/router`'s preloader, `ng-primitives/toast`, `RubyToast`, and OKLCH palette tables.
- **Option (b) (`provideRuby` plus a shared config file that generates SCSS at build time)**: rejected because it forces every consuming app to wire a custom codegen command or Angular builder hook into `ng serve` and `ng build`, while still needing runtime CSS variables for live settings pages.
- **Option (c) (keep all style tokens in SCSS only, centralize only API options)**: rejected because it splits app-wide setup into two files, gives no TypeScript types or autocomplete for design tokens, forces apps wanting a brand color to hand-write 15+ light/dark CSS variables plus layer neutral overrides, and leaves live runtime radius/smoothing changes broken until shapes resize.

### What stays in SCSS or Angular vs what becomes an API option

| Category | Where it lives | Why |
| --- | --- | --- |
| `@font-face` bundling (`$fonts: true \| false`) | Build-time SCSS (`ruby.scss`) | Runtime TypeScript cannot strip `@font-face` rules or `.woff2` assets from the compiled CSS bundle. |
| Font preloading (`<link rel="preload">`) | `index.html` | Must be parsed by the browser before CSS and JS; hashed asset URLs are build-time, not runtime. |
| Locale (`LOCALE_ID`) | Angular DI (`LOCALE_ID`) | Owned by Angular i18n; providing it from a UI library causes provider-order collisions. Charts are updated to read it like every other component. |
| Media and container breakpoints (`640px`, `760px`, `1024px`, `440px`) | Build-time SCSS + `RUBY_BREAKPOINTS` | CSS custom properties do not work inside `@media` or `@container` conditions. |
| Touch target floor (`$touch-size: 40px`) | Build-time SCSS (`_interactions.scss`) | Accessibility floor (WCAG 2.5.5); tied to coarse-pointer mixins. |
| Internal layer paint bundles (`--g0-*`, `--n1-*`, `--p1-*`, `--f1-*`, `--l-*`, `--deep-*`, `--ink`) | Build-time SCSS (`_layers.scss`), derived automatically by `RubyPalette` | Too low-level to hand-configure; exposing `accent`, `ground`, `depth`, `highlight`, `gradient`, and `ring` covers the real use cases safely. |
| Per-component `--ruby-<component>-<knob>` variables (~491 vars) | CSS / SCSS (`docs/restyling.md`) | Putting 491 component knobs into a TypeScript object bloats the API and fights the CSS cascade; CSS remains the right tool for component-level restyling. |
| Global visual knobs (`radius`, `cardRadius`, `floatRadius`, `tipRadius`, `smooth`, `density`, `floatPadding`, `cardPadding`, `depth`, `highlight`, `gradient`, `ring`, `glass`, `font`, `fontMono`, `focusWidth`, `focusOffset`) | Both API (`provideRuby({ style })`) and CSS tokens | Affect every page, benefit from TypeScript typing, and need coordinated `RubyShapeAnimator.redrawAll()` redraws when changed live. |
| Brand and ground colors (`accent`, `ground`) | API feature (`withRubyPalette`) | Deriving 10-step OKLCH scales, `--ruby-bright`, `--ruby-deep`, `--pri-ink`, contrast-checked `--pri-fg`, and light/dark layer tints from 1 or 2 hex colors is logic, not a single CSS variable. |
| Behavioral and multi-page options (`theme`, `motion`, `iconSet`, `labels`, `overlays`, `dates`, `transitions`, plus `withRuby*` features) | API (`provideRuby`) | Pure TypeScript/Angular behavior; cannot be expressed in SCSS. |

### Rebrand correctness, specificity, and motion speed source of truth

#### 1. Exact selectors and specificity proof (`#ruby-palette` and `#ruby-config`)

In `projects/ui/styles/_theme.scss`, the library emits:

- `:root, [data-theme='light']` (specificity `0,1,0`)
- `[data-theme='dark']` (specificity `0,1,0`)
- `@media (prefers-color-scheme: dark) { :root:not([data-theme='light']) }` (specificity `0,2,0`)

A naive class selector like `.theme-enterprise` (`0,1,0`) loses to `:root:not([data-theme='light'])` (`0,2,0`) in system dark mode (p04 finding 01).

**What `<style id="ruby-palette">` emits** (matching `_theme.scss` verbatim):

```css
:root, [data-theme='light'] {
  /* light tokens */
}
[data-theme='dark'] {
  /* dark tokens */
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
    /* dark tokens */
  }
}
```

Both the light block and the dark block always emit the exact same set of token names (falling back to the mode's base value for any token that only changed in the other mode), so a light token on `:root` can never leak into dark mode.

`DOCUMENT.head.appendChild(style)` inserts `#ruby-palette` and `#ruby-config` at the end of `<head>`, strictly after the app's bundled stylesheet (`<link rel="stylesheet" href="styles.css">` containing `@use '@reazndev/ruby-ui/styles/ruby'`), on both SSR and client hydration. Proof that `#ruby-palette` wins in every theme mode:

- **Light (OS light, or explicit `<html data-theme="light">`)**: `ruby.scss` `:root, [data-theme='light']` is `(0,1,0)`; `#ruby-palette` `:root, [data-theme='light']` is `(0,1,0)` later in source order -> `#ruby-palette` wins.
- **Explicit dark (`<html data-theme="dark">`, OS light)**: `ruby.scss` `[data-theme='dark']` is `(0,1,0)`; `#ruby-palette` `[data-theme='dark']` is `(0,1,0)` later in source order (and after `#ruby-palette`'s own `:root` block) -> `#ruby-palette` wins.
- **Explicit dark (`<html data-theme="dark">`, OS dark)**: `ruby.scss` `:root:not([data-theme='light'])` is `(0,2,0)`; `#ruby-palette` `:root:not([data-theme='light'])` is `(0,2,0)` later in source order -> `#ruby-palette` wins.
- **System dark (`<html>` with no `data-theme`, OS dark)**: `ruby.scss` `:root:not([data-theme='light'])` is `(0,2,0)`; `#ruby-palette` `:root:not([data-theme='light'])` is `(0,2,0)` later in source order -> `#ruby-palette` wins.
- **Scoped theme subtrees (`<section data-theme="light">` inside dark, or `<section data-theme="dark">` inside light)**: `#ruby-palette` emits `[data-theme='light']` and `[data-theme='dark']` at `(0,1,0)` after `ruby.scss`'s matching rules -> `#ruby-palette` wins inside the subtree.

**What `<style id="ruby-config">` emits**:

```css
:root {
  /* only the style knobs and --ruby-vt-shift actually set */
}
```

Proof that `#ruby-config` wins in light, explicit dark, and system dark:

- Every token written by `#ruby-config` (`--r`, `--r-card`, `--r-float`, `--r-tip`, `--smooth`, `--density`, `--float-pad`, `--card-pad`, `--depth`, `--hl`, `--grad`, `--ring`, `--glass`, `--font`, `--font-mono`, `--focus-width`, `--focus-offset`, `--ruby-vt-shift`) is theme-independent and is declared only on `:root` (`0,1,0`) in `_tokens.scss` (none appear in `_theme.scss`'s dark block).
- Two existing local overrides must be normalized in Step 1 so `#ruby-config` at `:root` (`0,1,0`) wins cleanly:
  1. `card.scss` currently declares `--card-pad: 16px 18px 18px;` on `.ruby-card`, which would shadow `:root`. Step 1 promotes `--card-pad: 16px 18px 18px` to `:root` in `_tokens.scss` and removes the local declaration from `.ruby-card` (`--ruby-card-padding` still wins per card).
  2. `effects.scss` currently declares `--ruby-vt-shift: 24px;` under `:root[data-ruby-vt]` (specificity `0,2,0`), which would beat `#ruby-config`'s `:root` (`0,1,0`). Step 1 changes `effects.scss` to read `var(--ruby-vt-shift, 24px)` instead of re-declaring it under `:root[data-ruby-vt]`.

#### 2. Complete list of tokens emitted by `withRubyPalette`

1. **When `accent` is set** (15 tokens per mode, fixing p04 findings 02 and 03):
   - Brand scale: `--ruby-100`, `--ruby-200`, `--ruby-300`, `--ruby-400`, `--ruby-500`, `--ruby-600`, `--ruby-700` (exact input hex), `--ruby-800`, `--ruby-900`, `--ruby-1000`.
   - Dark accent text step: `--ruby-bright` (used by `_theme.scss`'s dark `--accent-fg: color-mix(in oklab, var(--ruby-bright), #fff 15%)`, so dark links, radio dots, switch icons, and selection follow the new brand instead of staying red).
   - Deep shade and primary paint: `--ruby-deep`, `--ruby-on` (WCAG contrast-checked `#ffffff` or `#111111`), `--pri-fg` (`#ffffff` or `#111111`), and `--pri-ink` (space-separated RGB triplet derived from `--ruby-deep`, used by `--pri-drop` and `--pri-drop-hover` primary button shadows).
   - All dependent roles (`--accent`, `--accent-fg`, `--pri-top`, `--pri-bot`, `--pri-ring`, `--pri-drop`, `--pri-hover-*`, `--selection-bg`) reference these 15 tokens via `var(...)` in `_theme.scss`, so they update automatically.

2. **When `ground` is set** (neutral scale and all surface layer bundles, fixing p04 finding 04):
   - Because surface layers in `_layers.scss` are generated literals rather than `var(--gray-*)` formulas, `withRubyPalette({ ground })` recolors every neutral hex (OKLCH chroma `<= 0.03`) in the static base table generated by `tools/tokens/export-scss.js` from `tools/tokens/palette.json` and `tools/tokens/layers.js`:
     - Gray scale (10 tokens): `--gray-100` through `--gray-1000`.
     - Page background scale (2 tokens): `--bg-100`, `--bg-200`.
     - Ground, raised control, and float layer fills (11 tokens): `--g0-top`, `--g0-bot`, `--p1-top`, `--p1-bot`, `--p1-hover-top`, `--p1-hover-bot`, `--f1-top`, `--f1-bot`, `--l-0-bg`, `--l-p1-bg`, `--l-f1-bg`.
     - Lowered well contexts (15 tokens): `--n1-top`, `--n1-bot`, `--l-n1-bg`, plus the four context copies prefixed `ground-`, `deep-`, `raised-`, and `raised-deep-` (`--*-n1-top`, `--*-n1-bot`, `--*-l-n1-bg`). (`--deeper-*` tokens are `var(--deep-*)` aliases and follow automatically; `--page` and `--fg*` are `var(--l-0-bg)` / `var(--gray-*)` aliases and follow automatically.)
     - Neutral shadow and hairline ink (1 token): `--ink`. Today `tools/tokens/layers.js` sets `--ink: 36 30 24` in light mode (`0 0 0` in dark) and hard-codes `36 30 24` inside `--hover-fill`, `--row-line`, and `--shape-filter`. Step 3 updates `tools/tokens/layers.js` so `--hover-fill`, `--row-line`, and `--shape-filter` reference `var(--ink)` (zero visual change in the default theme) and has `neutralTokens` emit a ground-tinted `--ink` RGB triplet in light mode so borders, row lines, hover fills, and drop shadows also shift from warm brown to the chosen neutral hue.
   - Confirmed against `tools/tokens/palette.json` and `tools/tokens/layers.js`: with `--ink` added, the generated `palette-base.ts` table covers 100% of neutral and surface layer tokens in both light and dark modes (39 tokens per mode).

#### 3. Motion speed: presets, default speed, and single source of truth

- `provideRuby({ motion: { speed: 'swift' } })` solves p04 finding 06: it sets the app's default speed preset without writing `localStorage['ru-speed']` and without overriding `prefers-reduced-motion: reduce` (unless the app explicitly sets `respectReducedMotion: false`). User picks via `RubyMotion.setSpeed()` still take precedence once chosen.
- **Custom arbitrary speed factors (such as `--speed: 0.3` in CSS or `speed: 0.3` in config) are a stated non-goal.** Motion rule 8 specifies four tuned presets (`'instant'` = `0`, `'swift'` = `0.55`, `'default'` = `0.875`, `'calm'` = `1.35`) so every app stays inside tested motion timings and `ruby-appearance-settings` maps 1-to-1 to the active preset.
- **Single source of the factor**: `RUBY_SPEEDS` in `projects/ui/src/lib/foundations/motion/motion.ts` is the authoritative table (mirrored by `$speeds` in `projects/ui/styles/_tokens.scss`, checked by a unit test so they cannot drift). `RubyMotion` drives CSS exclusively through `<html data-speed="0|1|2|3">`. Setting `--speed` directly in CSS is unsupported because JS animations (`RubyMotion.ms()` and `RubyMotion.factor()`) read `RUBY_SPEEDS[speed()]` rather than `getComputedStyle`, which would cause CSS and JS timings to drift.

#### 4. Density and padding (p04 finding 05)

Be explicit about what `style.density` (`--density`, default `0.95`) does and does not scale:

- **Scaled by `density`**:
  - Shared control heights: `--h-sm` (`28px`), `--h-md` (`34px`), `--h-lg` (`40px`), and `--h-row` (`32px`), rounded to even pixels via `dense()`.
  - Row and cell heights across data, list, picker, and navigation components (`ruby-table`, `ruby-list`, `ruby-selectable-list`, `ruby-sortable-list`, `ruby-tree`, `ruby-accordion`, `ruby-sidebar`, `ruby-command-menu`, `ruby-calendar`, `ruby-otp-input`, `ruby-field`, `ruby-chip`, `ruby-code-block`).
  - Layout gaps in `ruby-stack`, `ruby-section`, and `ruby-block` (`calc(var(--space-*) * var(--density, 1))`).
- **Not scaled by `density`**:
  - Container inner padding: cards (`--card-pad: 16px 18px 18px`), floating panels (`--float-pad: 4px`), dialogs (`22px` in `dialog.scss`), and well tab panels (`6px 10px 10px` in `tabs.scss`).
  - Horizontal button/tab padding, font sizes, and border radii.
- **Should `floatPadding` or `cardPadding` follow `density`?**
  - `floatPadding` (`--float-pad: 4px`): **No.** It is a fixed geometric inset that keeps inner menu/listbox row radii concentric with the float frame (`--row-r: calc(var(--r-float) - var(--float-pad))`). Multiplying `4px` by `0.82` or `1.15` produces fractional pixels and breaks concentric alignment.
  - `cardPadding` (`--card-pad: 16px 18px 18px`): **Keep independent in this plan.** Multiplying `16px 18px 18px` by the default `--density: 0.95` would shift every existing card by ~1px, and scaling cards without also scaling dialog padding and tab panel padding (which lacks a public `--ruby-tabs-panel-padding` token today, p04 finding 07) leaves containers inconsistent. Apps wanting denser or roomier cards pass `{ density: 0.85, cardPadding: '12px 14px 14px' }` together in `provideRuby({ style })`. Whether all container paddings should scale with `--density` normalized to `0.95` is logged under "Open questions".

### SSR prerequisites and no-flash design

Today `@reazndev/ruby-ui` does not server-render cleanly (p09 findings 01 to 03): `RubyMotion` writes `documentElement.dataset['speed']` and crashes under Domino (which has no `dataset`), causing every prerendered route to lose its page content; `RubyTheme` also writes `root.dataset['theme']`; `RubyIcon` calls unguarded `cancelAnimationFrame` and spreads non-iterable `svg.children` on Domino; and `RubyAnimateHeight` creates a `MutationObserver` in its constructor.

The project already uses `isPlatformBrowser(inject(PLATFORM_ID))` (in `layout/lazy.ts`, `navigation/instant-nav/instant-nav.ts`, `actions/fab.ts`, and `data/relative-time.ts`) plus `afterNextRender` / `afterRenderEffect` to guard browser-only code. Step 0 follows that exact pattern.

#### Prerequisite SSR fixes (in scope, Step 0)

Every code path this plan creates or modifies, plus `RubyIcon` (configured by `iconSet` and rendered inside buttons, pricing, and nearly every page):

1. `projects/ui/src/lib/foundations/motion/motion.ts`: replace `doc.documentElement.dataset['speed'] = ...` with `doc.documentElement.setAttribute('data-speed', ...)`; guard `matchMedia`, `localStorage`, `sessionStorage`, and `listen` with `isPlatformBrowser(inject(PLATFORM_ID))`.
2. `projects/ui/src/lib/foundations/theme/theme.ts`: replace `root.dataset['theme']` writes and `delete` with `root.setAttribute('data-theme', ...)` and `root.removeAttribute('data-theme')`; guard `matchMedia`, `addEventListener`, and `localStorage` with `isPlatformBrowser(inject(PLATFORM_ID))`.
3. `projects/ui/src/lib/foundations/config/config.ts` and `projects/ui/src/lib/foundations/theme/palette.ts` (new): use `setAttribute('data-ruby-palette', ...)` (never `.dataset`), guard `RubyShapeAnimator.redrawAll()` with `isPlatformBrowser(inject(PLATFORM_ID))`, and create managed `<style>` tags using Domino-safe DOM methods (`createElement`, `setAttribute`, `textContent`, `appendChild`).
4. `projects/ui/src/lib/icons/icon.ts`: guard `cancelAnimationFrame` and `requestAnimationFrame` with `isPlatformBrowser(inject(PLATFORM_ID))`, and replace `[...svg.children]` with indexed iteration over tracked `<path>` nodes (or `childNodes`) so resting `<path d="...">` elements render cleanly in server HTML without throwing.
5. `projects/ui/src/lib/effects/view-transitions.ts`: guard browser-only DOM/navigation APIs (`addEventListener`, `performance.now()`, `navigation`, view transitions) with `isPlatformBrowser(inject(PLATFORM_ID))`, replace `html.dataset['rubyVt*']` with `setAttribute` / `removeAttribute`, and attach `CSP_NONCE` to its temporary blur `<style>` tag.
6. `projects/ui/src/lib/pixel/core/palette.ts` and `projects/ui/src/lib/services/theme-watch.ts`: guard `MutationObserver` / `matchMedia` for SSR (`isPlatformBrowser` / feature check) and add `'data-ruby-palette'` to `attributeFilter` (note `pixel/core/palette.ts` is the active canvas watcher used by `RubyGradient` and pixel effects; `services/theme-watch.ts` is currently unreferenced per m02 finding 15, and guarding it prevents server crashes if anything injects it).

#### Out-of-scope SSR fixes (separate SSR track)

Tracked from p09 and m02, not touched by central config:

- `effects/animate-height.ts` (`MutationObserver` in constructor, p09 finding 02; used by `ruby-form-field`).
- `overlays/dialog.ts`, `overlays/menu.ts`, `feedback/toast/toast.ts` (`MutationObserver` in constructors; safe today only because portals open on the client).
- `media/compare.ts` and `effects/text-scramble.ts` (unguarded `cancelAnimationFrame` in `DestroyRef.onDestroy`).
- `effects/enter.ts` (`rubyInView` hidden at `opacity: 0` before scroll / without JS, p09 finding 06).
- `data/relative-time.ts` (frozen relative timestamps on statically prerendered pages, p09 finding 08).
- `feedback/auto-skeleton/auto-skeleton.ts` (sample rows rendered in SSR HTML, m02 CSP/SSR table).
- `foundations/shape/shape.ts` (module-level `uid` counter advancing across SSR requests, m02 CSP/SSR table).

#### No-flash behavior once Step 0 lands

1. **Managed `<style>` tags serialized by `@angular/ssr`**: `provideRuby` registers an initializer that synchronously writes `<style id="ruby-config">` (when `style` or `transitions.shift` is set) and `<style id="ruby-palette">` (when `withRubyPalette` is used) into `DOCUMENT.head` during bootstrap. Angular SSR serializes `DOCUMENT.head` into the HTML response so custom radii, padding, density, fonts, and brand/ground colors paint on frame 1 before JS loads. On hydration, `RubyConfig` and `RubyPalette` locate the existing `<style>` element by `id` and update it in place rather than duplicating it.
2. **Pure SSR-safe palette derivation**: moving palette derivation into the library replaces the showcase's `getComputedStyle` DOM probe with the generated static table `palette-base.ts`, making `paletteCss(ground, accent)` 100% pure, synchronous, and SSR-safe.
3. **Theme and speed attributes on `<html>`**:
   - When `theme.mode` is `'light'` or `'dark'`, `RubyTheme` writes `data-theme` via `setAttribute` during bootstrap so SSR HTML carries it. When `'system'`, it omits `data-theme` so `_theme.scss`'s `@media (prefers-color-scheme: dark)` paints dark mode before JS runs.
   - When `motion.speed` is configured, `RubyMotion` writes `data-speed` via `setAttribute` during bootstrap unless `respectReducedMotion` is true and no explicit speed was picked, in which case `_tokens.scss`'s `@media (prefers-reduced-motion: reduce)` sets `--speed: 0` before JS runs.
   - Server-rendered apps that know the user's preference from a cookie can pass `theme: { mode: cookieTheme, persist: false }` and `motion: { speed: cookieSpeed, persist: false }` per request for zero flash without any inline script.
4. **Returning users with `localStorage` overrides (`ru-theme`, `ru-speed`)**: the server cannot read `localStorage`. For apps relying on browser persistence instead of cookies, `docs/configuration.md` provides an ~8-line copy-paste inline `<script>` snippet for `index.html` (with a note to add the page's CSP nonce when using strict CSP) that copies stored `ru-theme` and `ru-speed` onto `<html>` before first paint.
5. **Shaped elements before hydration**: `_shape.scss` already paints a CSS fallback gradient, 1px ring, and CSS `border-radius` on `[data-layer]:not([data-shaped])`, reading the SSR-emitted `--r` and `--r-card` tokens until `[rubyShape]` upgrades them to G2 SVG outlines on hydration.

### Content security policy (CSP)

Today, `projects/ui` does not inject `CSP_NONCE` anywhere. Angular's own `SharedStylesHost` automatically applies `CSP_NONCE` to all `@Component` stylesheets (including `RubyEffectsStyles` and `RubySkeletonStyles`), while `projects/ui/src/lib/effects/view-transitions.ts` (line 367) manually creates a `<style>` element without a nonce (m02 and m04 finding 08).

1. **Shared nonce-aware `<style>` helper**: introduce one small helper `upsertManagedStyle(doc, id, css, nonce)` in `foundations/config/style-tag.ts` used by `RubyConfig` (`#ruby-config`), `RubyPalette` (`#ruby-palette`), and `RubyViewTransitions` (temporary blur style). Each caller reads Angular's `CSP_NONCE` token via `inject(CSP_NONCE, { optional: true })` from `@angular/core`.
2. **Server and client behavior with a nonce**:
   - **On the server (SSR)**: the app supplies a per-request nonce via `{ provide: CSP_NONCE, useValue: nonce }` in server providers or `ngCspNonce` on the root element. `upsertManagedStyle` calls `style.setAttribute('nonce', nonce)` before `doc.head.appendChild(style)`, so SSR serializes `<style id="ruby-config" nonce="...">` and `<style id="ruby-palette" nonce="...">` cleanly under `style-src 'self' 'nonce-...'` without `'unsafe-inline'`.
   - **On the client (hydration and live updates)**: Angular populates `CSP_NONCE` from `ngCspNonce` or the app's provider. On hydration, `upsertManagedStyle` reuses the existing `<style id="ruby-config">` / `<style id="ruby-palette">` element (keeping its valid nonce) and updates `textContent` in place; when creating a tag on the client (for example on a live `setStyle()` or `RubyPalette.set()` call), it sets `style.setAttribute('nonce', nonce)` before appending to `doc.head`.
3. **Fallback when no nonce is available under strict CSP**:
   - Angular itself requires `CSP_NONCE` (or `'unsafe-inline'`) to inject component `<style>` tags under strict `style-src`.
   - For static sites running strict `style-src 'self'` with externalized styles and no per-request nonces:
     - Leave `provideRuby({ style })` and `withRubyPalette(...)` unset. Neither `<style>` tag is created when unset.
     - Put global token overrides directly in the app's external `styles.scss` (served under `style-src 'self'`).
     - For custom brand/ground colors without runtime `<style>` tags, call the exported pure `paletteCss(ground, accent)` function once in a build script to emit a static `.css` file imported alongside `styles.scss`.
   - We do not silently fall back to `documentElement.style.setProperty(...)` because inline styles on `<html>` carry specificity `(1,0,0,0)` (breaking scoped `[data-theme]` overrides) and cannot express `@media (prefers-color-scheme: dark)` rules for `RubyPalette`.

### Runtime changes (live settings pages)

- **Style knobs**: call `inject(RubyConfig).setStyle({ radius: '10px', density: 0.9, smooth: 0.8 })` or `resetStyle()`. `RubyConfig` updates its signal, rewrites `<style id="ruby-config">`, and whenever a geometry-affecting token changes (`radius`, `cardRadius`, `floatRadius`, `tipRadius`, `floatPadding`, `smooth`, `density`, `focusWidth`, `focusOffset`), calls `RubyShapeAnimator.redrawAll()` (on the browser only) so every mounted `[rubyShape]` re-measures and repaints in one animation frame batch.
- **Colors**: call `inject(RubyPalette).set({ accent: '#2563eb', ground: '#f8fafc' })` or `reset()`. `RubyPalette` updates `<style id="ruby-palette">` (light, explicit dark, and system dark blocks) and increments `data-ruby-palette` on `<html>` via `setAttribute`. `pixel/core/palette.ts` (used by `RubyGradient` and pixel effects) and `services/theme-watch.ts` include `'data-ruby-palette'` in their `MutationObserver` `attributeFilter`, so canvas effects re-read the new tokens and redraw cleanly without the showcase's `class`-attribute hack.
- **Theme, speed, icon set, instant nav**: existing signals remain the live control points (`RubyTheme.mode.set(...)`, `RubyMotion.setSpeed(...)`, `RubyIconSet.set.set(...)`, `RubyInstantNav.enabled.set(...)`).
- **Labels**: stay creation-time (unchanged from `docs/labels.md`).

### Tree-shaking and cross-entry-point safety

- `provideRuby` lives in `@reazndev/ruby-ui` (root) and imports **zero** runtime code from `/navigation`, `/feedback`, `/overlays`, `/pickers`, `/effects`, `/icons`, or `palette.ts`. Type-only imports use relative paths (`../../services/labels`, `../../icons/format`), matching the rest of `projects/ui/src/lib` and erasing completely at compile time.
- Heavy opt-in capabilities are `withRuby*` feature functions exported from their own entry points. An app that never calls `withRubyInstantNav()` pays 0 bytes for `RubyInstantNav`, `RubyInstantNavLinks`, and `RouterPreloader`. An app that never calls `withRubyToaster()` pays 0 bytes for `ng-primitives/toast` and `RubyToast`. An app that never calls `withRubyPalette()` pays 0 bytes for OKLCH math and `palette-base.ts`.
- Passive options (`overlays`, `dates`, `transitions`) are plain data stored in `RUBY_CONFIG`. Components read `RUBY_CONFIG` only if those components are actually used.
- `dates.firstDayOfWeek` is read directly from `RUBY_CONFIG` by `pickers/dates.ts` (falling back to `provideDatePickerConfig`), so `provideRuby({ dates: { firstDayOfWeek: 7 } })` never pulls `ng-primitives/date-picker` into apps without calendars.
- `labels` writes to a tiny `RUBY_LABELS_OVERRIDE` token; `RUBY_LABELS_EN` is only bundled if a component calls `injectRubyLabels()`.
- **No NG3004 cross-entry-point risk**: tonight's testing found that using a directive as a `hostDirective` across entry points (`RubySidebarItem` using `RubyTooltipTrigger`) fails consumer builds with NG3004 when the directive lands in an unexported shared chunk. Checked against every symbol in this plan: this plan adds zero directives or components used across entry points. Every new symbol is a TypeScript type, an `InjectionToken`, a root `@Injectable` service, or a plain provider/feature function, and every cross-entry symbol is publicly exported from its entry point (`@reazndev/ruby-ui`, `/services`, `/icons`, `/navigation`, `/feedback`, `/effects`). A consumer-build test against the packed tarball enforces this directly.

### Typing

- Every option uses readonly interfaces, string literal unions (such as `RubySpeedName = 'instant' | 'swift' | 'default' | 'calm'` and `RubyFeatureKind = 'palette' | 'instant-nav' | 'keep-alive' | 'toaster' | 'panel-scrolling'`), and branded `RubyFeature<Kind>` return types so only valid features can be passed to `provideRuby`. No `const enum` is used anywhere (safe under `isolatedModules` and preserved in `.d.ts` output).
- Hex color inputs on `RubyPaletteConfig` use template literal type `` `#${string}` `` with runtime `#rrggbb` hex validation before writing CSS.

### Where this plan breaks from precedent

1. **Promoting color derivation into the library**: `docs/decisions.md` (2026-12-11) kept the site-palette tool in the showcase ("The library's tokens stay as they are"). This plan moves only the pure OKLCH color-derivation helper (`palette-css.ts`) into `@reazndev/ruby-ui` behind the opt-in `withRubyPalette` feature, while leaving the Cloudflare Worker URL scraper in `tools/site-palette` and the showcase. Reason: configuring brand and ground colors centrally without hand-writing 15+ brand tokens and 39 neutral/layer tokens is a core part of the goal.
2. **Named speed presets alongside numeric indexes**: `RubyMotion` previously used numeric indexes `0 | 1 | 2 | 3` everywhere. Config accepts `'instant' | 'swift' | 'default' | 'calm'` as well as `0 | 1 | 2 | 3` so `app.config.ts` stays self-documenting.
3. **Promoting `--card-pad` to `:root`**: `card.scss` previously declared `--card-pad` locally on `.ruby-card`. Moving its default to `_tokens.scss` lets `style.cardPadding` govern card padding globally while `--ruby-card-padding` still wins per card.
4. **Pointing `--hover-fill`, `--row-line`, and `--shape-filter` at `var(--ink)`**: `tools/tokens/layers.js` previously hard-coded `36 30 24` in those three light-mode tokens. Pointing them at `var(--ink)` keeps default light rendering identical while allowing `withRubyPalette({ ground })` to shift light hairlines, hover fills, and shadows from warm to cool neutrals.
5. **Wiring `LOCALE_ID` into charts**: `charts/scale.ts` previously passed `undefined` to `Intl.NumberFormat` and `Intl.DateTimeFormat`, diverging from every other formatted component. Passing `LOCALE_ID` makes all formatted components follow Angular's locale consistently.

## Proposed public API

### Core symbols at a glance

| Symbol | Kind | What it is and when you touch it |
| --- | --- | --- |
| `provideRuby(options?, ...features)` | Function | App bootstrap entry point in `app.config.ts`. Call once in root `providers`. |
| `RubyConfigOptions` | TypeScript interface | Shape of the plain options object passed as the first argument to `provideRuby`. |
| `RUBY_CONFIG` | `InjectionToken<RubyConfigOptions>` | Read-only DI token holding the root options passed to `provideRuby`. Read by library internals; apps rarely inject it directly. |
| `RubyConfig` | Injectable service (`providedIn: 'root'`) | Runtime controller for reading and updating global style tokens (`style` signal, `setStyle()`, `resetStyle()`). Inject in live settings pages. |

### Precedence when called twice or mixed with existing `provideRuby*` functions

- **Calling `provideRuby(...)` twice in root `providers`**: `RUBY_CONFIG` is a single non-multi token, so the **later `provideRuby(...)` call wins** and replaces the earlier config (no deep merge), and later feature providers override earlier ones for the same tokens. In dev mode (`isDevMode()`), `provideRuby` detects a duplicate root call and logs a `console.warn` advising the developer to merge into one `provideRuby(...)` call.
- **Calling `provideRuby(...)` together with an existing `provideRuby*` function**:
  - **On a route or component subtree**: standalone `provideRubyLabels`, `provideRubyOverlays`, `provideRubyIconSet`, `provideDatePickerConfig`, and `provideShapeKinds` always win inside that subtree via Angular's hierarchical injector (`provideRubyLabels` merges its keys over `provideRuby({ labels })`).
  - **At the root (`app.config.ts`)**:
    - `provideRubyLabels(partial)` merges over `provideRuby({ labels })` regardless of order.
    - `provideRubyIconSet(set)` wins over `provideRuby({ iconSet })` regardless of order (`RubyIconSet` checks explicit `RUBY_ICON_SET`, then `RUBY_CONFIG.iconSet`, then `'lucide'`).
    - `provideRubyOverlays({ scrollBehavior })` wins over `provideRuby({ overlays: { scrollBehavior } })` regardless of order (`floatConfig` spreads `RUBY_CONFIG.overlays` first and `RUBY_OVERLAY_CONFIG` second, so `edgePadding` / `tooltip` / `hoverCard` from `provideRuby` are preserved).
    - `provideDatePickerConfig({ firstDayOfWeek })` wins over `provideRuby({ dates: { firstDayOfWeek } })` regardless of order.
    - Feature wrappers (`withRubyInstantNav`, `withRubyKeepAlive`, `withRubyToaster`, `withRubyPanelScrolling`) delegate to the exact same tokens as their standalone `provideRuby*` counterparts, so if both are listed at root, **whichever appears later in `providers` wins**.

### Type shapes and signatures

Type shapes and function signatures only (no implementations). Imports inside `projects/ui/src/lib` use relative paths matching the repo convention.

```ts
// --- @reazndev/ruby-ui (root entry, projects/ui/src/lib/foundations/config/config.ts) ---

import type { EnvironmentProviders, InjectionToken, Provider, Signal } from '@angular/core';
import type { RubyLabels } from '../../services/labels';
import type { RubyIconSource } from '../../icons/format';
import type { RubyThemeMode } from '../theme/theme';

export type RubySpeedName = 'instant' | 'swift' | 'default' | 'calm';
export type RubySpeedIndex = 0 | 1 | 2 | 3;
export type RubySpeedInput = RubySpeedName | RubySpeedIndex;

export interface RubyThemeConfig {
  /** Starting theme when no user pick is stored. Default `'system'`. */
  readonly mode?: 'system' | RubyThemeMode;
  /** Remember user theme picks in localStorage (`ru-theme`). Default `true`. */
  readonly persist?: boolean;
}

export interface RubyMotionConfig {
  /** Default speed preset when no user pick is stored. Default `'default'` (index 2, 0.875x). */
  readonly speed?: RubySpeedInput;
  /** Start at Instant under `prefers-reduced-motion: reduce` until picked this session. Default `true`. */
  readonly respectReducedMotion?: boolean;
  /** Remember user speed picks in localStorage (`ru-speed`). Default `true`. */
  readonly persist?: boolean;
}

export interface RubyStyleConfig {
  /** Control radius (`--r`). Default `'999px'`. */
  readonly radius?: string;
  /** Card and modal radius (`--r-card`). Default `'20px'`. */
  readonly cardRadius?: string;
  /** Non-modal float radius (`--r-float`). Default `'14px'`. */
  readonly floatRadius?: string;
  /** Plain tooltip radius (`--r-tip`). Default `'10px'`. */
  readonly tipRadius?: string;
  /** G2 corner smoothing (`--smooth`, 0 to 1). Default `0.6`. */
  readonly smooth?: number;
  /** Control height, row height, and layout gap multiplier (`--density`). Does not scale container padding. Default `0.95`. */
  readonly density?: number;
  /** Padding of menus, listboxes, and pick panels (`--float-pad`). Default `'4px'`. */
  readonly floatPadding?: string;
  /** Default card padding (`--card-pad`). Default `'16px 18px 18px'`. */
  readonly cardPadding?: string;
  /** Shadow strength (`--depth`). Default `0.45`. */
  readonly depth?: number;
  /** Top highlight strength (`--hl`). Default `0.6`. */
  readonly highlight?: number;
  /** Raised-fill gradient strength (`--grad`). Default `0.35`. */
  readonly gradient?: number;
  /** 1px ring strength (`--ring`). Default `1.15`. */
  readonly ring?: number;
  /** Frosted floating layer strength (`--glass`). Default `0`. */
  readonly glass?: number;
  /** UI font stack (`--font`). Default Figtree Round stack. */
  readonly font?: string;
  /** Monospace font stack (`--font-mono`). Default Paper Mono stack. */
  readonly fontMono?: string;
  /** Focus outline width (`--focus-width`). Default `'2px'`. */
  readonly focusWidth?: string;
  /** Focus outline offset (`--focus-offset`). Default `'1px'`. */
  readonly focusOffset?: string;
}

export interface RubyTooltipDefaults {
  /** Default `450` ms. */
  readonly showDelay?: number;
  /** Default `60` ms. */
  readonly hideDelay?: number;
  /** Default `450` ms. */
  readonly cooldown?: number;
}

export interface RubyHoverCardDefaults {
  /** Default `500` ms. */
  readonly showDelay?: number;
  /** Default `200` ms. */
  readonly hideDelay?: number;
}

export interface RubyOverlaysConfig {
  /** Open float behavior on page scroll. Unset keeps per-float defaults. */
  readonly scrollBehavior?: 'block' | 'reposition' | 'close';
  /** Minimum distance between shifted floats and viewport edges, in px. Default `8`. */
  readonly edgePadding?: number;
  readonly tooltip?: RubyTooltipDefaults;
  readonly hoverCard?: RubyHoverCardDefaults;
}

export interface RubyDatesConfig {
  /** 1 (Monday) through 7 (Sunday). Default `1`. */
  readonly firstDayOfWeek?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  /** Default 12-hour clock for `ruby-time-field`. Default `false`. */
  readonly hour12?: boolean;
  /** Default ISO 4217 currency code for `ruby-pricing`. Default `'EUR'`. */
  readonly currency?: string;
}

export interface RubyTransitionsConfig {
  /** Enable or disable route transitions when `withRubyViewTransitions()` is active. Default `true`. */
  readonly enabled?: boolean;
  /** Default mode for `[rubyRouteTransition]` when no value is bound. Default `'x'`. */
  readonly defaultAxis?: 'x' | 'y' | 'morph';
  /** Slide travel distance in px (`--ruby-vt-shift` and `RouteSwap`). Default `24`. */
  readonly shift?: number;
}

/** Root configuration object accepted by `provideRuby`. */
export interface RubyConfigOptions {
  readonly theme?: RubyThemeConfig;
  readonly motion?: RubyMotionConfig;
  readonly style?: RubyStyleConfig;
  readonly iconSet?: RubyIconSource;
  readonly labels?: Partial<RubyLabels>;
  readonly overlays?: RubyOverlaysConfig;
  readonly dates?: RubyDatesConfig;
  readonly transitions?: RubyTransitionsConfig;
}

export type RubyFeatureKind =
  | 'palette'
  | 'instant-nav'
  | 'keep-alive'
  | 'toaster'
  | 'panel-scrolling';

export interface RubyFeature<Kind extends RubyFeatureKind = RubyFeatureKind> {
  readonly kind: Kind;
  readonly providers: readonly (Provider | EnvironmentProviders)[];
}

export declare const RUBY_CONFIG: InjectionToken<RubyConfigOptions>;

export declare function provideRuby(
  config?: RubyConfigOptions,
  ...features: readonly RubyFeature[]
): EnvironmentProviders;

/** Runtime service for reading and updating global style tokens. */
export declare class RubyConfig {
  readonly options: RubyConfigOptions;
  readonly style: Signal<Readonly<RubyStyleConfig>>;
  setStyle(patch: Partial<RubyStyleConfig>): void;
  resetStyle(): void;
}

// --- Root-entry opt-in palette feature (@reazndev/ruby-ui) ---

export interface RubyPaletteConfig {
  /** Brand accent color as `#rrggbb`. Default `'#a50f18'`. */
  readonly accent?: `#${string}` | null;
  /** Neutral ground tint as `#rrggbb`. Default warm neutral (`#eceae6` light / `#161513` dark). */
  readonly ground?: `#${string}` | null;
}

export declare function withRubyPalette(palette: RubyPaletteConfig): RubyFeature<'palette'>;

/** Pure, SSR-safe stylesheet builder for custom brand/ground colors (also usable in build scripts). */
export declare function paletteCss(palette: RubyPaletteConfig): string;

export declare class RubyPalette {
  readonly palette: Signal<Readonly<RubyPaletteConfig>>;
  set(palette: RubyPaletteConfig): void;
  reset(): void;
}

// --- Feature entry points ---

// @reazndev/ruby-ui/navigation
export interface RubyInstantNavOptions {
  readonly enabled?: boolean;     // default true
  readonly viewport?: boolean;    // default true
  readonly intent?: boolean;      // default true
  readonly hoverDelay?: number;   // default 50
  readonly concurrency?: number;  // default 2
  readonly cacheMaxAge?: number;  // default 30_000 (RubyNavCache default TTL)
}
export declare function withRubyInstantNav(options?: RubyInstantNavOptions): RubyFeature<'instant-nav'>;
export declare function withRubyKeepAlive(options?: RubyKeepAliveOptions): RubyFeature<'keep-alive'>;

// @reazndev/ruby-ui/feedback
export interface RubyToasterConfig extends Partial<RubyToasterDefaults> {
  readonly maxToasts?: number;    // default 3
  readonly gap?: number;          // default 12
  readonly offset?: number;       // default 24
}
export declare function withRubyToaster(options?: RubyToasterConfig): RubyFeature<'toaster'>;

// @reazndev/ruby-ui/services
export declare function withRubyPanelScrolling(): RubyFeature<'panel-scrolling'>;

// @reazndev/ruby-ui/effects (stays a RouterFeature for provideRouter; reads RUBY_CONFIG.transitions)
export declare function withRubyViewTransitions(options?: RubyTransitionsConfig): ViewTransitionsFeature;
```

### Option reference (current value replaced)

| Option | Type | Default | Replaces |
| --- | --- | --- | --- |
| `theme.mode` | `'system' \| 'light' \| 'dark'` | `'system'` | Hard-coded device-only start in `RubyTheme` |
| `theme.persist` | `boolean` | `true` | Always-on `ru-theme` `localStorage` writes in `RubyTheme` |
| `motion.speed` | `RubySpeedInput` | `'default'` (`2`, factor `0.875`) | Hard-coded `DEFAULT_SPEED = 2` in `RubyMotion` |
| `motion.respectReducedMotion` | `boolean` | `true` | Always-on reduced-motion check in `RubyMotion` |
| `motion.persist` | `boolean` | `true` | Always-on `ru-speed` `localStorage` writes in `RubyMotion` |
| `style.radius` | `string` | `'999px'` | `--r` in `_tokens.scss` |
| `style.cardRadius` | `string` | `'20px'` | `--r-card` in `_tokens.scss` |
| `style.floatRadius` | `string` | `'14px'` | `--r-float` in `_tokens.scss` |
| `style.tipRadius` | `string` | `'10px'` | `--r-tip` in `_tokens.scss` |
| `style.smooth` | `number` | `0.6` | `--smooth` in `_tokens.scss` |
| `style.density` | `number` | `0.95` | `--density` in `_tokens.scss` |
| `style.floatPadding` | `string` | `'4px'` | `--float-pad` in `_tokens.scss` |
| `style.cardPadding` | `string` | `'16px 18px 18px'` | `--card-pad-default` on `:root` (read into the card's local `--card-pad`) |
| `style.depth` | `number` | `0.45` | `--depth` in `_tokens.scss` |
| `style.highlight` | `number` | `0.6` | `--hl` in `_tokens.scss` |
| `style.gradient` | `number` | `0.35` | `--grad` in `_tokens.scss` |
| `style.ring` | `number` | `1.15` | `--ring` in `_tokens.scss` |
| `style.glass` | `number` | `0` | `--glass` in `_tokens.scss` |
| `style.font` | `string` | Figtree Round stack | `--font` in `_tokens.scss` |
| `style.fontMono` | `string` | Paper Mono stack | `--font-mono` in `_tokens.scss` |
| `style.focusWidth` | `string` | `'2px'` | `--focus-width` in `_tokens.scss` |
| `style.focusOffset` | `string` | `'1px'` | `--focus-offset` in `_tokens.scss` |
| `iconSet` | `'lucide' \| 'hugeicons'` | `'lucide'` | `provideRubyIconSet(...)` / `RUBY_ICON_SET` |
| `labels` | `Partial<RubyLabels>` | `RUBY_LABELS_EN` | `provideRubyLabels(...)` |
| `overlays.scrollBehavior` | `'block' \| 'reposition' \| 'close'` | `undefined` | `provideRubyOverlays({ scrollBehavior })` |
| `overlays.edgePadding` | `number` | `8` | Hard-coded `EDGE_PADDING = 8` in `overlays/float.ts` |
| `overlays.tooltip` | `RubyTooltipDefaults` | `{ showDelay: 450, hideDelay: 60, cooldown: 450 }` | Hard-coded config in `overlays/tooltip.ts` |
| `overlays.hoverCard` | `RubyHoverCardDefaults` | `{ showDelay: 500, hideDelay: 200 }` | Hard-coded config in `overlays/hover-card.ts` |
| `dates.firstDayOfWeek` | `1..7` | `1` (Monday) | ng-primitives `provideDatePickerConfig({ firstDayOfWeek })` |
| `dates.hour12` | `boolean` | `false` | Hard-coded `hour12 = input(false)` in `time-field.ts` |
| `dates.currency` | `string` | `'EUR'` | Hard-coded `currency = input('EUR')` in `pricing.ts` |
| `transitions` | `RubyTransitionsConfig` | `{ enabled: true, defaultAxis: 'x', shift: 24 }` | Hard-coded `SHIFT = 24` / `--ruby-vt-shift` / `'x'` in `view-transitions.ts`, `route-swap.ts`, `effects.scss` |
| `withRubyPalette` | `RubyPaletteConfig` | `{ accent: null, ground: null }` | Showcase-only `SitePalette` / manual `--ruby-*`, `--pri-*`, and `--gray-*` / layer overrides |
| `withRubyInstantNav` | `RubyInstantNavOptions` | `{ enabled: true, viewport: true, intent: true, hoverDelay: 50, concurrency: 2, cacheMaxAge: 30000 }` | `provideRubyInstantNav(...)` and hard-coded `maxAge = 30_000` in `nav-cache.ts` |
| `withRubyKeepAlive` | `RubyKeepAliveOptions` | `{ max: 5 }` | `provideRubyKeepAlive(...)` |
| `withRubyToaster` | `RubyToasterConfig` | `{ placement: 'bottom-end', duration: 4000, maxToasts: 3, gap: 12, offset: 24 }` | `provideRubyToaster(...)` and hard-coded `provideToastConfig(...)` args |
| `withRubyPanelScrolling` | none | off | `provideRubyPanelScrolling()` |

## Left for later

Cut to keep the API small until a concrete caller asks for them:

- `provideRubyScope`: existing subtree providers (`provideRubyLabels`, `provideRubyOverlays`, `provideRubyIconSet`) already cover per-route and per-component overrides.
- `[rubyStyle]` directive: plain CSS rules on a container already cover subtree tokens; the frozen derived variables (`--h-sm`, `--h-md`, `--h-lg`, `--h-row`, `--r-icon`, `--row-r`) are fixed cheaply in CSS via `@mixin tokens.derived` and `[data-ruby-scope]` instead of a directive.
- `withRubyShapeKinds`: pure rename of `provideShapeKinds`, which already works at root and on subtrees.
- `lazy`, `stagger`, `scrollFade`, and `skeleton` config groups: no caller or tester asked for app-wide defaults for these yet; their per-directive inputs stay the public surface.
- `RUBY_INIT_SCRIPT`: an ~8-line documented inline `<script>` snippet in `docs/configuration.md` solves the pre-hydration `localStorage` flash without exporting a TypeScript string constant that `index.html` cannot import directly.
- Per-component input defaults (`provideRubyDefaults` from `c02-display-data-system-12`, such as default `table.density` or `accordion.look`): separate follow-up once component-level demand is concrete.
- Custom arbitrary motion speed factors (`--speed` override): stated non-goal; the four presets in `RUBY_SPEEDS` remain the single source of truth.
- Font preloading API: stays in `index.html` where the browser preload scanner runs before CSS and JS.

## Migration and deprecation

Nothing breaks for current users.

| Existing API | Status after change | Notes |
| --- | --- | --- |
| `provideRubyLabels` | Kept, not deprecated | Still works at root and in component/route `providers`; merges over `provideRuby({ labels })`. |
| `provideRubyOverlays` | Kept, not deprecated | Still works at root and in component/route `providers`; merges over `RUBY_CONFIG.overlays`. |
| `provideRubyIconSet` | Kept, not deprecated | Still works; `RubyIconSet` checks explicit `RUBY_ICON_SET`, then `RUBY_CONFIG.iconSet`, then `'lucide'`. |
| `provideShapeKinds` | Kept, not deprecated | Continues working standalone at root or on subtrees. |
| `provideRubyInstantNav` | Kept; docs recommend `withRubyInstantNav` inside `provideRuby` | `withRubyInstantNav` calls `provideRubyInstantNav` internally. |
| `provideRubyKeepAlive` | Kept; docs recommend `withRubyKeepAlive` inside `provideRuby` | `withRubyKeepAlive` calls `provideRubyKeepAlive` internally. |
| `provideRubyToaster` | Kept (extended to accept `maxToasts`, `gap`, `offset`); docs recommend `withRubyToaster` | `withRubyToaster` calls `provideRubyToaster` internally; `zIndex` stays `60`. |
| `provideRubyPanelScrolling` | Kept; docs recommend `withRubyPanelScrolling` inside `provideRuby` | `withRubyPanelScrolling` calls `provideRubyPanelScrolling` internally. |
| `withRubyViewTransitions` | Kept in `provideRouter(...)`, enhanced to read `RUBY_CONFIG.transitions` | Zero change needed for existing callers. |
| `provideDatePickerConfig` | Still respected | `appFirstDayOfWeek()` checks explicit `provideDatePickerConfig` first, then `RUBY_CONFIG.dates.firstDayOfWeek`, then `1`. |
| CSS tokens (`--r`, `--density`, `--ruby-*`, etc.) | Unchanged | Stylesheet overrides work as before; `provideRuby({ style })` writes the exact same token names. |
| Storage keys (`ru-theme`, `ru-speed`, `ru-speed-chosen`) | Unchanged | Returning users keep their saved theme and speed. |

**Deprecation path**: keep all existing `provideRuby*` functions working without `@deprecated` warnings in v0.x/v1.0 so apps can migrate incrementally and component-level overrides (`provideRubyLabels`, `provideRubyOverlays`, `provideShapeKinds`) remain ergonomic. Document `provideRuby(...)` as the primary setup on `/installation` and in component guides, and only consider soft-deprecating the root-only `provideRubyInstantNav`, `provideRubyKeepAlive`, `provideRubyToaster`, and `provideRubyPanelScrolling` in a later major release if adoption warrants it.

## Implementation steps

Execute in order. Each step is self-contained and leaves the repo passing lint, unit tests, and builds.

### Step 0: server-safe prerequisites on touched code paths and prerender smoke test

- **Files**:
  - `projects/ui/src/lib/foundations/motion/motion.ts`: write `data-speed` via `doc.documentElement.setAttribute('data-speed', ...)`; guard `matchMedia`, `localStorage`, `sessionStorage`, and `listen` with `isPlatformBrowser(inject(PLATFORM_ID))`.
  - `projects/ui/src/lib/foundations/theme/theme.ts`: write/remove `data-theme` via `setAttribute('data-theme', ...)` and `removeAttribute('data-theme')`; guard `matchMedia`, `addEventListener`, and `localStorage` with `isPlatformBrowser(inject(PLATFORM_ID))`.
  - `projects/ui/src/lib/icons/icon.ts`: guard `cancelAnimationFrame` and `requestAnimationFrame` with `isPlatformBrowser(inject(PLATFORM_ID))`, and replace `[...svg.children]` with indexed iteration over tracked `<path>` elements so resting `<path d="...">` markup renders on the server without throwing on Domino.
  - `projects/ui/src/lib/effects/view-transitions.ts`: guard browser-only DOM/navigation APIs (`addEventListener`, `performance.now()`, `navigation`, view transitions) with `isPlatformBrowser(inject(PLATFORM_ID))`, replace `html.dataset['rubyVt*']` with `setAttribute`/`removeAttribute`, and inject optional `CSP_NONCE` for its dynamic blur `<style>` element.
  - `projects/ui/src/lib/pixel/core/palette.ts` and `projects/ui/src/lib/services/theme-watch.ts`: guard `MutationObserver` / `matchMedia` for SSR and add `'data-ruby-palette'` to `attributeFilter`.
- **Tests**:
  - Unit specs verifying `RubyMotion`, `RubyTheme`, `RubyIcon`, `RubyViewTransitions`, and `RubyThemeWatch` instantiate and destroy cleanly under `PLATFORM_ID = 'server'` with no `.dataset`, `requestAnimationFrame`, `cancelAnimationFrame`, or `MutationObserver` globals.
  - Prerender smoke test: a minimal `@angular/ssr` app with one prerendered route per touched entry point (`@reazndev/ruby-ui`, `/icons`, `/services`, `/overlays`, `/pickers`, `/blocks`, `/feedback`, `/effects`, `/navigation`, `/charts`); `ng build` must exit 0 with zero server errors printed, and every generated HTML file must contain the route's rendered page content and resting icon `<path d="...">` markup.

### Step 1: core config token, `provideRuby`, `RubyConfig`, CSP helper, and SCSS updates

- **Files**:
  - `projects/ui/src/lib/foundations/config/style-tag.ts` (new): shared `upsertManagedStyle(doc, id, css, nonce)` helper that reuses an existing `<style id>` on hydration, sets `nonce` via `setAttribute('nonce', nonce)` when `CSP_NONCE` is provided, and appends to `doc.head` after bundled stylesheets.
  - `projects/ui/src/lib/foundations/config/config.ts` (new): `RUBY_CONFIG`, `RUBY_LABELS_OVERRIDE`, `RubyConfigOptions`, `RubyStyleConfig`, `RubyFeatureKind` (string literal union), `RubyFeature`, `makeRubyFeature`, `provideRuby` (with dev-mode duplicate-call warning), `RubyConfig` (browser-guarded `redrawAll()`).
  - `projects/ui/src/lib/foundations/shape/animator.ts`: add `redrawAll()`.
  - `projects/ui/src/lib/foundations/index.ts`: export config types, `RUBY_CONFIG`, `provideRuby`, `RubyConfig`.
  - `projects/ui/styles/_tokens.scss`, `projects/ui/styles/ruby.scss`, `projects/ui/src/lib/layout/card.scss`, `projects/ui/src/lib/effects/effects.scss`:
    - Add `$fonts: true !default` guard in `ruby.scss`.
    - Promote `--card-pad: 16px 18px 18px` to `:root` in `_tokens.scss` and remove the local `--card-pad` declaration on `.ruby-card` in `card.scss`.
    - Add `@mixin derived` in `_tokens.scss` and `[data-ruby-scope] { @include tokens.derived; }` in `ruby.scss` so subtrees overriding `--density`, `--r`, `--r-float`, or `--float-pad` recompute `--h-sm`, `--h-md`, `--h-lg`, `--h-row`, `--r-icon`, and `--row-r` in pure CSS.
    - Replace `:root[data-ruby-vt] { --ruby-vt-shift: 24px; }` in `effects.scss` with `var(--ruby-vt-shift, 24px)` so `:root { --ruby-vt-shift: ... }` in `#ruby-config` wins cleanly.
- **Tests** (`projects/ui/src/lib/foundations/config/config.spec.ts`):
  - `provideRuby({ style })` writes `<style id="ruby-config">` in `DOCUMENT.head` with `:root` CSS variables and reuses an existing `#ruby-config` tag on hydration without duplicating it.
  - `provideRuby({})` with no `style` or `transitions.shift` creates no `<style id="ruby-config">` tag.
  - With `{ provide: CSP_NONCE, useValue: 'n123' }`, `#ruby-config` receives `nonce="n123"` on server and client.
  - `RubyConfig.setStyle()` updates CSS variables and calls `RubyShapeAnimator.redrawAll()` only when geometry tokens change; `resetStyle()` restores initial config values.
  - Calling `provideRuby` twice logs a dev-mode warning and the later call wins.
  - Extend the Step 0 prerender test to configure `provideRuby({ style: { radius: '10px' } })` and assert every prerendered HTML file contains `<style id="ruby-config">`.

### Step 2: wire `RubyTheme` and `RubyMotion` to `RUBY_CONFIG`

- **Files**:
  - `projects/ui/src/lib/foundations/theme/theme.ts`: read `RUBY_CONFIG.theme` (`mode`, `persist`). Support `'system' | 'light' | 'dark'` defaults and disabling `localStorage` writes when `persist: false`.
  - `projects/ui/src/lib/foundations/motion/motion.ts`: read `RUBY_CONFIG.motion` (`speed`, `respectReducedMotion`, `persist`). Accept `RubySpeedName` (`'instant' | 'swift' | 'default' | 'calm'`) as well as numeric index `0..3`.
- **Tests** (`theme.spec.ts`, `motion.spec.ts`):
  - Default `theme.mode: 'dark'` writes `data-theme="dark"` via `setAttribute` even when device prefers light; `persist: false` skips `localStorage`.
  - Default `motion.speed: 'swift'` starts at index `1` without writing `localStorage`; `respectReducedMotion: true` still forces `0` when reduced motion matches; `respectReducedMotion: false` keeps the configured default; `persist: false` skips `localStorage` and `sessionStorage`.
  - Factor parity test: assert `RUBY_SPEEDS` factors equal `$speeds` in `projects/ui/styles/_tokens.scss`.

### Step 3: SSR-safe `RubyPalette` and `withRubyPalette`

- **Files**:
  - `tools/tokens/layers.js`: point light-mode `--hover-fill`, `--row-line`, and `--shape-filter` at `var(--ink)` (identical visual output for default `36 30 24`).
  - `tools/tokens/export-scss.js`: regenerate `_layers.scss` and write `projects/ui/src/lib/foundations/theme/palette-base.ts` containing all light and dark base neutral and layer paint source tokens (including `--ink`).
  - `projects/ui/src/lib/foundations/theme/palette.ts` (new): move pure OKLCH color math and `paletteCss` from `projects/showcase/src/app/site-palette/palette-css.ts`, remove DOM `getComputedStyle` probing, add ground-tinted light `--ink`, emit all 15 accent tokens (including `--ruby-bright`, `--ruby-deep`, `--pri-ink`, `--ruby-on`, `--pri-fg`) and all 39 neutral/layer tokens across `:root, [data-theme='light']`, `[data-theme='dark']`, and `@media (prefers-color-scheme: dark) { :root:not([data-theme='light']) }`, add `RubyPalette` service (`palette` signal, `set()`, `reset()`), `withRubyPalette()`, use `upsertManagedStyle` (with `CSP_NONCE`), and bump `data-ruby-palette` on `<html>` via `setAttribute`.
  - `projects/ui/src/lib/foundations/index.ts`: export `RubyPalette`, `withRubyPalette`, `RubyPaletteConfig`, `paletteCss`.
- **Tests**:
  - Unit spec (`projects/ui/src/lib/foundations/theme/palette.spec.ts`): `withRubyPalette({ accent, ground })` emits `<style id="ruby-palette">` with all three selector blocks, all 15 accent tokens, all neutral/layer tokens plus `--ink`, attaches `CSP_NONCE`, runs without `getComputedStyle` (SSR), rejects invalid non-hex values safely, and `set()` / `reset()` updates the stylesheet and bumps `data-ruby-palette` via `setAttribute`.
  - Playwright system-dark test: load a page with `ruby.scss` plus `withRubyPalette({ accent: '#0271f3', ground: '#f1f5f9' })`, no `data-theme` attribute on `<html>`, and `colorScheme: 'dark'`; assert computed `--ruby-700`, `--ruby-bright`, `--ruby-deep`, `--pri-ink`, `--accent-fg`, `--page`, `--n1-top`, and `--ink` match the custom dark palette (not ruby red or warm neutrals). Also check light mode, explicit `data-theme="dark"`, and a scoped `data-theme="light"` section.
  - Playwright CSP-nonce test: serve a page with `Content-Security-Policy: default-src 'self'; style-src 'self' 'nonce-<n>'; script-src 'self' 'nonce-<n>'` (no `'unsafe-inline'`), assert zero `securitypolicyviolation` events and that `#ruby-config` and `#ruby-palette` tokens apply.
  - Extend the prerender test with `withRubyPalette` and assert `<style id="ruby-palette">` appears in the prerendered HTML.

### Step 4: wire passive component defaults to `RUBY_CONFIG` and `LOCALE_ID` in charts

- **Files**:
  - `projects/ui/src/lib/services/labels.ts`: read `RUBY_LABELS_OVERRIDE` inside `RUBY_LABELS` factory so `provideRuby({ labels })` merges cleanly while `provideRubyLabels` still overrides on root or subtrees.
  - `projects/ui/src/lib/icons/icon-set.ts`: fall back to `RUBY_CONFIG.iconSet` before `'lucide'`; explicit `provideRubyIconSet` still wins.
  - `projects/ui/src/lib/overlays/float.ts`, `tooltip.ts`, `hover-card.ts`, `menu.ts`, `popover.ts`: read `RUBY_CONFIG.overlays` (`scrollBehavior`, `edgePadding`, `tooltip`, `hoverCard`) in `floatConfig()` and merge `RUBY_OVERLAY_CONFIG` (`provideRubyOverlays`) on top.
  - `projects/ui/src/lib/pickers/dates.ts`, `time-field.ts`, `blocks/pricing.ts`: read `RUBY_CONFIG.dates` (`firstDayOfWeek`, `hour12`, `currency`) as input defaults (`provideDatePickerConfig` and explicit element inputs still win).
  - `projects/ui/src/lib/effects/view-transitions.ts`, `route-swap.ts`: read `RUBY_CONFIG.transitions` (`enabled`, `defaultAxis`, `shift`) and emit `--ruby-vt-shift` via `#ruby-config` when `shift` is set.
  - `projects/ui/src/lib/charts/scale.ts`, `chart.ts`: pass `inject(LOCALE_ID)` into `Intl.NumberFormat` and `Intl.DateTimeFormat`.
- **Tests**:
  - Unit specs verifying each group reads root `provideRuby` defaults, lets standalone subtree `provideRuby*` win, and lets per-element inputs win (for example `<ruby-time-field [hour12]="true">` overrides `dates.hour12: false`, `<ruby-chip removeLabel="X">` overrides `labels`).
  - Precedence spec verifying mixing `provideRuby` with `provideRubyLabels`, `provideRubyOverlays`, `provideRubyIconSet`, and `provideDatePickerConfig` at root follows the documented rules regardless of provider order.
  - Chart locale spec verifying Angular's `{ provide: LOCALE_ID, useValue: 'de-CH' }` formats numbers and dates in `ruby-line-chart` (matching `ruby-sliding-number` and `ruby-date-picker`).
  - **Default parity spec**: assert that with `provideRuby()` (and with no `provideRuby()` call), every single default listed in "Option reference" resolves to today's exact hard-coded value (`edgePadding: 8`, tooltip `450/60/450`, hoverCard `500/200`, `firstDayOfWeek: 1`, `hour12: false`, `currency: 'EUR'`, `transitions: { enabled: true, defaultAxis: 'x', shift: 24 }`, `iconSet: 'lucide'`, `motion.speed: 2 / 0.875`, `theme.mode: 'system'`, plus every `style` token default).

### Step 5: add `withRuby*` feature wrappers and run packed consumer-build tests

- **Files**:
  - `projects/ui/src/lib/navigation/instant-nav/instant-nav.ts`, `nav-cache.ts`, `keep-alive.ts`, `navigation/index.ts`: add `withRubyInstantNav`, `withRubyKeepAlive`, wire `cacheMaxAge` into `RubyNavCache`.
  - `projects/ui/src/lib/feedback/toast/toaster.ts`, `feedback/index.ts`: extend `provideRubyToaster` with `maxToasts`, `gap`, `offset`; add `withRubyToaster`.
  - `projects/ui/src/lib/services/scroll-root.ts`, `services/index.ts`: add `withRubyPanelScrolling`.
- **Tests**:
  - Unit specs verifying `provideRuby({}, withRubyInstantNav(), withRubyKeepAlive({ max: 3 }), withRubyToaster({ placement: 'top-center', maxToasts: 5 }), withRubyPanelScrolling())` activates every feature identically to calling the standalone `provideRuby*` functions, and parity assertions for all feature defaults (`hoverDelay: 50`, `concurrency: 2`, `cacheMaxAge: 30_000`, `max: 5`, `placement: 'bottom-end'`, `duration: 4000`, `maxToasts: 3`, `gap: 12`, `offset: 24`).
  - **Consumer build against the packed tarball**: run `npx ng build ui`, run `npm pack` inside `dist/ui`, install the `.tgz` into a minimal standalone Angular 22 app that imports `provideRuby`, all `withRuby*` features, and components from touched entry points, and run `ng build`. Assert exit 0 and zero NG3004 or TypeScript errors.
  - **Tree-shaking check** on that packed consumer app: build with only `provideRuby({ motion: { speed: 'swift' } })` and verify `RubyInstantNav`, `RubyRouteReuse`, `NgpToastManager`, and `paletteCss` are absent from the production bundle.

### Step 6: adopt `provideRuby` in the showcase and update docs

- **Files**:
  - `projects/showcase/src/app/app.config.ts`: replace the five separate provider calls with one `provideRuby({}, withRubyInstantNav(), withRubyKeepAlive(), withRubyToaster(), withRubyPanelScrolling())` alongside `provideRouter(..., withRubyViewTransitions())`.
  - `projects/showcase/src/app/site-palette/site-palette.ts`: delegate CSS generation to the library's `RubyPalette` / `paletteCss` and delete the duplicate `projects/showcase/src/app/site-palette/palette-css.ts` (keep the Worker fetch + `localStorage` UI in `SitePalette`).
  - All doc files listed under "Docs to update" below.
- **Checks**:
  - `npx ng build ui`, `npx ng build showcase`, `npm run lint`, unit tests (including default parity), `npm run docs:check`, `npm run visual:check` (zero visual regressions expected since all defaults stay identical), Playwright system-dark and CSP-nonce checks, full SSR prerender check, and packed tarball consumer build.

## Docs to update

- **New doc**: `docs/configuration.md` covering `provideRuby`, `withRuby*` features, `RubyConfig`, `RubyPalette`, the complete navigation/prefetch/keep-alive/transitions `app.config.ts` plus shell/route/link checklist, SCSS `$fonts` and `[data-ruby-scope]`, SSR setup (including the ~8-line copy-paste `index.html` snippet and font `<link rel="preload">` weights), strict CSP with `CSP_NONCE` and zero-nonce fallback, and migration from individual providers.
- **API reference**: update `tools/api-docs/api-tail.md` with `RubyConfig`, `RubyPalette`, `paletteCss`, `provideRuby`, `withRubyPalette`, `withRubyInstantNav`, `withRubyKeepAlive`, `withRubyToaster`, `withRubyPanelScrolling`, and run `node tools/api-docs/extract.cjs && node tools/api-docs/gen.cjs` to regenerate `docs/api.md` and component API tables.
- **Top-level docs**:
  - `docs/README.md`: link `docs/configuration.md`.
  - `docs/design.md`: note `--card-pad` at `:root`, `$fonts` and `[data-ruby-scope]` in `ruby.scss`, what `--density` does and does not scale, and `provideRuby({ style })` / `withRubyPalette`.
  - `docs/motion.md`: document `motion.speed` presets (`'instant' | 'swift' | 'default' | 'calm'`), `respectReducedMotion`, `persist`, and that custom `--speed` factors are unsupported because `RUBY_SPEEDS` is the single source of truth.
  - `docs/restyling.md`: clarify global knobs via `provideRuby({ style })` vs per-component `--ruby-*` variables in CSS, document the `:root:not([data-theme='light'])` specificity rule for CSS-only brand overrides, and use package paths instead of repo paths.
  - `docs/labels.md`: note `provideRuby({ labels })` alongside `provideRubyLabels`.
  - `docs/icons.md`: note `provideRuby({ iconSet })` alongside `provideRubyIconSet`.
  - `docs/decisions.md`: add the ADR entry below.
- **Component guides** (update quick start / options notes to mention `provideRuby`):
  - `docs/components/instant-nav.md`
  - `docs/components/view-transitions.md`
  - `docs/components/toast-card.md`
  - `docs/components/icon.md`
  - `docs/components/sidebar.md`
  - `docs/components/date-picker.md`, `docs/components/date-range-picker.md`, `docs/components/calendar.md`, `docs/components/time-field.md`
  - `docs/components/tooltip.md`, `docs/components/hover-card.md`, `docs/components/context-menu.md`
  - `docs/components/theme-and-motion-settings.md`
  - `docs/components/card-and-notch-card.md`
- **Showcase installation page**: `projects/showcase/src/app/pages/installation/installation-page.ts` and `projects/showcase/src/app/kit/doc-content.ts` (including font preload notes), followed by `npm run docs:check`.
- **Changelog**: run `node tools/changelog/build.mjs` after committing with `Changelog: Added` and `Component:` trailers.

## ADR entry for `docs/decisions.md`

Yes, this needs an entry in `docs/decisions.md` because it sets the single configuration architecture for the library, defines the boundary between SCSS tokens, Angular DI (`LOCALE_ID`, `CSP_NONCE`), and TypeScript API options, and supersedes the 2026-12-11 note that kept runtime palette generation showcase-only.

Proposed text to add to `docs/decisions.md`:

```markdown
## Made (YYYY-MM-DD, central configuration)

| Decision | Choice |
| --- | --- |
| Central entry point | `provideRuby(config, ...features)` in `@reazndev/ruby-ui` is the single app-wide setup call. Passive defaults (`theme`, `motion`, `style`, `iconSet`, `labels`, `overlays`, `dates`, `transitions`) live in one lightweight `RUBY_CONFIG` token; opt-in subsystems (`withRubyPalette`, `withRubyInstantNav`, `withRubyKeepAlive`, `withRubyToaster`, `withRubyPanelScrolling`) are tree-shakable feature functions exported from their own entry points. `withRubyViewTransitions()` stays in `provideRouter(...)` and reads `RUBY_CONFIG.transitions`. Existing `provideRuby*` functions stay supported as the underlying pieces and for subtree overrides. Locale stays Angular's `LOCALE_ID` (now also read by charts). |
| Style tokens vs API | Global cross-app knobs (radii, smoothing, density, float/card padding, depth, font, focus ring) can be set in `provideRuby({ style })` and updated live via `RubyConfig`, which writes a managed `<style id="ruby-config">` tag (SSR-serialized, stamped with Angular's `CSP_NONCE` when provided) and triggers `RubyShapeAnimator.redrawAll()` on geometry changes. Per-component `--ruby-<component>-<knob>` variables stay in CSS (`restyling.md`). Build-time-only choices (`$fonts` to skip `@font-face` rules, media/container breakpoints, touch-target floor, font preloading in `index.html`) stay outside TypeScript. Subtree derived heights/radii recompute via CSS (`[data-ruby-scope]` / `@mixin tokens.derived`). |
| Runtime colors | Supersedes the showcase-only part of the 2026-12-11 "Colors from a site" decision: the pure OKLCH palette derivation moves into `@reazndev/ruby-ui` behind opt-in `withRubyPalette({ accent, ground })`, `RubyPalette`, and `paletteCss()`, backed by generated static base tokens so it runs without DOM probing on SSR, emits all brand tokens (including `--ruby-bright`, `--ruby-deep`, `--pri-ink`) and all neutral/layer bundles (including `--ink`), and matches `_theme.scss`'s `:root:not([data-theme='light'])` specificity so system dark mode works. The Cloudflare Worker URL scraper stays in `tools/site-palette` and the showcase. |
```

## Showcase visible elements for owner approval

None of these are required for the library change itself. Each visible UI element needs explicit owner approval before it is built:

1. **"Configure the app" section on `/installation`** (`installation-page.ts`): one heading, short paragraph, and read-only `ruby-code-block` showing a copyable `provideRuby(config, ...features)` snippet right after "Load the styles". Job on screen: shows new users the single config entry point during onboarding.
2. **Optional live "Configuration" playground page (`/config`, under Foundations in the sidebar)**:
   - **Style controls panel** (radius, card radius, smoothing, density, depth, and accent color picker bound to `RubyConfig` and `RubyPalette`): lets a visitor test global token changes live across sample components.
   - **Live preview card** (buttons, input, switch, card with notch, tabs, badge): shows the effect of the current config on real library components, including live G2 shape redraws.
   - **Generated `provideRuby(...)` code block with copy button**: outputs the exact TypeScript config matching the visitor's tweaks so they can paste it into `app.config.ts`.
   - **Reset button**: clears all playground tweaks back to the library defaults so the rest of the showcase stays unaffected.

Recommendation: approve element 1 (`/installation` code block) as part of this work; defer element 2 (`/config` playground) to a separate pass unless you specifically want an interactive theme customizer in the showcase right now.

## Owner decisions (2026-12-18)

The owner approved the recommended shape, `provideRuby(config, ...features)`, and left the remaining
choices to the recommendations below. The plan is approved for implementation with these answers:

1. Palette is a feature: `withRubyPalette({ accent, ground })`.
2. `withRubyViewTransitions()` stays inside `provideRouter(...)` and reads `RUBY_CONFIG.transitions`.
3. `density` scales controls, rows and gaps only. Container padding stays fixed.
4. The root-only `provideRuby*` functions stay, without a deprecation mark.
5. No `vars` map on `RubyStyleConfig`.
6. No `direction` option.
7. Showcase: element 1 (the "Configure the app" section on `/installation`) is approved. Element 2
   (the `/config` playground and its four parts) is not approved and is not built.

Amendments:

- 2026-12-18: `style.cardPadding` sets `--card-pad-default`; the card keeps its local `--card-pad`, so a wrapper's `--card-pad` cannot leak into nested cards (found in code review).

The questions below are kept as the record of what was asked.

## Open questions

1. **Palette colors inside `style` vs `withRubyPalette(...)` feature**: should `accent` and `ground` live in `withRubyPalette({ accent, ground })` (0 bytes for apps using default ruby) or directly inside `provideRuby({ style: { accent, ground } })` (slightly flatter syntax, adds ~2.5 KB min+gzip of OKLCH math and neutral tables to every app calling `provideRuby`)?
   - **Recommendation**: keep `withRubyPalette({ accent, ground })` as a feature so apps keeping the ruby default pay zero bundle cost, while still sitting inside the same `provideRuby(...)` call.
2. **Where `withRubyViewTransitions()` lives**: keep it in `provideRouter(routes, withRubyViewTransitions())` (matching Angular's `RouterFeature` API and avoiding extra reliance on Angular's private `ɵproviders` outside `provideRouter`) while reading `RUBY_CONFIG.transitions`, or also offer a `withRubyPageTransitions()` wrapper inside `provideRuby(...)` that unpacks `ɵproviders`?
   - **Recommendation**: keep `withRubyViewTransitions()` inside `provideRouter(...)` and let `provideRuby({ transitions })` configure its options centrally, documented in one complete `app.config.ts` block alongside the shell `RubyViewTransitionImports` checklist.
3. **Should container padding scale with `density` later?**: today `--density` scales control heights, row heights, and layout gaps, not card, dialog, or tab panel padding (p04 finding 05). Should a follow-up visual pass scale container paddings with `calc(... * var(--density) / 0.95)` (after adding `--ruby-tabs-panel-padding`, p04 finding 07), or keep container padding independent via `style.cardPadding` and per-component variables?
   - **Recommendation**: keep `density` on controls, rows, and gaps for now so default baselines do not shift and `floatPadding` stays concentric; revisit container scaling in a dedicated theming pass alongside `--ruby-tabs-panel-padding`.
4. **Deprecation of root-only `provideRuby*` functions**: keep `provideRubyInstantNav`, `provideRubyKeepAlive`, `provideRubyToaster`, and `provideRubyPanelScrolling` un-deprecated indefinitely as low-level pieces, or mark them `@deprecated` in favor of `provideRuby(..., withRuby*())`?
   - **Recommendation**: keep them un-deprecated in v0.x/v1.0; guide users to `provideRuby` in docs and revisit deprecation only before v2.
5. **Escape hatch for arbitrary `--ruby-*` CSS variables in `provideRuby`**: should `RubyStyleConfig` include an untyped `vars?: Readonly<Record<`--${string}`, string>>` map so users can set per-component variables like `--ruby-button-padding` from TypeScript too, or keep per-component variables strictly in CSS as documented in `docs/restyling.md`?
   - **Recommendation**: omit `vars` to keep the API small and avoid fighting the CSS cascade; add it only if users ask for it.
6. **Writing direction (`dir`) in `provideRuby`**: should `provideRuby` accept `direction?: 'ltr' | 'rtl'` and write `documentElement.dir` (helpful for per-request SSR), or leave `dir` strictly on `<html dir="...">`?
   - **Recommendation**: leave `dir` on `<html>` (standard HTML and Angular CDK `Directionality` convention) unless multi-direction SSR apps need it.
7. **Showcase UI elements**: approve element 1 (`/installation` config snippet) and defer element 2 (interactive `/config` playground), or approve both?
   - **Recommendation**: approve element 1 now and defer element 2 to a follow-up.

## Changes in this revision

- Added Step 0 for SSR prerequisites on all touched code paths (`setAttribute` instead of `.dataset` in `RubyMotion`, `RubyTheme`, `RubyPalette`, and `RubyViewTransitions`; `isPlatformBrowser` guards following existing library files; Domino-safe `RubyIcon` path rendering), clearly separated in-scope vs out-of-scope SSR fixes, and added a prerender smoke test across touched entry points.
- Added CSP handling via Angular's `CSP_NONCE` token in a shared managed `<style>` helper (`#ruby-config`, `#ruby-palette`, and `RubyViewTransitions`), documented current CSP coverage, and defined the zero-nonce fallback (external `styles.scss` plus static `paletteCss()` output).
- Proved `#ruby-palette` and `#ruby-config` selector specificity and source order in light, explicit dark, and system dark (`:root:not([data-theme='light'])`), normalized `card.scss` (`--card-pad`) and `effects.scss` (`--ruby-vt-shift`), listed all 15 accent tokens (including `--ruby-bright`, `--ruby-deep`, `--pri-ink`) and all 39 neutral/layer tokens (adding `var(--ink)` wiring in `layers.js`), and stated that custom `--speed` factors are a non-goal with `RUBY_SPEEDS` as the single source of truth.
- Cut scope per YAGNI and moved `provideRubyScope`, `[rubyStyle]` (replaced by a CSS `@mixin tokens.derived` / `[data-ruby-scope]` fix), `withRubyShapeKinds`, `lazy`, `stagger`, `scrollFade`, `skeleton`, and `RUBY_INIT_SCRIPT` into "Left for later", then renumbered all steps.
- Dropped `locale` from `provideRuby` so `LOCALE_ID` stays Angular's while keeping `LOCALE_ID` wiring in charts.
- Replaced `export const enum RubyFeatureKind` with a string literal union, switched API block imports to repo-style relative paths, verified zero NG3004 cross-entry-point directive risk, and added a packed tarball consumer-build test.
- Added one complete `app.config.ts` example for instant nav, keep-alive, and page transitions, listed every remaining touchpoint outside `app.config.ts` (including `RubyViewTransitionImports`, route `data` keys, and link attributes), and kept font preloading in `index.html`.
- Spelled out exactly what `density` does and does not scale, kept `floatPadding` and `cardPadding` independent of `density`, and logged container scaling under "Open questions".
- Added tests for system dark with a custom palette, strict CSP with a nonce, SSR prerendering, packed tarball consumer builds, and option-reference default parity.
- Added a symbol disambiguation table (`provideRuby`, `RubyConfigOptions`, `RUBY_CONFIG`, `RubyConfig`) and defined precedence rules for duplicate `provideRuby` calls and mixing with existing `provideRuby*` functions.
