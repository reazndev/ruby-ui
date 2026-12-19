import { ScrollingModule } from '@angular/cdk/scrolling';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  inject,
  input,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';

import { sampleRows, sampleText } from './placeholder';
import { RubyEmptyState } from '../feedback/empty-state';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { rubyInbox } from '../icons';
import { RubyScrollFade } from '../layout/scroll-fade';
import { injectRubyLabels } from '../services/labels';

/**
 * - `well`: rows sit in one recessed (−1) well whose top and bottom edges fade while it scrolls.
 * - `lines`: rows on the ground with row lines.
 */
export type RubyVirtualListLook = 'well' | 'lines';

/** The template for one row; the item and its index are the context. */
@Directive({ selector: 'ng-template[rubyVirtualItem]' })
export class RubyVirtualItem<T = unknown> {
  readonly template = inject<TemplateRef<{ $implicit: T; index: number }>>(TemplateRef);
}

/**
 * A long list that renders only the rows in view, on the CDK virtual scroll viewport. Rows have a
 * fixed height and plain CSS corners; only the well (one element) goes through the shape engine.
 *
 *   <ruby-virtual-list [items]="logs" [itemSize]="36">
 *     <ng-template rubyVirtualItem let-log>{{ log.message }}</ng-template>
 *   </ruby-virtual-list>
 *
 * The height comes from `--vlist-h` (320px). `loading` draws the rows as skeleton bones, over
 * sample rows while there are no items yet. With no items and not loading, it shows an empty
 * state; project your own `ruby-empty-state` to change it.
 */
@Component({
  selector: 'ruby-virtual-list',
  imports: [
    ScrollingModule,
    NgTemplateOutlet,
    RubyShape,
    RubyLayer,
    RubyScrollFade,
    RubyEmptyState,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    {
      directive: RubyAutoSkeleton,
      inputs: [
        'rubySkeleton: loading',
        'rubySkeletonDelay',
        'rubySkeletonMinDuration',
        'rubySkeletonFrom',
      ],
    },
  ],
  host: { class: 'ruby-vlist', '[attr.data-look]': 'look()', '[style.--row-h.px]': 'itemSize()' },
  template: `
    @if (look() === 'well') {
      <span
        class="ruby-vlist-well"
        rubyShape
        rubyLayer="-1"
        aria-hidden="true"
      ></span>
    }
    @if (sampling()) {
      <div class="ruby-vlist-viewport">
        @for (i of samples; track i) {
          <div class="ruby-vlist-row"
            ><span>{{ sample(i, 0) }}</span
            ><span>{{ sample(i, 1) }}</span></div
          >
        }
      </div>
    } @else if (items().length) {
      <cdk-virtual-scroll-viewport
        class="ruby-vlist-viewport"
        [itemSize]="itemSize()"
        rubyScrollFade="y"
      >
        <div
          *cdkVirtualFor="let item of items(); let i = index; trackBy: trackBy()"
          class="ruby-vlist-row"
        >
          <ng-container
            *ngTemplateOutlet="row().template; context: { $implicit: item, index: i }"
          />
        </div>
      </cdk-virtual-scroll-viewport>
    } @else {
      <div class="ruby-vlist-empty">
        <ng-content select="ruby-empty-state"
          ><ruby-empty-state
            variant="row"
            [icon]="emptyIcon"
            [text]="labels.nothingHere"
        /></ng-content>
      </div>
    }
  `,
  styleUrl: './virtual-list.scss',
})
export class RubyVirtualList<T> {
  protected readonly labels = injectRubyLabels();
  readonly items = input.required<readonly T[]>();
  /** Row height in px. */
  readonly itemSize = input(36);
  readonly look = input<RubyVirtualListLook>('well');
  readonly trackBy = input<(index: number, item: T) => unknown>((i) => i);

  protected readonly row = contentChild.required(RubyVirtualItem);
  protected readonly emptyIcon = rubyInbox;
  // Enough rows to fill a tall list; the viewport clips the rest.
  protected readonly samples = sampleRows(24);
  protected readonly sample = sampleText;

  private readonly skeleton = inject(RubyAutoSkeleton);
  /** Loading with no items yet: plain sample rows lay the list out for the bones. */
  protected readonly sampling = computed(
    () => this.skeleton.loading() && this.items().length === 0,
  );
}

export const RubyVirtualListImports = [RubyVirtualList, RubyVirtualItem] as const;
