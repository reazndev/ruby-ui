# Theming

Change the look in this order: pick an [appearance](#appearance), set your brand color, then adjust
radius and density. Use per-component variables for what is left.

All of it assumes the global stylesheet is loaded once:

```scss
@use '@reazndev/ruby-ui/styles/ruby';
```

## Appearance

[Base](terms.md#base-and-ruby) is the default. Ruby is the original design.

```ts
import { provideRuby } from '@reazndev/ruby-ui';

providers: [provideRuby({ appearance: 'ruby' })];
```

Switch at runtime with `inject(RubyConfig).setAppearance('base')`. The library does not remember
the choice. See [appearance](configuration.md#appearance).

## Light and dark

The theme follows the device until the user picks a mode. To start in one mode:

```ts
provideRuby({ theme: { mode: 'dark' } });
```

To let users switch, add the theme toggle or set the signal yourself.

```ts
import { RubyThemeToggle } from '@reazndev/ruby-ui/theme-toggle';
// imports: [RubyThemeToggle]
// template: <button rubyThemeToggle></button>

inject(RubyTheme).mode.set('light');
```

To theme one section, set `data-theme="dark"` or `"light"` on its element. See
[theme](configuration.md#theme).

## Accent and page color

`withRubyPalette` builds the brand scale from one accent color and tints the neutrals toward a
ground color, in both themes. Both take `#rrggbb`.

```ts
import { provideRuby, withRubyPalette } from '@reazndev/ruby-ui';

providers: [provideRuby({}, withRubyPalette({ accent: '#2563eb', ground: '#f8fafc' }))];
```

Change the colors later with `inject(RubyPalette).set({ accent: '#0f766e' })`. See
[palette](configuration.md#palette). To override single colors in CSS, see
[global tokens](restyling.md#global-tokens).

## Radius and density

```ts
provideRuby({ style: { radius: '10px', cardRadius: '16px', density: 0.9 } });
```

`radius` covers controls and `cardRadius` covers cards and dialogs. `density` scales control
heights, row heights and layout gaps. It does not change card padding or font sizes. Change these
live with `inject(RubyConfig).setStyle()`. See [style](configuration.md#style) for every option.

For one region, set the token in CSS and add `data-ruby-scope`:

```html
<section data-ruby-scope style="--density: 0.85">…</section>
```

## One component

Components read `--ruby-<component>-<knob>` variables. Set them on the component, a container or
`:root`.

```css
.toolbar {
  --ruby-button-height: 30px;
  --ruby-button-padding: 10px;
}
```

Each [component guide](components/README.md) lists its variables. See [restyling](restyling.md) for
how they work and what else is safe to target.
