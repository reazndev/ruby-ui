import { ChangeDetectionStrategy, Component, Directive, ViewEncapsulation, computed, inject, input } from '@angular/core';
import { RuInView, RuStagger } from '../effects/in-view';

/**
 * - `stacked`: the heading sits above the content.
 * - `aside`: the heading takes a left column on containers 760px and wider, and stacks above the
 *   content on narrower ones.
 */
export type RuBlockLayout = 'stacked' | 'aside';

/** Where a stacked heading and the block's own controls line up. An aside heading always starts. */
export type RuBlockAlign = 'center' | 'start';

/**
 * The heading settings every block shares. Blocks take them as a host directive
 * (`hostDirectives: [RU_BLOCK_OPTIONS]`) and hand them to the `ru-block` in their template, so
 * `heading`, `eyebrow`, `lede`, `layout` and `align` read the same on every block.
 */
@Directive()
export class RuBlockOptions {
  readonly heading = input('');
  readonly eyebrow = input('');
  readonly lede = input('');
  readonly layout = input<RuBlockLayout>('stacked');
  readonly align = input<RuBlockAlign>('center');
}

export const RU_BLOCK_OPTIONS = {
  directive: RuBlockOptions,
  inputs: ['heading', 'eyebrow', 'lede', 'layout', 'align'],
};

/**
 * A page section for sites: an optional eyebrow, a display heading and a lede, then the content.
 * The heading parts enter in sequence and the content rises in the first time the block scrolls
 * into view. Every other block (pricing, FAQ, project grid) is built on it, and any content can go
 * inside one.
 *
 *   <ru-block eyebrow="Features" heading="Small parts" layout="aside">
 *     <ru-bento>…</ru-bento>
 *   </ru-block>
 *
 * Extra content for the heading (a button under an aside heading) goes in `[ruBlockHead]`. The
 * host sets `--block-align` (`center` or `start`) for content that lines up with the heading.
 */
@Component({
  selector: 'ru-block',
  imports: [RuStagger, RuInView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RU_BLOCK_OPTIONS],
  host: { class: 'ru-block', '[attr.data-layout]': 'o().layout()', '[attr.data-align]': 'o().align()' },
  template: `
    <div class="ru-block-inner">
      <header class="ru-block-head" ruStagger [ruStaggerStep]="70">
        @if (o().eyebrow()) {
          <p class="ru-block-eyebrow">{{ o().eyebrow() }}</p>
        }
        @if (o().heading()) {
          <h2 class="ru-block-heading">{{ o().heading() }}</h2>
        }
        @if (o().lede()) {
          <p class="ru-block-lede">{{ o().lede() }}</p>
        }
        <ng-content select="[ruBlockHead]" />
      </header>
      <div class="ru-block-body" ruInView><ng-content /></div>
    </div>
  `,
  styleUrl: './block.scss',
})
export class RuBlock {
  /** The settings of the block this section belongs to; without it, the section's own inputs. */
  readonly options = input<RuBlockOptions>();

  private readonly own = inject(RuBlockOptions, { self: true });
  protected readonly o = computed(() => this.options() ?? this.own);
}
