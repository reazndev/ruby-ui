import { ScrollingModule } from '@angular/cdk/scrolling';
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, ViewEncapsulation, computed, contentChild, inject, input } from '@angular/core';
import { RuAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RuEmptyState } from '../feedback/empty-state';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { ruInbox } from '../icons';
import { sampleRows, sampleText } from './placeholder';
import { RuScrollFade } from '../layout/scroll-fade';

/**
 * - `well`: rows sit in one recessed (−1) well whose top and bottom edges fade while it scrolls.
 * - `lines`: rows on the ground with row lines.
 */
export type RuVirtualListLook = 'well' | 'lines';

/** The template for one row; the item and its index are the context. */
@Directive({ selector: 'ng-template[ruVirtualItem]' })
export class RuVirtualItem<T = unknown> {
  readonly template = inject<TemplateRef<{ $implicit: T; index: number }>>(TemplateRef);
}

/**
 * A long list that renders only the rows in view, on the CDK virtual scroll viewport. Rows have a
 * fixed height and plain CSS corners; only the well (one element) goes through the shape engine.
 *
 *   <ru-virtual-list [items]="logs" [itemSize]="36">
 *     <ng-template ruVirtualItem let-log>{{ log.message }}</ng-template>
 *   </ru-virtual-list>
 *
 * The height comes from `--vlist-h` (320px). `loading` draws the rows as skeleton bones, over
 * sample rows while there are no items yet. With no items and not loading, it shows an empty
 * state; project your own `ru-empty-state` to change it.
 */
@Component({
  selector: 'ru-virtual-list',
  imports: [ScrollingModule, NgTemplateOutlet, RuShape, RuLayer, RuScrollFade, RuEmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [{ directive: RuAutoSkeleton, inputs: ['ruSkeleton: loading', 'ruSkeletonDelay', 'ruSkeletonMinDuration', 'ruSkeletonFrom'] }],
  host: { class: 'ru-vlist', '[attr.data-look]': 'look()', '[style.--row-h.px]': 'itemSize()' },
  template: `
    @if (look() === 'well') {
      <span class="ru-vlist-well" ruShape ruLayer="-1" aria-hidden="true"></span>
    }
    @if (sampling()) {
      <div class="ru-vlist-viewport">
        @for (i of samples; track i) {
          <div class="ru-vlist-row"><span>{{ sample(i, 0) }}</span><span>{{ sample(i, 1) }}</span></div>
        }
      </div>
    } @else if (items().length) {
      <cdk-virtual-scroll-viewport class="ru-vlist-viewport" [itemSize]="itemSize()" ruScrollFade="y">
        <div *cdkVirtualFor="let item of items(); let i = index; trackBy: trackBy()" class="ru-vlist-row">
          <ng-container *ngTemplateOutlet="row()?.template ?? null; context: { $implicit: item, index: i }" />
        </div>
      </cdk-virtual-scroll-viewport>
    } @else {
      <div class="ru-vlist-empty">
        <ng-content select="ru-empty-state"><ru-empty-state variant="row" [icon]="emptyIcon" text="Nothing here yet" /></ng-content>
      </div>
    }
  `,
  styleUrl: './virtual-list.scss',
})
export class RuVirtualList<T> {
  readonly items = input.required<readonly T[]>();
  /** Row height in px. */
  readonly itemSize = input(36);
  readonly look = input<RuVirtualListLook>('well');
  readonly trackBy = input<(index: number, item: T) => unknown>((i) => i);

  protected readonly row = contentChild(RuVirtualItem);
  protected readonly emptyIcon = ruInbox;
  // Enough rows to fill a tall list; the viewport clips the rest.
  protected readonly samples = sampleRows(24);
  protected readonly sample = sampleText;

  private readonly skeleton = inject(RuAutoSkeleton);
  /** Loading with no items yet: plain sample rows lay the list out for the bones. */
  protected readonly sampling = computed(() => this.skeleton.loading() && this.items().length === 0);
}
