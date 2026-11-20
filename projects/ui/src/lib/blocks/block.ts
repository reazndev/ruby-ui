import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { RuInView, RuStagger } from '../effects/in-view';

/**
 * - `center`: the heading sits centred above the content.
 * - `start`: the heading sits at the start edge above the content.
 * - `aside`: the heading takes a left column on wide containers and stacks on narrow ones.
 */
export type RuBlockLayout = 'center' | 'start' | 'aside';

/**
 * A page section for sites: an optional eyebrow, a display heading and a lede, then the content.
 * The heading parts enter in sequence and the content rises in the first time the block scrolls
 * into view. Any block (pricing, FAQ, project grid) goes inside one.
 *
 *   <ru-block eyebrow="Pricing" heading="Pick a plan" lede="Change or cancel any time.">
 *     <ru-pricing [tiers]="tiers" />
 *   </ru-block>
 *
 * Extra content for the heading column (a button under an aside heading) goes in `[ruBlockAside]`.
 */
@Component({
  selector: 'ru-block',
  imports: [RuStagger, RuInView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-block', '[attr.data-layout]': 'layout()' },
  template: `
    <div class="ru-block-inner">
      @if (heading()) {
        <header class="ru-block-head" ruStagger="blur" [ruStaggerStep]="70">
          @if (eyebrow()) {
            <p class="ru-block-eyebrow">{{ eyebrow() }}</p>
          }
          <h2 class="ru-block-heading">{{ heading() }}</h2>
          @if (lede()) {
            <p class="ru-block-lede">{{ lede() }}</p>
          }
          <ng-content select="[ruBlockAside]" />
        </header>
      }
      <div class="ru-block-body" ruInView="rise"><ng-content /></div>
    </div>
  `,
  styleUrl: './block.scss',
})
export class RuBlock {
  readonly heading = input<string>('');
  readonly eyebrow = input<string>('');
  readonly lede = input<string>('');
  readonly layout = input<RuBlockLayout>('center');
}
