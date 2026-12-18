# Restyling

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

A CSS-only brand override must match the theme's own selectors, or system dark mode keeps the
ruby colors. The library's dark rule is `:root:not([data-theme='light'])` inside
`@media (prefers-color-scheme: dark)`, which beats a plain `:root` or a single class:

```css
:root, [data-theme='light'] { --ruby-700: #2563eb; }
[data-theme='dark'] { --ruby-700: #3b82f6; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) { --ruby-700: #3b82f6; }
}
```

| Token | Changes |
|---|---|
| `--ruby-100` to `--ruby-1000` | The brand palette: primary buttons, focus, selection, in light and dark |
| `--r`, `--r-card`, `--r-float` | Control, card and popup radius |
| `--h-sm`, `--h-md`, `--h-lg` | Control heights |
| `--density` | Scales control and row heights (0.95 by default) |
| `--font` | The typeface |

## Hooks for anything else

Each component has a stable `ruby-*` class on its host and `data-*` attributes for its state and
options (`data-variant`, `data-size`, `data-open`, `data-disabled`). Target those for changes the
variables do not cover. Class names inside a component can change between releases; the host class,
the documented `data-*` attributes and the `--ruby-*` variables are the stable surface.
