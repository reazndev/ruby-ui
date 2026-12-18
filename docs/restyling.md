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
| `--density` | Scales control and row heights (0.95 by default) |
| `--font` | The typeface |

## Hooks for anything else

Each component has a stable `ruby-*` class on its host and `data-*` attributes for its state and
options (`data-variant`, `data-size`, `data-open`, `data-disabled`). Target those for changes the
variables do not cover. Class names inside a component can change between releases; the host class,
the documented `data-*` attributes and the `--ruby-*` variables are the stable surface.
