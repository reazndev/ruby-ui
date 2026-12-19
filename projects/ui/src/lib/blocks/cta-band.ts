import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';

import { RUBY_BLOCK_OPTIONS, RubyBlock, RubyBlockOptions } from './block';
import { RubyInView } from '../effects/in-view';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';

/**
 * - `well`: a recessed band.
 * - `ruby`: a raised ruby band (+1) with light text.
 */
export type RubyCtaLook = 'well' | 'ruby';

/**
 * The closing call to action of a page: the shared block heading (`heading`, `eyebrow`, `lede`,
 * `layout`, `align`) and the projected actions, on one band. With `layout="aside"` the heading
 * takes the left and the actions sit on the right.
 *
 *   <ruby-cta-band heading="Start building" lede="Free while you try it.">
 *     <a rubyButton variant="primary" href="/start">Get started</a>
 *   </ruby-cta-band>
 */
@Component({
  selector: 'ruby-cta-band',
  imports: [RubyBlock, RubyShape, RubyLayer, RubyInView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RUBY_BLOCK_OPTIONS],
  host: { class: 'ruby-cta-band', '[attr.data-look]': 'look()' },
  template: `
    <div
      class="ruby-cta-surface"
      rubyShape
      [rubyLayer]="ruby() ? 1 : -1"
      [rubyPaint]="'primary'"
      rubyInView
    >
      <ruby-block
        class="ruby-cta-block"
        [options]="options"
      >
        <ng-container ngProjectAs="[rubyBlockHead]"
          ><ng-content select="[rubyBlockHead]"
        /></ng-container>
        <div class="ruby-cta-actions"><ng-content /></div>
      </ruby-block>
    </div>
  `,
  styleUrl: './cta-band.scss',
})
export class RubyCtaBand {
  readonly look = input<RubyCtaLook>('well');

  protected readonly options = inject(RubyBlockOptions);
  protected readonly ruby = computed(() => this.look() === 'ruby');
}
