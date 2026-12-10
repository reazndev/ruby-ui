import { Directive, input, numberAttribute } from '@angular/core';

/** The four layers: −1 field (also trays and wells), 0 ground, +1 raised, +2 float. */
export type RuLayerLevel = -1 | 0 | 1 | 2;

/**
 * Which +1 paint to use: `surface` for cards and panels (`--s1-*`), `control` for raised controls
 * (`--p1-*`), `primary` for the ruby primary fill (`--pri-*`). Ignored on other layers.
 */
export type RuPaint = 'surface' | 'control' | 'primary';

/**
 * Sets the `--s-*` paint variables for a layer, including hover and pressed paint (applied when the
 * element also has `ruInteractive`). Pair it with `ruShape`; without it the paint falls back to a
 * plain CSS background, ring and shadow.
 *
 *   <div ruShape ruLayer="1">card</div>
 *   <button ruShape ruInteractive ruLayer="1" ruPaint="control">Save</button>
 */
@Directive({
  selector: '[ruLayer]',
  host: {
    '[attr.data-layer]': 'layer()',
    '[attr.data-paint]': 'layer() === 1 ? paint() : null',
  },
})
export class RuLayer {
  readonly layer = input.required<RuLayerLevel, unknown>({
    alias: 'ruLayer',
    transform: (v) => Math.max(-1, Math.min(2, Math.round(numberAttribute(v, 0)))) as RuLayerLevel,
  });
  readonly paint = input<RuPaint>('surface', { alias: 'ruPaint' });
}
