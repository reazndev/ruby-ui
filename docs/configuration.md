# Configuration

Set up ruby-ui for the whole app with one `provideRuby(config, ...features)` call in
`app.config.ts`. The first argument holds app-wide defaults. The rest are opt-in features. An empty
`provideRuby()` selects Base. To keep the previous design when upgrading, add
`appearance: 'ruby'` to the existing options.

```ts
import { ApplicationConfig } from '@angular/core';
import { provideRuby, withRubyPalette } from '@reazndev/ruby-ui';
import { withRubyToaster } from '@reazndev/ruby-ui/feedback';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRuby(
      {
        appearance: 'ruby',
        theme: { mode: 'system' },
        motion: { speed: 'default' },
        style: { radius: '999px', cardRadius: '20px', density: 0.95 },
      },
      withRubyPalette({ accent: '#a50f18' }),
      withRubyToaster(),
    ),
  ],
};
```

Call `provideRuby` once, in the root providers. A second call replaces the first one completely
(no deep merge), and in dev mode it logs a warning.

## Options

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `appearance` | `'base' \| 'ruby'` | `'base'` | Select the visual defaults independently of theme and motion. |
| `defaults` | `RubyComponentDefaults` | built-in values | Behavior defaults per component, see [Component defaults](#component-defaults). |
| `theme.mode` | `'system' \| 'light' \| 'dark'` | `'system'` | The starting theme when the user has no stored pick. |
| `theme.persist` | `boolean` | `true` | Remember theme picks in localStorage (`ru-theme`). |
| `motion.speed` | `'instant' \| 'swift' \| 'default' \| 'calm'` or `0` to `3` | `'default'` | The starting speed when the user has no stored pick. |
| `motion.respectReducedMotion` | `boolean` | `true` | Start at Instant under `prefers-reduced-motion` until the user picks a speed. |
| `motion.persist` | `boolean` | `true` | Remember speed picks in localStorage (`ru-speed`). |
| `style` | `RubyStyleConfig` | stylesheet values | Global tokens, see [Style](#style). |
| `iconSet` | `'lucide' \| 'hugeicons'` | `'lucide'` | The icon set the app starts with. |
| `labels` | `Partial<RubyLabels>` | English | Built-in texts, merged over English. See [labels.md](labels.md). |
| `overlays.scrollBehavior` | `'block' \| 'reposition' \| 'close'` | unset | What open floats do when the page scrolls. Unset, menus block and context menus close. |
| `overlays.edgePadding` | `number` | `8` | Space in px a float keeps from the screen edge. |
| `overlays.tooltip` | `{ showDelay, hideDelay, cooldown }` | `450`, `60`, `450` ms | Tooltip timing. |
| `overlays.hoverCard` | `{ showDelay, hideDelay }` | `500`, `200` ms | Hover card timing. |
| `dates.firstDayOfWeek` | `1` to `7` | `1` (Monday) | First day of the week in calendars and date pickers. |
| `dates.hour12` | `boolean` | `false` | 12-hour clock with AM/PM in time fields. |
| `dates.currency` | ISO 4217 code | `'EUR'` | Currency of `ruby-pricing`. |
| `dates.displayFormat` | `Intl.DateTimeFormatOptions` | each component's format | How date fields show a date, in the current locale. |
| `transitions.enabled` | `boolean` | `true` | Turn route transitions off without removing `withRubyViewTransitions()`. |
| `transitions.defaultAxis` | `'x' \| 'y' \| 'morph'` | `'x'` | The mode of a `rubyRouteTransition` region that names none. |
| `transitions.shift` | `number` | `24` | How far sliding pages travel, in px. |

An input on the element always wins over these defaults, for example
`<ruby-time-field [hour12]="false">` or `<ruby-chip removeLabel="Weg">`.

Numbers and dates follow Angular's `LOCALE_ID`, in charts too. To switch language without a
reload, see [Change the language live](#change-the-language-live).

### Component defaults

`defaults` sets the behavior an app repeats on every instance of a component, keyed by component.
Use the property names below in the provider. On the component, use its public input name.
For example, `autoSkeleton.delay` sets the default for `rubySkeletonDelay`.

```ts
provideRuby({
  defaults: {
    select: { search: true },
    codeBlock: { lineNumbers: false },
    badge: { max: 9 },
  },
})
```

| Key | Properties (built-in value) |
| --- | --- |
| `select` | `search` (`false`), `searchIcon` (`true`), `placement` (`'bottom-start'`), `clearable` (`false`) |
| `autocomplete` | `openOnFocus` (`true`), `clearable` (`true`) |
| `combobox` | `placement` (`'bottom-start'`), `clearable` (`false`), `openOnFocus` (`false`), `searchIcon` (`true`) |
| `multiSelect` | `placement` (`'bottom-start'`), `clearable` (`false`), `openOnFocus` (`false`), `searchIcon` (unset: only the `count` look) |
| `datePicker` | `clearable` (`false`) |
| `dateRangePicker` | `clearable` (`false`) |
| `timeField` | `minuteStep` (`1`) |
| `breadcrumbs` | `max` (`4`) |
| `pagination` | `size` (`7`), `edges` (`false`) |
| `stepper` | `controls` (`true`) |
| `toolbar` | `tooltips` (`false`) |
| `holdButton` | `duration` (`1200` ms) |
| `table` | `selectOnRowClick` (`true`) |
| `codeBlock` | `copyable` (`true`), `lineNumbers` (`true`) |
| `accordion` | `keepMounted` (`true`), on each item |
| `avatar` | `fallbackDelay` (`0` ms) |
| `badge` | `max` (`99`) |
| `autoSkeleton` | `delay` (`150` ms), `minDuration` (`400` ms) |
| `image` | `lazy` (`true`) |
| `video` | `loop` (`true`), `controls` (`true`), `idleDelay` (`1800` ms) |
| `carousel` | `autoplay` (`0`, off), `autoplayPause` (`'hover'`) |
| `marquee` | `speed` (`40` px per second) |
| `numberField` | `largeStep` (`10`) |
| `drawer` | `dismissible` (`true`), `handleOnly` (`false`) |
| `kbd` | `platform` (`'auto'`) |
| `commandMenu` | `recents` (`4`) |
| `textLoop` | `interval` (`2600` ms) |
| `promptComposer` | `dictation` (`true`), `submitOn` (`'enter'`), `clearOnSend` (`true`) |

To change them for one part of the app, put `provideRubyDefaults` in the `providers` of a route or
component:

```ts
import { provideRubyDefaults } from '@reazndev/ruby-ui';

@Component({
  providers: [provideRubyDefaults({ select: { search: false } })],
})
```

- Each property is looked up on its own: an input on the element, then the nearest
  `provideRubyDefaults` that sets it, then `provideRuby({ defaults })`, then the built-in value.
  `provideRubyDefaults({ select: { search: false } })` keeps the app's `select.placement`.
- `false` and `0` count as set. A property left out or set to `undefined` falls through to the
  next level.
- Components read their defaults when they are created. Changing a provider does not update
  components already on screen.
- `provideRubyDefaults` also works in the root providers, with or without `provideRuby`. There it
  merges over `provideRuby({ defaults })`.
- Data, selection, loading state, validation and callbacks stay on the instance. Look and size
  stay with the inputs and the [restyling](restyling.md) variables.

### Custom content

Use a template when the data stays the same but a component needs to show it differently.
For example, a people picker can show an email beside each name and just the name after
selection. Import the template directive alongside the component. Leave the template out
to use the built-in content.

| Where | What you can replace |
| --- | --- |
| [Select](components/select.md#grouped-options-and-custom-rows) | The selected value, option rows, group headings and empty message |
| [Combobox](components/combobox.md), [Multi-select](components/multi-select.md) and [Autocomplete](components/autocomplete.md) | Option rows, group headings and empty messages |
| [Breadcrumbs](components/breadcrumbs.md), [Table of contents](components/table-of-contents.md) and [Stepper](components/stepper.md) | Trail and menu labels, section links and the current step label |
| [Tree](components/tree.md) and [Dock](components/dock.md) | The contents of a tree row or dock tile |
| [Footer](components/footer.md) | The contents of each link |
| [Expand gallery](components/expand-gallery.md) and [Hover expand gallery](components/hover-expand-gallery.md) | The caption for each image |

Keep interactive elements out of a template inside a button, link or option. Keep the data
label meaningful even if a template shows only an icon. For a breadcrumb that marks the
current page, include its name in the template so readers can identify it.

### Theme

- `'system'` follows the device, as before. The server leaves `data-theme` off `<html>`, so the
  CSS media query paints dark mode before any script runs.
- A configured `'light'` or `'dark'` mode no longer follows the device. It is written as
  `data-theme` on `<html>`, so server HTML paints it at once. A user pick still wins over it.
- `persist: false` neither reads nor writes `ru-theme`. Every page load starts from the configured
  mode.

### Motion

- The four speeds are presets: Instant `0`, Swift `0.55`, Default `0.875`, Calm `1.35`. Custom
  factors are not supported, and setting `--speed` in CSS is not either: scripted animations read
  the preset table, so CSS and script timings would drift apart.
- A stored user pick wins over `motion.speed`.
- With `respectReducedMotion` on, reduced motion wins over a stored speed until the user picks a
  speed in this session. Turn it off to keep the configured speed.
- `persist: false` neither reads nor writes `ru-speed` and `ru-speed-chosen`.
- The server leaves `data-speed` unset while reduced motion counts, because it cannot see the
  media query. The CSS then starts at Instant under reduced motion and at the default speed
  otherwise. With `respectReducedMotion: false`, the server writes the configured speed.
- A speed the server reads per request, such as from a cookie, and passes as `motion.speed` only
  reaches the server HTML with `respectReducedMotion: false`.

### Appearance

Read `inject(RubyConfig).appearance()` for the current preset. Call
`config.setAppearance('ruby')` or `config.setAppearance('base')` on that service to change
the whole document, including overlays. The server and browser set `data-ruby-appearance`
on `<html>`. The library leaves persistence to the app.

Base uses neutral surfaces and the system font. Use `style.font` for your app's font stack.
Ruby uses warm surfaces, pill controls and Figtree Round. Both keep the same motion settings.
Style overrides and site colors survive a switch. Calling `resetStyle()` restores the app's
style options on the selected preset.

### Style

`style` sets global tokens. The library writes them into `<style id="ruby-config">` at the end of
`<head>`, created only when an option is set.

| Option | Token | Default |
| --- | --- | --- |
| `radius` | `--r` | 8px in Base, 999px in Ruby |
| `cardRadius` | `--r-card` | 12px in Base, 20px in Ruby |
| `floatRadius` | `--r-float` | `14px` |
| `tipRadius` | `--r-tip` | `10px` |
| `smooth` | `--smooth` | `0.6` |
| `density` | `--density` | `0.95` |
| `floatPadding` | `--float-pad` | `4px` |
| `cardPadding` | `--card-pad-default` | `16px 18px 18px` |
| `depth` | `--depth` | 0.24 in Base, 0.45 in Ruby |
| `highlight` | `--hl` | 0.34 in Base, 0.6 in Ruby |
| `gradient` | `--grad` | 0.16 in Base, 0.35 in Ruby |
| `ring` | `--ring` | `1.15` |
| `glass` | `--glass` | `0` |
| `font` | `--font` | System UI in Base, Figtree Round in Ruby |
| `fontMono` | `--font-mono` | Paper Mono stack |
| `focusWidth` | `--focus-width` | `2px` |
| `focusOffset` | `--focus-offset` | `1px` |

- A value that contains `{`, `}`, `;`, `<`, `>`, `/*`, a backslash or a line break is ignored, and
  so is one with unbalanced parentheses or quotes, so it cannot break out of the rule. This check
  is for values your app writes. It is not a sanitizer: do not pass end-user input to `style` or
  `setStyle()`.
- Each card reads `--card-pad-default` into its own `--card-pad`, so a wrapper that sets
  `--card-pad` does not change the cards nested in it.
- `density` scales control heights, row heights and layout gaps. It does not scale container
  padding (cards, floats, dialogs, tab panels), button padding, font sizes or radii. For denser
  cards, set `density` and `cardPadding` together.
- `transitions.shift` lands in the same tag as `--ruby-vt-shift`.
- Per-component `--ruby-<component>-<knob>` variables stay in CSS. See [restyling.md](restyling.md).

### Change the style live

`RubyConfig` holds the style options as a signal. A settings page can change them at runtime:

```ts
const config = inject(RubyConfig);
config.setStyle({ radius: '10px', density: 0.9 }); // merges into the current options
config.resetStyle(); // back to the options passed to provideRuby
```

When an option that changes outlines moves (radii, smoothing, density, float padding, focus ring),
every shaped element redraws.

Theme, speed, icon set and instant nav keep their own live signals: `RubyTheme.mode`,
`RubyMotion.setSpeed()`, `RubyIconSet.set` and `RubyInstantNav.enabled`.

### Change the language live

`RubyConfig` also holds the locale and the app's labels as signals. Switch both to change the
language of everything on screen, overlays included, without recreating components:

```ts
const config = inject(RubyConfig);
config.setLocale('de-CH'); // numbers and dates
config.setLabels(RUBY_LABELS_DE); // built-in texts, your own Partial<RubyLabels>
```

- `config.locale()` starts from Angular's `LOCALE_ID`. `setLocale` takes a BCP 47 tag, stores
  its canonical form (`'DE-ch'` becomes `'de-CH'`) and throws a `RangeError` for an invalid one.
- `config.labels()` starts from `provideRuby({ labels })`. `setLabels` replaces them, so keys
  you leave out show English. To go back, pass `config.options.labels ?? {}`.
- Keys set with `provideRubyLabels`, at the root or in a subtree, keep winning over `setLabels`.
  Keep the labels you switch in `provideRuby({ labels })` and `setLabels`.
- An input set on one instance still wins, for example `placeholder` or `nextLabel`.
- The locale and labels live in the app's root injector, so on the server each request starts
  from its own `LOCALE_ID`. Pass the request's locale as `LOCALE_ID` to render it.
- The library leaves `<html lang>` and persistence to the app.

See [labels.md](labels.md) for the label keys.

## Features

Features bring runtime code of their own, so they live in their own entry points. An app that
leaves one out does not bundle it.

| Feature | Entry point | Same as |
| --- | --- | --- |
| `withRubyPalette({ accent, ground })` | `@reazndev/ruby-ui` | (new) |
| `withRubyInstantNav(options?)` | `@reazndev/ruby-ui/navigation` | `provideRubyInstantNav(options)` |
| `withRubyKeepAlive(options?)` | `@reazndev/ruby-ui/navigation` | `provideRubyKeepAlive(options)` |
| `withRubyToaster(options?)` | `@reazndev/ruby-ui/feedback` | `provideRubyToaster(options)` |
| `withRubyPanelScrolling()` | `@reazndev/ruby-ui/services` | `provideRubyPanelScrolling()` |

- `withRubyInstantNav` defaults: `enabled`, `viewport` and `intent` on, `hoverDelay: 50`,
  `concurrency: 2`, `cacheMaxAge: 30_000`. `cacheMaxAge` is how long `RubyNavCache` keeps an
  entry when a call passes no age of its own.
- `withRubyKeepAlive` defaults: `max: 5`.
- `withRubyToaster` defaults: `placement: 'bottom-end'`, `duration: 4000`, `maxToasts: 3`,
  `gap: 12`, `offset: 24`.

### Palette

`withRubyPalette` rebuilds the brand scale from one accent color and tints every neutral and layer
toward a ground color, in light and dark.

```ts
provideRuby({}, withRubyPalette({ accent: '#2563eb', ground: '#f8fafc' }))
```

- The accent sets the whole ruby scale (step 700 is the exact color), the bright and deep shades,
  the primary button text and its shadow color.
- The ground tints the grays, page backgrounds, layer fills, wells and the light shadow and
  hairline ink.
- Only `#rrggbb` colors are used. Leave one out to keep the library's default for it.
- The colors land in `<style id="ruby-palette">`, which wins in light, system dark, explicit dark
  and scoped `data-theme` sections.
- `inject(RubyPalette).set({ accent, ground })` changes the colors live, and `reset()` goes back.
  Canvas effects redraw with the new colors.
- `paletteCss({ accent, ground })` returns the same stylesheet as a string, for a build script.

## Precedence

The `provideRuby*` functions stay, with no deprecation. They still work at the root and in the
`providers` of a route or component.

- In a route or component subtree, `provideRubyLabels`, `provideRubyOverlays`,
  `provideRubyDefaults`, `provideDatePickerConfig` and `provideShapeKinds` win inside it.
- `provideRubyIconSet` works at the root only. Icons read the app-wide `RubyIconSet`, so in a
  subtree it has no effect.
- At the root, in either order:
  - `provideRubyLabels` merges its keys over `provideRuby({ labels })`.
  - `provideRubyIconSet` wins over `iconSet`.
  - `provideRubyOverlays({ scrollBehavior })` wins over `overlays.scrollBehavior` and keeps
    `edgePadding`, `tooltip` and `hoverCard`.
  - `provideDatePickerConfig({ firstDayOfWeek })` wins over `dates.firstDayOfWeek`.
- A feature and its `provideRuby*` function set the same thing, so the later one in `providers`
  wins.
- Options passed to `withRubyViewTransitions(options)` win over `provideRuby({ transitions })`.

## Navigation, prefetching, keep-alive and page transitions

`withRubyViewTransitions()` stays inside `provideRouter`, because it is a router feature. Its
options come from `provideRuby({ transitions })`.

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideRuby, withRubyPalette } from '@reazndev/ruby-ui';
import { withRubyViewTransitions } from '@reazndev/ruby-ui/effects';
import { withRubyToaster } from '@reazndev/ruby-ui/feedback';
import { withRubyInstantNav, withRubyKeepAlive } from '@reazndev/ruby-ui/instant-nav';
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

What still goes outside `app.config.ts`:

| Place | What to add | Why |
| --- | --- | --- |
| App shell (`app.ts`, `app.html`) | Import `RubyViewTransitionImports` from `@reazndev/ruby-ui/effects`. Put `rubyRouteTransition` on the element around `<router-outlet />`, and `[rubyTransitionName]` on shared elements that morph. | It marks the container that slides. Without it, routes still cross-fade but do not slide. |
| Route table (`app.routes.ts`) | `data: { rubyKeepAlive: false }` to rebuild a route on every visit, such as a form. `data: { rubyPrefetch: false }` to skip prefetching, or `data: { rubyPrefetch: ({ params }) => ... }` to warm `RubyNavCache`. | Route policy sits next to the route. |
| Templates | `data-ruby-prefetch="off"` or `"intent"` on an `<a href>` or any ancestor. | A per-link or per-region override. |
| `styles.scss` | `@use '@reazndev/ruby-ui/styles/ruby';` | The stylesheet is bundled at build time. |
| `index.html` | The optional script and font preloads below. | They must run before scripts load. |

## Stylesheet settings

The global stylesheet gives `body` the page color, foreground color and font from the active
theme. A `body` rule in your own stylesheet can override each one.

- Apps that bring their own font skip the bundled `@font-face` rules:

  ```scss
  @use '@reazndev/ruby-ui/styles/ruby' with ($fonts: false);
  ```

- Tokens such as `--r`, `--r-card`, `--smooth`, `--density` and `data-theme` work on any
  container in CSS. The control heights and radii built from them (`--h-sm`, `--h-md`, `--h-lg`,
  `--h-row`, `--r-icon`, `--row-r`) are worked out on `:root`. A container that changes
  `--density`, `--r`, `--r-float` or `--float-pad` needs `data-ruby-scope` to work them out
  again. In your own SCSS, `@use '@reazndev/ruby-ui/styles/tokens';` and
  `@include tokens.derived;` in the container's rule do the same.

  ```html
  <section data-ruby-scope style="--density: 0.85">…</section>
  ```

## Server rendering

`provideRuby` renders on the server. The `ruby-config` and `ruby-palette` style tags are written
during bootstrap, so the server HTML carries them and the first frame has your radii, density,
fonts and colors. On hydration the library reuses the tags instead of adding new ones.

- A server that knows the user's theme and speed from a cookie can pass them per request:
  `theme: { mode: cookieTheme, persist: false }` and `motion: { speed: cookieSpeed, persist: false }`.
- An app that keeps picks in the browser can copy them onto `<html>` before the first paint with
  a small script in `index.html`. Under a strict CSP, give it the page's nonce.

  ```html
  <script>
    try {
      var html = document.documentElement;
      var theme = localStorage.getItem('ru-theme');
      if (theme === 'light' || theme === 'dark') html.setAttribute('data-theme', theme);
      var speed = localStorage.getItem('ru-speed');
      var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches && sessionStorage.getItem('ru-speed-chosen') !== '1';
      if (/^[0-3]$/.test(speed || '') && !reduce) html.setAttribute('data-speed', speed);
    } catch (e) {}
  </script>
  ```

- Before hydration, shaped elements paint a CSS fallback with plain rounded corners and read the
  server-written `--r` and `--r-card`. They switch to G2 outlines once the app runs.

### Font preloads

Preloads help only when the browser sees them in `index.html` before the CSS. The bundled
`@font-face` rules point at files the build renames with a hash, so a preload cannot name them.
To preload, self-host the fonts: copy the `.woff2` files from
`node_modules/@reazndev/ruby-ui/fonts/figtree-round` with an `assets` entry, write your own
`@font-face` rules, load the styles `with ($fonts: false)`, and preload the weights most pages
use first:

```html
<link rel="preload" href="fonts/FigtreeRound-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/FigtreeRound-500.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/FigtreeRound-600.woff2" as="font" type="font/woff2" crossorigin>
```

## Content security policy

With a strict `style-src`, provide Angular's `CSP_NONCE` (or put `ngCspNonce` on the root
element). The library stamps the nonce on every style tag it writes (`ruby-config`,
`ruby-palette` and the view transition blur) on the server and in the browser. A tag the server
rendered keeps its nonce on hydration.

Without a nonce, under `style-src 'self'`:

- Leave `provideRuby({ style })` and `withRubyPalette` unset. Neither tag is created then.
- Put token overrides in your own `styles.scss`.
- For brand and ground colors, call `paletteCss({ accent, ground })` once in a build script and
  write the result to a static `.css` file next to `styles.scss`.

## Migrate from the separate providers

Nothing breaks. To move to one call, replace each root provider with its feature:

| Before | After |
| --- | --- |
| `provideRubyInstantNav(options)` | `provideRuby({}, withRubyInstantNav(options))` |
| `provideRubyKeepAlive(options)` | `provideRuby({}, withRubyKeepAlive(options))` |
| `provideRubyToaster(options)` | `provideRuby({}, withRubyToaster(options))` |
| `provideRubyPanelScrolling()` | `provideRuby({}, withRubyPanelScrolling())` |
| `provideRubyLabels(labels)` at the root | `provideRuby({ labels })` |
| `provideRubyIconSet(set)` at the root | `provideRuby({ iconSet: set })` |
| `provideRubyOverlays({ scrollBehavior })` at the root | `provideRuby({ overlays: { scrollBehavior } })` |
| `provideDatePickerConfig({ firstDayOfWeek })` | `provideRuby({ dates: { firstDayOfWeek } })` |
| CSS overrides of `--r`, `--density` and the other global tokens | `provideRuby({ style })`, or keep them in CSS |

Keep `provideRubyLabels`, `provideRubyOverlays`, `provideRubyIconSet` and `provideShapeKinds` for
parts of the app that need their own settings. Stored theme and speed picks (`ru-theme`,
`ru-speed`, `ru-speed-chosen`) stay as they are.

## Appearance preferences

```ts
provideRuby({
  preferences: { smoothCaret: true, moreContrast: false, reduceTransparency: false, persist: true },
  style: { density: 0.95 },
})
```

Bind your own controls to the signals on `RubyPreferences` to let users change
these settings. The system can also request more contrast and reduced transparency.
Density stays under app control.
The table uses the app density unless you set its own density.

Set `preferences.persist` to true to remember changes to these preferences.
By default they reset on reload.

## Phones and right-to-left layouts

Include `width=device-width, initial-scale=1, viewport-fit=cover` in your viewport
meta tag. Apply `padding-block-end: env(safe-area-inset-bottom)` to the bottom
bar that touches the screen edge. Avoid applying the inset twice. Use a scrollable
form body in a drawer. When the keyboard opens, measure the visible region with
`window.visualViewport` after render and remove resize listeners on destroy.

Set `dir="rtl"` on the document so overlays inherit it too. Prefer inline start
and end for padding and drawer placement. A physical left edge stays on the left.
Check the order of arrow keys and the position of the focused field with a keyboard.

## Server rendering and fonts

Use Angular hydration and render the same data on the server and the first client
pass. Defer browser measurements to `afterNextRender`. Keep the preference script
ahead of the first paint and give it your CSP nonce. Use a shared locale and time
zone for dates. Check the HTML with scripts disabled before inspecting hydration.

The global stylesheet loads self-hosted fonts with `font-display: swap`.
Preload only the weight used above the fold. For example, if you serve the
regular face at the URL below, put this in the document head. Use the exact URL
from your built CSS so the browser can reuse the download.

```html
<link rel="preload" href="/fonts/FigtreeRound-400.woff2" as="font" type="font/woff2" crossorigin>
```

## Bundle budgets

The 0.1.0 test apps used roughly 570 kB to 1.03 MB of initial JavaScript and CSS
before compression. Measure your production build and lazy-load secondary routes.
Angular Router can appear through component dependencies even in a single-screen
app. For a measured 1.03 MB build, an example production `budgets` entry is
`{ "type": "initial", "maximumWarning": "1.1MB", "maximumError": "1.2MB" }`.
