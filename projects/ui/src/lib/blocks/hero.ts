import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';

import { type RubyBlockAlign } from './block';
import { RubyStagger } from '../effects/in-view';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { RubyShapeClip } from '../layout/shape-clip';

/**
 * The first block of a site. The art (an ASCII field, a shader, a dither) fills a sunken stage
 * (−1) behind the copy, clipped to its G2 outline and fading out under the text. The copy is
 * projected by attribute and enters in order: eyebrow, title, lede, actions. `align` centres the
 * copy (the default) or lines it up on the start edge, with the art clearing behind it.
 *
 *   <ruby-hero>
 *     <ruby-ascii-art rubyHeroArt pattern="noise" label="Drifting noise" />
 *     <p rubyHeroEyebrow>New</p>
 *     <h1 rubyHeroTitle>Feels <ruby-text-loop [words]="words" /></h1>
 *     <p rubyHeroLede>One line.</p>
 *     <div rubyHeroActions><a rubyButton variant="primary">Start</a></div>
 *   </ruby-hero>
 */
@Component({
  selector: 'ruby-hero',
  imports: [RubyStagger, RubyShape, RubyLayer, RubyShapeClip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-hero', '[attr.data-align]': 'align()' },
  template: `
    <div class="ruby-hero-inner">
      <div
        class="ruby-hero-stage"
        rubyShape
        rubyLayer="-1"
        aria-hidden="true"
      >
        <div
          class="ruby-hero-art"
          rubyShapeClip
          ><ng-content select="[rubyHeroArt]"
        /></div>
      </div>
      <div
        class="ruby-hero-copy"
        rubyStagger
        [rubyStaggerStep]="80"
      >
        <ng-content select="[rubyHeroEyebrow]" />
        <ng-content select="[rubyHeroTitle]" />
        <ng-content select="[rubyHeroLede]" />
        <ng-content select="[rubyHeroActions]" />
      </div>
    </div>
  `,
  styleUrl: './hero.scss',
})
export class RubyHero {
  readonly align = input<RubyBlockAlign>('center');
}
