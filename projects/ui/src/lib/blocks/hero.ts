import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { RuStagger } from '../effects/in-view';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuShapeClip } from '../signature/shape-clip/shape-clip';
import { RuBlockAlign } from './block';

/**
 * The first block of a site. The art (an ASCII field, a shader, a dither) fills a sunken stage
 * (−2) behind the copy, clipped to its G2 outline and fading out under the text. The copy is
 * projected by attribute and enters in order: eyebrow, title, lede, actions. `align` centres the
 * copy (the default) or lines it up on the start edge, with the art clearing behind it.
 *
 *   <ru-hero>
 *     <ru-ascii-art ruHeroArt pattern="noise" label="Drifting noise" />
 *     <p ruHeroEyebrow>New</p>
 *     <h1 ruHeroTitle>Feels <ru-text-loop [words]="words" /></h1>
 *     <p ruHeroLede>One line.</p>
 *     <div ruHeroActions><a ruButton variant="primary">Start</a></div>
 *   </ru-hero>
 */
@Component({
  selector: 'ru-hero',
  imports: [RuStagger, RuShape, RuLayer, RuShapeClip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-hero', '[attr.data-align]': 'align()' },
  template: `
    <div class="ru-hero-inner">
      <div class="ru-hero-stage" ruShape ruLayer="-2" aria-hidden="true">
        <div class="ru-hero-art" ruShapeClip><ng-content select="[ruHeroArt]" /></div>
      </div>
      <div class="ru-hero-copy" ruStagger [ruStaggerStep]="80">
        <ng-content select="[ruHeroEyebrow]" />
        <ng-content select="[ruHeroTitle]" />
        <ng-content select="[ruHeroLede]" />
        <ng-content select="[ruHeroActions]" />
      </div>
    </div>
  `,
  styleUrl: './hero.scss',
})
export class RuHero {
  readonly align = input<RuBlockAlign>('center');
}
