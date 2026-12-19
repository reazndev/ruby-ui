import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { loadEffectStyles } from './styles';

export type RubyProgressiveBlurSide = 'top' | 'bottom' | 'left' | 'right';

const LAYERS = 6;
const TOWARD: Record<RubyProgressiveBlurSide, string> = {
  top: 'to top',
  bottom: 'to bottom',
  left: 'to left',
  right: 'to right',
};

/**
 * A blur that grows toward one edge of its positioned parent: stacked backdrop blurs, each
 * doubling and masked to its own band. Supports all four edges (`top`, `bottom`, `left`, `right`).
 * Set `--ruby-blur-size` (or `height`/`width` on the host) to control how far the blur reaches.
 *
 *   <div class="scroll-area"> … <ruby-progressive-blur side="bottom" /></div>
 */
@Component({
  selector: 'ruby-progressive-blur',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (layer of layers(); track $index) {
      <span
        class="ruby-pblur-layer"
        [style.backdrop-filter]="layer.filter"
        [style.mask-image]="layer.mask"
      ></span>
    }
  `,
  host: {
    class: 'ruby-progressive-blur',
    'aria-hidden': 'true',
    '[attr.data-side]': 'side()',
  },
})
export class RubyProgressiveBlur {
  readonly side = input<RubyProgressiveBlurSide>('bottom');
  /** Blur at the edge, in px. */
  readonly blur = input(12);

  protected readonly layers = computed(() => {
    const toward = TOWARD[this.side()];
    const band = 100 / LAYERS;
    return Array.from({ length: LAYERS }, (_, i) => {
      const from = i * band;
      const p1 = from + band;
      const p2 = Math.min(100, from + 2 * band);
      const p3 = Math.min(100, from + 3 * band);
      const stops =
        p2 >= 100
          ? `transparent ${from}%, #000 ${Math.min(100, p1)}%`
          : `transparent ${from}%, #000 ${p1}%, #000 ${p2}%, transparent ${p3}%`;
      return {
        filter: `blur(${(this.blur() / 2 ** (LAYERS - 1 - i)).toFixed(2)}px)`,
        mask: `linear-gradient(${toward}, ${stops})`,
      };
    });
  });

  constructor() {
    loadEffectStyles();
  }
}
