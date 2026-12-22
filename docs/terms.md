# Terms

## Layers

Every surface sits on one of four layers. A higher number looks closer to you. Set it with
`rubyLayer`.

- **−2** is a well inside a −1, such as a field in a card. You get it automatically.
- **−1 field** is the default surface: cards, panels, inputs, triggers and trays.
- **0** is the ground, which is the page itself.
- **+1** is for things that float above the page (menus, popovers, dialogs, toasts) and for knobs
  and primary buttons. These docs call a floating one a "float".

See [design.md](design.md#layers) for the paint of each layer.

## Well

A surface that looks pressed into the one behind it, with an inner shadow along its edge. Text
fields, trays and cards are wells. Layers −1 and −2 are wells.

## Cap

The raised face of a control: a light gradient, a highlight along the top edge and a drop shadow.
Primary and danger buttons have one.

## G2 corners

Rounded corners whose curve starts gradually, so you do not see where the straight edge ends. A
plain `border-radius` corner is G1, which jumps straight into a circular arc. Ruby UI draws G2
corners with SVG, so they look the same in every browser. `--smooth` sets how gradual the curve is.
Circles and pill ends stay round.

## Fused shapes

Neighbouring items that are on, such as two selected toggle buttons, share one outline instead of
sitting side by side. Where their sizes differ, the outline turns inward in a concave corner.

## Base and Ruby

The two appearances. Base, the default, has neutral colors, a charcoal accent that turns off-white
in dark mode, 8px control corners and the system font. Ruby is the original design: warm colors, a
ruby accent, pill controls and Figtree Round. Both use the same components, layers and motion. See
[theming](theming.md#appearance).

## Speed and Instant

One setting scales every animation. The speeds are Instant, Swift, Default and Calm. At Instant,
changes happen with no animation. Users who ask their system for reduced motion start there. See
[motion.md](motion.md#speed).
