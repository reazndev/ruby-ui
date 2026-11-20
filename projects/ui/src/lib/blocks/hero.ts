import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { RuInView, RuStagger } from '../effects/in-view';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuShapeClip } from '../signature/shape-clip/shape-clip';

/**
 * - `backdrop`: the art fills a sunken stage (−2) behind the copy, clipped to its G2 outline and
 *   fading out under the text.
 * - `center`: the copy is centred, the art (if any) sits below it.
 * - `split`: copy on the left, art on the right; stacked below 760px of container width.
 */
export type RuHeroLayout = 'backdrop' | 'center' | 'split';

/**
 * The first block of a site. Projects its parts by attribute and plays their entrance in order:
 * eyebrow, title, lede, actions, then the art.
 *
 *   <ru-hero layout="split">
 *     <p ruHeroEyebrow>New</p>
 *     <h1 ruHeroTitle>Feels <ru-text-loop [words]="words" /></h1>
 *     <p ruHeroLede>One line.</p>
 *     <div ruHeroActions><a ruButton variant="primary">Start</a></div>
 *     <ru-image ruHeroArt src="shot.jpg" alt="…" ratio="16/10" />
 *   </ru-hero>
 */
@Component({
  selector: 'ru-hero',
  imports: [NgTemplateOutlet, RuStagger, RuInView, RuShape, RuLayer, RuShapeClip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-hero', '[attr.data-layout]': 'layout()' },
  template: `
    <ng-template #art><ng-content select="[ruHeroArt]" /></ng-template>
    <div class="ru-hero-inner">
      @if (layout() === 'backdrop') {
        <div class="ru-hero-stage" ruShape ruLayer="-2" aria-hidden="true">
          <div class="ru-hero-art" ruShapeClip><ng-container [ngTemplateOutlet]="art" /></div>
        </div>
      }
      <div class="ru-hero-copy" ruStagger="blur" [ruStaggerStep]="80">
        <ng-content select="[ruHeroEyebrow]" />
        <ng-content select="[ruHeroTitle]" />
        <ng-content select="[ruHeroLede]" />
        <ng-content select="[ruHeroActions]" />
      </div>
      @if (layout() !== 'backdrop') {
        <div class="ru-hero-art" ruInView="spring"><ng-container [ngTemplateOutlet]="art" /></div>
      }
    </div>
  `,
  styleUrl: './hero.scss',
})
export class RuHero {
  readonly layout = input<RuHeroLayout>('center');
}
