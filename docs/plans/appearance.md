# Base and Ruby

Base is the library default. Ruby keeps the current design. Both use the same components,
templates, interactions and motion, including reduced motion and all four speeds. The showcase
opens in Ruby on a first visit. One control changes the appearance across the whole showcase.

The [style decision](../decisions.md) records the defaults. See
[configuration](../configuration.md#appearance) for migration and live switching.

## First comparison

The pilot uses the existing button, input, select, switch, tabs, card, rename dialog and
notification settings examples. Compare the same content in light and dark. Keep density,
spacing, focus rings, typography sizes and the four surface layers constant.

| Setting | Base trial | Ruby today |
| --- | --- | --- |
| Ground and accent | Neutral gray with charcoal in light and off-white in dark | Warm gray and ruby red |
| Control radius | 8px | 999px |
| Card radius | 12px | 20px |
| Depth | 0.24 | 0.45 |
| Highlight | 0.34 | 0.6 |
| Gradient | 0.16 | 0.35 |
| Smoothing | 0.6 | 0.6 |
| Typeface | System UI or the app's configured font | Figtree Round |

The first pass keeps the concave tab joins and the inset wells. The global radius also squares
off the switch thumb. The implementation keeps a round thumb by default. Check dark
field edges against the ground and the nested well before settling the neutral ramp. Keep error,
warning and success colors distinct from the accent.

## What the code already supports

- [RubyConfig](../../projects/ui/src/lib/foundations/config/config.ts) writes style changes
  and redraws SVG geometry when radii change. Use that path for live changes. A CSS change
  alone can leave old outlines until a resize.
- [Tokens](../../projects/ui/styles/_tokens.scss) separate depth and shape from motion.
  [Buttons](../../projects/ui/src/lib/actions/button.scss) and
  [segments](../../projects/ui/src/lib/pickers/segments.scss) already read the control radius.
  [Tabs](../../projects/ui/src/lib/navigation/tabs/tabs.ts) draw their own joins. Test them
  while changing appearance with the selected tab away from the first position.
- [Theme roles](../../projects/ui/styles/_theme.scss) cover more than the accent.
  Primary buttons read the ruby scale directly. Check the meter, track, call to action and
  code block for the same dependency. Check raised surfaces and nested wells in
  [the layer generator](../../tools/tokens/layers.js). Avoid editing generated SCSS.
- [The global stylesheet](../../projects/ui/styles/ruby.scss) registers fonts separately.
  Check computed type on body, form controls and overlays with a host app font. Turning
  off font registration alone leaves the font stack in place.

## One showcase control

Use [RubySegmented](../components/segmented-control.md) with Base and Ruby and the accessible
name "Appearance". Put it above motion speed in the [sidebar footer](../../projects/showcase/src/app/app.ts).
Reuse the same footer in the mobile drawer. Reserve its height in the deferred placeholder in
[app.scss](../../projects/showcase/src/app/app.scss) so the controls stay put as the app loads.

Apply the selection to the shell, examples and overlays in place. Preserve the route, scroll,
input values, focus, theme and motion speed. Remember the selection with the existing
[storage helper](../../projects/showcase/src/app/preferences.ts). Invalid preferences fall back
to Ruby. When storage is blocked the selection lasts for the visit. Restore a saved appearance
before first paint, as the showcase does for theme.

Keep a visitor's site colors across switches. Clearing site colors restores the active
appearance's colors. Clearing a temporary style override restores the app's configured values.

## Implementation order

1. Agree on the pilot visuals. Record the two appearances in the design decisions and
   [design guide](../design.md). Confirm the migration before changing the default.
2. Propose one app option, `provideRuby({ appearance: 'ruby' })`, with `provideRuby()`
   selecting Base. Give existing apps the explicit Ruby setting in the upgrade guide.
   An app without a setting looks identical to a new installation at runtime. Treat the
   default change as a visual breaking change and follow the [release policy](../changelog.md).
3. Define each preset once. Resolve preset defaults first, then app style and palette
   overrides, then live changes. Keep [component overrides](../restyling.md) local.
   Test switching back and forth for stale values and check server rendering, hydration
   and nonce handling. Keep existing Ruby screenshots as the reference.
4. Wire the showcase control to the same configuration path. Verify the pilot in both
   appearances before extending coverage to forms, overlays, navigation, layout and data.
   Review signature effects individually where a design depends on a specific color or shape.
5. Run visual checks for both appearances in light and dark at Instant. Check slow motion,
   reduced motion, hover travel, keyboard focus, disabled, loading and error states. Measure
   contrast for text, control boundaries and focus indicators. Check the mobile drawer,
   reload, blocked storage, custom palette reset and switching with a mounted overlay.
6. Update installation, configuration, restyling, affected component guides and copied
   examples together. Confirm a fresh app gets Base and an upgraded app configured for Ruby
   matches the original baselines.
