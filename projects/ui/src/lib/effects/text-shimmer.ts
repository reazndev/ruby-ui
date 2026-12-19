import { Directive } from '@angular/core';

import { loadEffectStyles } from './styles';

/**
 * A soft light band that sweeps across text without a break, for "thinking" and loading labels.
 * Colors come from the text tokens, so it works in both themes. At Instant the label shows in its
 * resting color.
 *
 *   <span rubyTextShimmer>Thinking</span>
 */
@Directive({
  selector: '[rubyTextShimmer]',
  host: { class: 'ruby-shimmer' },
})
export class RubyTextShimmer {
  constructor() {
    loadEffectStyles();
  }
}
