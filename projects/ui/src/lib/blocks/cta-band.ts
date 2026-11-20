import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, inject, input } from '@angular/core';
import { RuInView } from '../effects/in-view';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuMotionGrid } from '../showpiece/grid/motion-grid';
import { RU_BLOCK_OPTIONS, RuBlock, RuBlockOptions } from './block';

/**
 * - `ripple`: a sunken band (−2) with a dot grid that ripples out from the pointer behind the copy.
 * - `ruby`: a raised ruby band (+1) with light text.
 */
export type RuCtaLook = 'ripple' | 'ruby';

/**
 * The closing call to action of a page: the shared block heading (`heading`, `eyebrow`, `lede`,
 * `layout`, `align`) and the projected actions, on one band. With `layout="aside"` the heading
 * takes the left and the actions sit on the right.
 *
 *   <ru-cta-band heading="Start building" lede="Free while you try it.">
 *     <a ruButton variant="primary" href="/start">Get started</a>
 *   </ru-cta-band>
 */
@Component({
  selector: 'ru-cta-band',
  imports: [RuBlock, RuShape, RuLayer, RuMotionGrid, RuInView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RU_BLOCK_OPTIONS],
  host: { class: 'ru-cta-band', '[attr.data-look]': 'look()' },
  template: `
    <div class="ru-cta-surface" ruShape [ruLayer]="ruby() ? 1 : -2" [ruPaint]="ruby() ? 'primary' : 'surface'" ruInView>
      @if (!ruby()) {
        <ru-motion-grid class="ru-cta-grid" pattern="ripple" cell="dot" [size]="6" [gap]="10" aria-hidden="true" />
      }
      <ru-block class="ru-cta-block" [options]="options">
        <ng-container ngProjectAs="[ruBlockHead]"><ng-content select="[ruBlockHead]" /></ng-container>
        <div class="ru-cta-actions"><ng-content /></div>
      </ru-block>
    </div>
  `,
  styleUrl: './cta-band.scss',
})
export class RuCtaBand {
  readonly look = input<RuCtaLook>('ripple');

  protected readonly options = inject(RuBlockOptions);
  protected readonly ruby = computed(() => this.look() === 'ruby');
}
