import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input } from '@angular/core';
import { loadEffectStyles } from './styles';

const LAYERS = 6;

/**
 * A blur that grows toward one edge of its positioned parent: stacked backdrop blurs, each
 * doubling and masked to its own band. `tint` also fades the content into the page color.
 *
 *   <div class="scroll-area"> … <ru-progressive-blur side="bottom" /></div>
 */
@Component({
  selector: 'ru-progressive-blur',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (layer of layers(); track $index) {
      <span class="ru-pblur-layer" [style.backdrop-filter]="layer.filter" [style.mask-image]="layer.mask"></span>
    }
  `,
  host: {
    class: 'ru-progressive-blur',
    'aria-hidden': 'true',
    '[attr.data-side]': 'side()',
    '[attr.data-tint]': 'tint() ? "" : null',
  },
})
export class RuProgressiveBlur {
  readonly side = input<'top' | 'bottom'>('bottom');
  /** Blur at the edge, in px. */
  readonly blur = input(12);
  readonly tint = input(false, { transform: booleanAttribute });

  protected readonly layers = computed(() => {
    const toward = this.side() === 'bottom' ? 'to bottom' : 'to top';
    const band = 100 / LAYERS;
    return Array.from({ length: LAYERS }, (_, i) => {
      const from = i * band;
      return {
        filter: `blur(${(this.blur() / 2 ** (LAYERS - 1 - i)).toFixed(2)}px)`,
        mask: `linear-gradient(${toward}, transparent ${from}%, #000 ${from + band}%, #000 ${Math.min(100, from + 2 * band)}%, transparent ${Math.min(100, from + 3 * band)}%)`,
      };
    });
  });

  constructor() {
    loadEffectStyles();
  }
}
