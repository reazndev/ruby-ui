# Restyling

Choose [Base or Ruby](configuration.md#appearance) for the whole app. Component overrides
apply to both appearances and stay in place when you switch.

Start with [color roles](design.md#color-roles). Override `--ruby-accent`,
`--ruby-accent-fg`, `--ruby-accent-on`, `--ruby-muted-fg` or a status role
such as `--ruby-danger` on the same root that defines the theme.

Every component reads a few public CSS variables for the values people most often change: height,
padding, radius, gap, font size, and a color where one color paints the whole part. Each
component's guide lists its variables under "Restyling".

```css
/* A denser toolbar */
.toolbar {
  --ruby-button-height: 30px;
  --ruby-button-padding: 10px;
}

/* Square buttons everywhere */
:root {
  --ruby-button-radius: 8px;
}
```

## How they work

- Names follow `--ruby-<component>-<knob>`, with the component's guide name: `--ruby-button-height`,
  `--ruby-icon-button-size`, `--ruby-select-radius`.
- The library never sets these variables. It only reads them, with the built-in value as the
  fallback. Unset, nothing changes; set, the value wins over `size` and other options.
- They inherit, so set them on one element, on a container for a region, or on `:root` for the
  app.
- Radius tokens set the CSS corners of simple controls and the G2 outlines of cards, notches and fused runs.
- Pass lengths with units (`30px`, `2rem`). Colors take any CSS color.

## Global tokens

The variables fall back to the global tokens in `@reazndev/ruby-ui/styles/_tokens.scss` and
`_theme.scss`, listed in [design.md](design.md). Change a token to restyle every component that
uses it.

Set the global knobs (radii, smoothing, density, padding, depth, fonts, focus ring) in
`provideRuby({ style })`, and the brand and ground colors with `withRubyPalette`. Both are typed,
render on the server and can change live; see [configuration.md](configuration.md). Keep the
per-component `--ruby-<component>-<knob>` variables in CSS.

For a complete palette, pass the accent and page color together. This also tints the wells,
card surfaces and shadows in both themes. Overriding only `--gray-*` changes text colors but
leaves the generated layer paints in their original colors.

```ts
import { provideRuby, withRubyPalette } from '@reazndev/ruby-ui';

providers: [provideRuby({}, withRubyPalette({ accent: '#2563eb', ground: '#f1f5f9' }))];
```

For a CSS-only override, put `:root` or a class on `html` after the global Ruby stylesheet.
The theme rules have the specificity of one class, including in system dark mode.
Set the same tokens on nested `[data-theme]` elements if they should use the same brand.
For a full custom scale, set all ten steps and the extra colors below.

| Token | Changes |
|---|---|
| `--ruby-100` to `--ruby-1000` | The brand palette: primary buttons, focus, selection, in light and dark |
| `--ruby-bright` | A lighter brand color for dark-mode accent text, such as `#60a5fa` |
| `--ruby-deep` | The darker edge of primary buttons, such as `#1e40af` |
| `--pri-ink` | The primary shadow color as space-separated RGB channels, such as `30 64 175` |
| `--ruby-on` | Text on brand fills |
| `--pri-fg` | Text on primary buttons, such as `white` |
| `--r`, `--r-card`, `--r-float` | Control, card and popup radius |
| `--h-sm`, `--h-md`, `--h-lg` | Control heights |
| `--r-tip` | Tooltip radius |
| `--smooth` | Smoothing for SVG corners |
| `--weight` | Base type weight |
| `--depth` | Strength of surface relief |
| `--density` | Scales control and row heights (0.95 by default) |
| `--font` | The typeface |

## Hooks for anything else

Target a component by the selector in its API table, such as `ruby-alert` or `[rubyButton]`, and
its state and options by `data-*` attributes (`data-variant`, `data-size`, `data-open`,
`data-disabled`). Use these for changes the variables do not cover. Class names, including the
`ruby-*` classes on host elements, and the markup inside a component can change between releases.
The selectors, the documented `data-*` attributes and the `--ruby-*` variables are the stable
surface.

## Neutral surfaces

Set a Sass map for each mode before loading the styles. Numbered keys change gray
steps. The named keys change the page, wells, nested wells and wells on raised
surfaces. Omit a key to keep the default paint. For an automatic ramp from a
single ground color, use `withRubyPalette` instead.

```scss
@use '@reazndev/ruby-ui/styles/ruby' with (
  $neutrals-light: (ground: #f1f5f9, well: #e2e8f0, deep: #cbd5e1, raised: #f8fafc, raised-deep: #e2e8f0, 900: #334155),
  $neutrals-dark: (ground: #0f172a, well: #0c1220, deep: #070c16, 900: #e2e8f0)
);
```

## SCSS entry points

The package exports four stylesheets.

| Path | Use |
| --- | --- |
| `@reazndev/ruby-ui/styles/ruby` | Tokens, themes and global classes. Load it once, in your global stylesheet. It takes `$fonts`, `$neutrals-light` and `$neutrals-dark`. |
| `@reazndev/ruby-ui/styles/interactions` | Push, hover and touch targets for your own controls. |
| `@reazndev/ruby-ui/styles/text` | Text that does not fit. |
| `@reazndev/ruby-ui/styles/shape` | Cap paint in one color. |

For a custom component, use these:

| Member | What it does |
| --- | --- |
| `interactions.push` | Pushes the control back on hover and press. |
| `interactions.$push-transition` | Add it to your own `transition` list so the push still eases. |
| `interactions.still` | Keeps a control from pushing. |
| `interactions.still-on-hover` | Pushes a large surface only on press. |
| `interactions.hover` | Wraps `:hover` rules so touch screens do not keep them. |
| `interactions.touch-target` | Grows the hit area to 40px on touch screens. The element must be positioned and leave `::after` free. |
| `interactions.hit-area($size)` | Grows the hit area to at least `$size` with every pointer. |
| `interactions.stable-text` | Keeps text on the same pixels when an animation ends. |
| `text.truncate` | Fades out a line that does not fit. |
| `shape.solid-cap($color)` | Sets the `--s-*` paint of a shaped element to a [cap](terms.md#cap) in one color. |
| `shape.solid-cap-css($color)` | The same cap as CSS backgrounds, for small unshaped fills. |

Every other mixin, function and variable in these files is internal and can change in any release.

## Building a control

Load the global stylesheet once. Inside a component stylesheet, import just the mixins it uses.

```scss
@use '@reazndev/ruby-ui/styles/interactions';
@use '@reazndev/ruby-ui/styles/text';

button {
  position: relative;
  @include interactions.push;
  @include interactions.touch-target;
}

.label {
  @include text.truncate;
}
```

For a new Angular surface, compose `RubyShape` and `RubyLayer` from `@reazndev/ruby-ui` in
`hostDirectives`. The default [layer](terms.md#layers) is −1. Expose `rubyLayer` in the
directive's `inputs` to allow overrides. For a custom [float](terms.md#layers), put the trigger on
a native button with a template reference and put your content inside
[ruby-popover](components/popover.md). This keeps positioning, keyboard dismissal and focus return
together.

The `body` rule uses `var(--font)`, `var(--fg)` and `var(--page)`. If Angular reports NG3004 on the
first line of a consumer file, check that the library's entry point exports each directive used by
the component. Import from the documented public path and keep the Angular peer versions aligned.
