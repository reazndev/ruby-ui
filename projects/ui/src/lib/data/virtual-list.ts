import { ScrollingModule } from '@angular/cdk/scrolling';
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, ViewEncapsulation, contentChild, inject, input } from '@angular/core';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuScrollFade } from './scroll-fade';

/**
 * - `lines`: rows on the ground with row lines.
 * - `well`: rows sit in one recessed (−2) well whose top and bottom edges fade while it scrolls.
 */
export type RuVirtualListLook = 'lines' | 'well';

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
 * The height comes from `--vlist-h` (320px).
 */
@Component({
  selector: 'ru-virtual-list',
  imports: [ScrollingModule, NgTemplateOutlet, RuShape, RuLayer, RuScrollFade],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-vlist', '[attr.data-look]': 'look()', '[style.--row-h.px]': 'itemSize()' },
  template: `
    @if (look() === 'well') {
      <span class="ru-vlist-well" ruShape ruLayer="-2" aria-hidden="true"></span>
    }
    <cdk-virtual-scroll-viewport class="ru-vlist-viewport" [itemSize]="itemSize()" ruScrollFade="y">
      <div *cdkVirtualFor="let item of items(); let i = index; trackBy: trackBy()" class="ru-vlist-row">
        <ng-container *ngTemplateOutlet="row()?.template ?? null; context: { $implicit: item, index: i }" />
      </div>
    </cdk-virtual-scroll-viewport>
  `,
  styleUrl: './virtual-list.scss',
})
export class RuVirtualList<T> {
  readonly items = input.required<readonly T[]>();
  /** Row height in px. */
  readonly itemSize = input(36);
  readonly look = input<RuVirtualListLook>('lines');
  readonly trackBy = input<(index: number, item: T) => unknown>((i) => i);

  protected readonly row = contentChild(RuVirtualItem);
}
