import { Directive, input, numberAttribute } from '@angular/core';

/**
 * The four layers: −1 field (cards, panels, trays, fields), 0 ground, +1 raised (floats, knobs,
 * primary buttons), and −2 for a well inside a −1. A −1 inside a −1 already paints as −2 on its own,
 * so `-2` is only for the rare well that has to sit deeper than its context says.
 */
export type RubyLayerLevel = -2 | -1 | 0 | 1;

/**
 * Which +1 paint to use: `float` for popups, toasts and other floating surfaces, `control` for
 * knobs you drag (`--p1-*`), `quiet` for a flat tint (secondary buttons, selection thumbs, keys),
 * `primary` for the ruby primary fill (`--pri-*`). Ignored on other layers.
 */
export type RubyPaint = 'float' | 'control' | 'quiet' | 'primary';

/**
 * Sets the `--s-*` paint variables for a layer, including hover and pressed paint (applied when the
 * element also has `rubyInteractive`). Pair it with `rubyShape`; without it the paint falls back to a
 * plain CSS background, ring and shadow.
 *
 *   <div rubyShape rubyLayer="-1">card</div>
 *   <div rubyShape rubyLayer="1">menu</div>
 *   <span rubyShape rubyLayer="1" rubyPaint="control">knob</span>
 */
@Directive({
  selector: '[rubyLayer]',
  host: {
    '[attr.data-layer]': 'layer()',
    '[attr.data-paint]': 'layer() === 1 ? paint() : null',
  },
})
export class RubyLayer {
  readonly layer = input<RubyLayerLevel, unknown>(-1, {
    alias: 'rubyLayer',
    // A bare `rubyLayer` attribute binds an empty string: it means the default field.
    transform: (v) =>
      v === ''
        ? -1
        : ([-2, -1, 0, 1] as const)[
            Math.max(-2, Math.min(1, Math.round(numberAttribute(v, 0)))) + 2
          ],
  });
  readonly paint = input<RubyPaint>('float', { alias: 'rubyPaint' });
}
