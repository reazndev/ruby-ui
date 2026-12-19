import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';

import { RubyInView, RubyStagger } from '../effects/in-view';

/**
 * - `stacked`: the heading sits above the content.
 * - `aside`: the heading takes a left column on containers 760px and wider, and stacks above the
 *   content on narrower ones.
 */
export type RubyBlockLayout = 'stacked' | 'aside';

/** Where a stacked heading and the block's own controls line up. An aside heading always starts. */
export type RubyBlockAlign = 'center' | 'start';

/**
 * The heading settings every block shares. Blocks take them as a host directive
 * (`hostDirectives: [RUBY_BLOCK_OPTIONS]`) and hand them to the `ruby-block` in their template, so
 * `heading`, `eyebrow`, `lede`, `layout` and `align` read the same on every block.
 */
@Directive()
export class RubyBlockOptions {
  readonly heading = input('');
  readonly eyebrow = input('');
  readonly lede = input('');
  readonly layout = input<RubyBlockLayout>('stacked');
  readonly align = input<RubyBlockAlign>('center');
}

export const RUBY_BLOCK_OPTIONS = {
  directive: RubyBlockOptions,
  inputs: ['heading', 'eyebrow', 'lede', 'layout', 'align'],
};

/**
 * A page section for sites: an optional eyebrow, a display heading and a lede, then the content.
 * The heading parts enter in sequence and the content rises in the first time the block scrolls
 * into view. Every other block (pricing, project grid) is built on it, and any content can go
 * inside one.
 *
 *   <ruby-block eyebrow="Features" heading="Small parts" layout="aside">
 *     <ruby-grid>…</ruby-grid>
 *   </ruby-block>
 *
 * Extra content for the heading (a button under an aside heading) goes in `[rubyBlockHead]`. The
 * host sets `--block-align` (`center` or `start`) for content that lines up with the heading.
 */
@Component({
  selector: 'ruby-block',
  imports: [RubyStagger, RubyInView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RUBY_BLOCK_OPTIONS],
  host: {
    class: 'ruby-block',
    '[attr.data-layout]': 'o().layout()',
    '[attr.data-align]': 'o().align()',
  },
  template: `
    <div class="ruby-block-inner">
      <header
        class="ruby-block-head"
        rubyStagger
        [rubyStaggerStep]="70"
      >
        @if (o().eyebrow()) {
          <p class="ruby-block-eyebrow">{{ o().eyebrow() }}</p>
        }
        @if (o().heading()) {
          <h2 class="ruby-block-heading">{{ o().heading() }}</h2>
        }
        @if (o().lede()) {
          <p class="ruby-block-lede">{{ o().lede() }}</p>
        }
        <ng-content select="[rubyBlockHead]" />
      </header>
      <div
        class="ruby-block-body"
        rubyInView
        ><ng-content
      /></div>
    </div>
  `,
  styleUrl: './block.scss',
})
export class RubyBlock {
  /** The settings of the block this section belongs to; without it, the section's own inputs. */
  readonly options = input<RubyBlockOptions>();

  private readonly own = inject(RubyBlockOptions, { self: true });
  protected readonly o = computed(() => this.options() ?? this.own);
}
