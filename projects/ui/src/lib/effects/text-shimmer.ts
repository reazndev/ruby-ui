import { Directive } from '@angular/core';
import { loadEffectStyles } from './styles';

/**
 * A soft light band that sweeps across text without a break, for "thinking" and loading labels.
 * Colors come from the text tokens, so it works in both themes. At Instant the label shows in its
 * resting color.
 *
 *   <span ruTextShimmer>Thinking</span>
 */
@Directive({
  selector: '[ruTextShimmer]',
  host: { class: 'ru-shimmer' },
})
export class RuTextShimmer {
  constructor() {
    loadEffectStyles();
  }
}
