import { Directive, input } from '@angular/core';
import { loadEffectStyles } from './styles';

/**
 * - `sweep`: a soft light band runs across the text without a break.
 * - `glint`: a narrow ruby glint crosses, then rests.
 * - `breathe`: the whole label slowly brightens and dims.
 */
export type RuTextShimmerVariant = 'sweep' | 'glint' | 'breathe';

/**
 * A light that moves across text, for "thinking" and loading labels. Colors come from the text
 * tokens, so it works in both themes. At Instant the label shows in its resting color.
 *
 *   <span ruTextShimmer>Thinking</span>
 */
@Directive({
  selector: '[ruTextShimmer]',
  host: { class: 'ru-shimmer', '[attr.data-shimmer]': 'variant()' },
})
export class RuTextShimmer {
  readonly variant = input<RuTextShimmerVariant, RuTextShimmerVariant | ''>('sweep', {
    alias: 'ruTextShimmer',
    transform: (v) => v || 'sweep',
  });

  constructor() {
    loadEffectStyles();
  }
}
