# Upgrading

## 0.1 to 1.0

### Sidebar parent buttons fold their children

A `button[rubySidebarItem]` that is the parent of a `ruby-sidebar-group` is now a category.
Clicking its row folds the children, and in the icon rail it opens the sidebar on them. In 0.1.0
only the chevron folded them. If the parent button runs its own action, such as router navigation,
set `[category]="false"` to keep a separate fold button.

```html
<ruby-sidebar-group>
  <button rubySidebarItem label="Settings" [category]="false" (click)="openSettings()"></button>
  <a rubySidebarItem label="Members" routerLink="/settings/members"></a>
</ruby-sidebar-group>
```

Link parents behave as before. See the [sidebar guide](components/sidebar.md).

### Two new labels

`RubyLabels` has two new keys. `provideRubyLabels` and `setLabels` take a partial object, so they
keep working. An object typed as the complete `RubyLabels` needs both:

| Key | English | Where it shows |
| --- | --- | --- |
| `exitFullScreen` | `'Exit full screen'` | The video player's full screen button while the video fills the screen. |
| `saveFailed` | `'Save failed'` | The save bar while its `failed` input is set. |

### The `glass` option is gone

Delete `glass` from `provideRuby({ style })` and `setStyle()`, and `--glass` from your CSS. It had
no effect.

### Behavior changes

- A bare `rubyLayer` attribute means the default −1 field. It used to paint the ground, so write
  `rubyLayer="0"` where you relied on that.
- A card cuts its notch only around a `rubyCardAction` that is a direct child.
- A multi-select clears its search text when focus leaves it.
- A formatted number field shows the plain number while you edit it.
- The save bar and toasts rise and leave without motion blur.

### Removed exports

These helpers were exported by accident and had no documentation. They are now internal. If you need
one, please [open an issue](https://github.com/reazndev/ruby-ui/issues).

| Entry point | Removed |
| --- | --- |
| `@reazndev/ruby-ui` | `cleanGeometry`, `commitRunning`, `handleShape`, `makeRubyFeature`, `offsetGeometry`, `RUBY_CONFIG`, `RUBY_LABELS_OVERRIDE`, `RUBY_SHAPE_KINDS`, `shapesPath`, `stackOutline`, `trackModality` |
| `@reazndev/ruby-ui/actions` | `barHotItem`, `injectBarHotItem`, `RUBY_BAR_FOCUS_RING`, `RUBY_BUTTON_HOST`, `RUBY_TOOLBAR_ITEM`, `RubyButtonBase` |
| `@reazndev/ruby-ui/blocks` | `RUBY_BLOCK_OPTIONS` |
| `@reazndev/ruby-ui/choice` | `RUBY_TOGGLE_HOST`, `RubySliderBase` |
| `@reazndev/ruby-ui/data` | `canReusePrefix`, `fileTabShape`, `pairDiff`, `parseDiff`, `RubyRelativeClock` |
| `@reazndev/ruby-ui/display` | `FAN_STAGGER`, `foldChip`, `rangeFraction`, `resizeChip`, `RUBY_DISCLOSURE_STYLES`, `RUBY_TONE_STYLES`, `unfoldChip` |
| `@reazndev/ruby-ui/feedback` | `RUBY_STATUS_ICON`, `RUBY_TOASTER_DEFAULTS` |
| `@reazndev/ruby-ui/fields` | `eventKeyName`, `isApplePlatform`, `shortcutKeys`, `shortcutSpoken` |
| `@reazndev/ruby-ui/gradient` | `GRADIENT_DEFAULTS`, `MeltGradient` |
| `@reazndev/ruby-ui/layout` | `ringBiteShape` |
| `@reazndev/ruby-ui/media` | `roundedClip` |
| `@reazndev/ruby-ui/navigation` | `RUBY_KEEP_ALIVE`, `RUBY_PREFETCH`, `RubyInstantNavLinks`, `RubyInstantNavPreloading` |
| `@reazndev/ruby-ui/overlays` | `arrowShape`, `EDGE_PADDING`, `floatConfig`, `floatMotion`, `redrawOnArrowMove`, `reopenOnClick`, `restingOffset`, `RUBY_MENU_FLOAT`, `watchFloatOpen` |
| `@reazndev/ruby-ui/patterns` | `findCommand`, `rankCommands` |
| `@reazndev/ruby-ui/pickers` | `commandScore`, `rangeBandShape`, `segmentKey` |
| `@reazndev/ruby-ui/pixel` | `ASCII_ART_DEFAULTS`, `ASCII_DEFAULTS`, `ASCII_PATTERNS`, `ASCII_RAMP`, `AsciiArt`, `AsciiEffect`, `bayer`, `blueNoise`, `DITHER_DEFAULTS`, `ditherDiffuse`, `DitherEffect`, `ditherOrdered`, `LIVING_ASCII_DEFAULTS`, `LivingAscii`, `PIXEL_FX_DEFAULTS`, `PixelFx` |
| `@reazndev/ruby-ui/services` | `RUBY_LABELS`, `RubyScrollRoot` |
| `@reazndev/ruby-ui/showpiece` | `boxIn`, `boxOf`, `injectMorphLayer`, `mixBox`, `placeBox` |

Some have a public replacement: read labels with `injectRubyLabels()` instead of `RUBY_LABELS`,
read the configuration with `RubyConfig` instead of `RUBY_CONFIG`, and use the string keys
`rubyPrefetch` and `rubyKeepAlive` in route data instead of `RUBY_PREFETCH` and `RUBY_KEEP_ALIVE`.

## 0.0.1 to 0.1.0

The prefix changed from `ru` to `ruby` without aliases. The npm package stays the same.
Update Angular templates (`ruButton` to `rubyButton`, `<ru-card>` to `<ruby-card>`), TypeScript
(`RuCard` to `RubyCard`, `ruPlus` to `rubyPlus`), providers (`provideRuToaster` to
`provideRubyToaster`) and constants (`RU_SPEEDS` to `RUBY_SPEEDS`). Old import arrays such as
`RU_TABS` become `RubyTabsImports`. Update CSS selectors, custom properties and data attributes
that target the old prefix. The saved theme, motion and command history keys stay the same.

These components and their import groups have been removed. Update the imports and templates together.

| Removed | Replacement |
| --- | --- |
| `RubyWell`, `RubySurfaceImports` | Import [RubySurface](components/surface-and-well.md), set `rubySurface="-1"` and add 6px padding for the old spacing. |
| `RubyToolbarSeparator` | Import `RubySeparator` and use `<ruby-separator orientation="vertical" />` in a horizontal [toolbar](components/toolbar.md). Use a horizontal separator in a vertical toolbar. |
| `RubyStateView` | Use [RubyEmptyState](components/empty-state-block.md) with `variant="row"` and project the action. Add `role="alert"` for a failed request. |
| `RubyPageHeader`, `RubyPageAction`, `RubyPageHeaderImports` | Put the heading, button and [overflow menu](components/menu.md) in a `<header>`. |
| `RubyTopBar` | Give a `<header>` sticky positioning and use a raised surface for the controls. |
| `RubyMeta`, `RubyMetaItem`, `RubyMetaImports` | Group inline text and icons with flexbox. [Relative time](components/relative-time.md) still works on its own. |
| `RubyFaq`, `RubyFaqItem` | Put an [accordion](components/accordion.md) inside a [block](components/block-frame.md). |
| `RubyBento`, `RubyBentoItem`, `RubyBentoImports` | Use [RubyGrid](components/stack-cluster-grid.md) for equal tiles or CSS Grid for mixed spans. |
| `springEasing()`, `springCurve()`, `RUBY_BOUNCE` | They only returned the ease-out curve. Use `RUBY_EASE.out` as the CSS easing, drive moves in script with `RubySpring`, and drop `RUBY_BOUNCE` arguments: `new RubySpring(0)`. |
| `RubyShowcaseFrame`, `RubyShowcaseLook` | Put the preview and [code block](components/code-block.md) in [tabs](components/tabs.md) or side by side. |

