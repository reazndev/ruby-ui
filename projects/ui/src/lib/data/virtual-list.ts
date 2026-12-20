import {
  CdkVirtualScrollViewport,
  ScrollingModule,
  VIRTUAL_SCROLL_STRATEGY,
  type VirtualScrollStrategy,
} from '@angular/cdk/scrolling';
import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  forwardRef,
  inject,
  input,
  NgZone,
  output,
  TemplateRef,
  untracked,
  viewChild,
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

/**
 * - `top`: the list opens at the first row and keeps its scroll offset when rows change.
 * - `bottom`: the list opens at the last row and stays there while new rows arrive, like a chat.
 *   Rows added above keep the rows in view still.
 */
export type RubyVirtualListAnchor = 'top' | 'bottom';

const byIndex = (index: number) => index;

/** Gives the viewport the list's `strategy`; the CDK reads it once, when the viewport is made. */
@Directive({
  selector: '[rubyVirtualStrategy]',
  providers: [
    {
      provide: VIRTUAL_SCROLL_STRATEGY,
      useFactory: () => inject(RubyVirtualStrategySource).strategy(),
    },
  ],
})
class RubyVirtualStrategy {}

abstract class RubyVirtualStrategySource {
  abstract readonly strategy: () => VirtualScrollStrategy | undefined;
}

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
 *
 * For paging, `reachedEnd` and `reachedStart` fire as the user scrolls near an edge; the app loads
 * the next page and passes the longer `items`.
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
    RubyVirtualStrategy,
  ],
  providers: [
    { provide: RubyVirtualStrategySource, useExisting: forwardRef(() => RubyVirtualList) },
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
  host: {
    class: 'ruby-vlist',
    '[attr.data-look]': 'look()',
    '[attr.data-rows]': "strategy() ? 'auto' : null",
    '[style.--row-h.px]': 'strategy() ? null : itemSize()',
  },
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
    } @else if (items().length && strategy()) {
      <cdk-virtual-scroll-viewport
        class="ruby-vlist-viewport"
        rubyVirtualStrategy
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
export class RubyVirtualList<T> implements RubyVirtualStrategySource {
  protected readonly labels = injectRubyLabels();
  readonly items = input.required<readonly T[]>();
  /** Row height in px. Ignored with a `strategy`. */
  readonly itemSize = input(36);
  readonly look = input<RubyVirtualListLook>('well');
  readonly trackBy = input<(index: number, item: T) => unknown>(byIndex);
  /**
   * A CDK `VirtualScrollStrategy` for rows of different heights. Rows then take the height of
   * their content, and the strategy must place them to match. Read once per viewport.
   */
  readonly strategy = input<VirtualScrollStrategy | undefined>(undefined);
  readonly anchor = input<RubyVirtualListAnchor>('top');
  /** How near an edge, in px, the user scrolls before `reachedStart` or `reachedEnd` fires. */
  readonly reachThreshold = input(200);
  /** The user scrolled near the first row. Fires again after leaving or after rows are added above. */
  readonly reachedStart = output<void>();
  /** The user scrolled near the last row, or the rows don't fill the list yet. */
  readonly reachedEnd = output<void>();

  protected readonly row = contentChild.required(RubyVirtualItem);
  protected readonly emptyIcon = rubyInbox;
  // Enough rows to fill a tall list; the viewport clips the rest.
  protected readonly samples = sampleRows(24);
  protected readonly sample = sampleText;

  private readonly skeleton = inject(RubyAutoSkeleton);
  private readonly zone = inject(NgZone);
  private readonly viewport = viewChild(CdkVirtualScrollViewport);
  /** Loading with no items yet: plain sample rows lay the list out for the bones. */
  protected readonly sampling = computed(
    () => this.skeleton.loading() && this.items().length === 0,
  );

  /** The edges the viewport was near at the last check; an edge fires when it becomes near. */
  private near = { start: false, end: false };
  /** Distance to the bottom at the last scroll, kept while rows are added above. */
  private fromBottom = 0;
  private atBottom = false;
  private keepFromBottom = false;
  private rendered: readonly T[] = [];
  private scroller?: HTMLElement;

  constructor() {
    afterRenderEffect((onCleanup) => {
      const viewport = this.viewport();
      if (!viewport) {
        return;
      }
      untracked(() => {
        const bottom = this.anchor() === 'bottom';
        // The edge the list opens at is already near, so it does not fire on load.
        this.near = { start: !bottom, end: bottom };
        this.atBottom = bottom;
        this.keepFromBottom = false;
        this.rendered = this.items();
        const el = viewport.elementRef.nativeElement;
        this.scroller = el;
        const scrolled = viewport.elementScrolled().subscribe(() => this.scrolled());
        const resized = new ResizeObserver(() => this.settle());
        resized.observe(el);
        const spacer = el.querySelector('.cdk-virtual-scroll-spacer');
        if (spacer) {
          resized.observe(spacer);
        }
        onCleanup(() => {
          scrolled.unsubscribe();
          resized.disconnect();
          this.scroller = undefined;
        });
        this.settle();
      });
    });

    afterRenderEffect(() => {
      const items = this.items();
      if (!this.viewport()) {
        return;
      }
      untracked(() => {
        const before = this.rendered;
        this.rendered = items;
        if (before === items || before.length === 0 || items.length === 0) {
          return;
        }
        const above = this.addedAbove(before, items);
        if (above > 0) {
          this.near.start = false;
          this.keepFromBottom = this.anchor() === 'bottom' && !this.atBottom;
        }
        if (!this.same(before, before.length - 1, items, items.length - 1)) {
          this.near.end = false;
        }
        this.settle();
      });
    });
  }

  private scrolled(): void {
    const el = this.scroller;
    if (!el) {
      return;
    }
    this.fromBottom = el.scrollHeight - el.clientHeight - el.scrollTop;
    this.atBottom = this.fromBottom <= 1;
    this.keepFromBottom = false;
    this.check(el);
  }

  /** After rows or sizes change: hold the bottom anchor, then look at the edges. */
  private settle(): void {
    const el = this.scroller;
    if (!el) {
      return;
    }
    if (this.anchor() === 'bottom' && (this.atBottom || this.keepFromBottom)) {
      el.scrollTop = el.scrollHeight - el.clientHeight - (this.atBottom ? 0 : this.fromBottom);
    }
    this.check(el);
  }

  private check(el: Readonly<HTMLElement>): void {
    // Until the strategy sizes the content, the list looks as if it were at both edges.
    const spacer = el.querySelector<HTMLElement>('.cdk-virtual-scroll-spacer');
    if ((spacer?.style.height ?? '') === '') {
      return;
    }
    const threshold = this.reachThreshold();
    const start = el.scrollTop <= threshold;
    const end = el.scrollHeight - el.clientHeight - el.scrollTop <= threshold;
    const fire = { start: start && !this.near.start, end: end && !this.near.end };
    this.near = { start, end };
    if (fire.start || fire.end) {
      this.zone.run(() => {
        if (fire.start) {
          this.reachedStart.emit();
        }
        if (fire.end) {
          this.reachedEnd.emit();
        }
      });
    }
  }

  /** How many rows came in above the old first row. */
  private addedAbove(before: readonly T[], after: readonly T[]): number {
    return Math.max(
      0,
      after.findIndex((_, i) => this.same(before, 0, after, i)),
    );
  }

  /** Two rows are the same item: the same object, or the same key from a custom `trackBy`. */
  private same(a: readonly T[], i: number, b: readonly T[], j: number): boolean {
    if (i < 0 || j < 0 || i >= a.length || j >= b.length) {
      return false;
    }
    const [x, y] = [a[i], b[j]];
    const track = this.trackBy();
    return x === y || (track !== byIndex && track(i, x) === track(j, y));
  }
}

export const RubyVirtualListImports = [RubyVirtualList, RubyVirtualItem] as const;
