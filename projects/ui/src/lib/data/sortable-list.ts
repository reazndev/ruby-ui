import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  CDK_DROP_LIST_GROUP,
  CdkDrag,
  type CdkDragDrop,
  CdkDragHandle,
  CdkDragPlaceholder,
  CdkDragPreview,
  type CdkDragStart,
  CdkDropList,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  Directive,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  TemplateRef,
  untracked,
  ViewEncapsulation,
} from '@angular/core';

import { RubyEmptyState } from '../feedback/empty-state';
import { cancelAnimations } from '../foundations/dom';
import { RUBY_EASE } from '../foundations/motion/easing';
import { motionBlur } from '../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { rubyGripVertical, RubyIcon, rubyInbox } from '../icons';
import { injectRubyLabels } from '../services/labels';

let uid = 0;

/**
 * - `cards`: each item is a raised (+1) card.
 * - `rows`: flat rows in a recessed (−1) tray.
 * Either way the dragged item lifts to +1 and springs into its slot.
 */
export type RubySortableLook = 'cards' | 'rows';

/** The content of each item; the item is the implicit context. */
@Directive({ selector: 'ng-template[rubySortableItem]' })
export class RubySortableItem<T = unknown> {
  readonly template = inject<TemplateRef<{ $implicit: T; index: number }>>(TemplateRef);
}

/**
 * Reorder items by dragging their grip, on the CDK drag-drop. Escape during a drag sends the item
 * back to its place. With the grip focused, ArrowUp and ArrowDown move the item one place, Home and
 * End move it to the top or bottom, and each move announces its new position. With no items it
 * shows an empty state; project your own `ruby-empty-state` to change it.
 *
 *   <ruby-sortable-list [(items)]="tasks" [label]="taskLabel">
 *     <ng-template rubySortableItem let-task>{{ task.title }}</ng-template>
 *   </ruby-sortable-list>
 */
@Component({
  selector: 'ruby-sortable-list',
  imports: [
    CdkDropList,
    CdkDrag,
    CdkDragHandle,
    CdkDragPreview,
    CdkDragPlaceholder,
    NgTemplateOutlet,
    RubyShape,
    RubyLayer,
    RubyIcon,
    RubyEmptyState,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-sortable',
    '[attr.data-look]': 'look()',
    '(document:keydown.escape)': 'cancelDrag()',
  },
  template: `
    <div
      class="ruby-sortable-list"
      cdkDropList
      [cdkDropListData]="this"
      [cdkDropListLockAxis]="grouped ? null : 'y'"
      (cdkDropListDropped)="drop($event)"
    >
      @if (items().length && look() === 'rows') {
        <span
          class="ruby-sortable-tray"
          rubyShape
          rubyLayer="-1"
          aria-hidden="true"
        ></span>
      }
      @for (item of items(); track item; let i = $index) {
        <div
          class="ruby-sortable-item"
          cdkDrag
          [cdkDragLockAxis]="grouped ? null : 'y'"
          [cdkDragBoundary]="grouped ? '' : '.ruby-sortable-list'"
          [cdkDragPreviewContainer]="grouped ? 'global' : 'parent'"
          (cdkDragStarted)="onDragStart($event)"
          (cdkDragEnded)="pickup = null"
        >
          @if (look() === 'cards') {
            <span
              class="ruby-sortable-card"
              rubyShape
              rubyLayer="1"
              rubyPaint="control"
              aria-hidden="true"
            ></span>
          }
          <button
            type="button"
            class="ruby-sortable-grip"
            cdkDragHandle
            [attr.aria-label]="labels.sortMove(label()(item))"
            [attr.aria-describedby]="hintId"
            (keydown)="onKey($event, item)"
          >
            <ruby-icon [icon]="grip" />
          </button>
          <!-- Rows light up as a whole on hover, so with a mouse the whole row picks up. -->
          <div
            class="ruby-sortable-body"
            cdkDragHandle
            [cdkDragHandleDisabled]="look() !== 'rows' || !finePointer"
          >
            <ng-container
              *ngTemplateOutlet="content().template; context: { $implicit: item, index: i }"
            />
          </div>
          <div
            *cdkDragPlaceholder
            class="ruby-sortable-slot"
            rubyShape
            rubyLayer="-1"
          ></div>
          <ng-template
            cdkDragPreview
            [matchSize]="true"
          >
            <div class="ruby-sortable-preview">
              <div
                class="ruby-sortable-item ruby-sortable-lifted"
                rubyShape
                rubyLayer="1"
              >
                <span class="ruby-sortable-grip"><ruby-icon [icon]="grip" /></span>
                <div class="ruby-sortable-body">
                  <ng-container
                    *ngTemplateOutlet="content().template; context: { $implicit: item, index: i }"
                  />
                </div>
              </div>
            </div>
          </ng-template>
        </div>
      } @empty {
        <ng-content select="ruby-empty-state"
          ><ruby-empty-state
            [icon]="emptyIcon"
            [text]="labels.nothingToSort"
        /></ng-content>
      }
    </div>
    <span
      [id]="hintId"
      hidden
      >{{ labels.sortHint }}</span
    >
  `,
  styleUrl: './sortable-list.scss',
})
export class RubySortableList<T> {
  protected readonly labels = injectRubyLabels();
  readonly items = model.required<T[]>();
  protected readonly grouped = !!inject(CDK_DROP_LIST_GROUP, { optional: true });
  /** The receiving list emits after both item arrays change. */
  readonly transfer = output<{ item: T; from: number; to: number }>();
  readonly look = input<RubySortableLook>('cards');
  /** The item's name, for the grip's label and the move announcement. */
  readonly label = input<(item: T) => string>((item) => String(item));

  protected readonly grip = rubyGripVertical;
  protected readonly emptyIcon = rubyInbox;
  protected readonly hintId = `ruby-sortable-hint-${++uid}`;
  protected readonly content = contentChild.required(RubySortableItem);

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  /** Same query as the `interactions.hover` mixin: rows show hover only with a mouse. */
  protected readonly finePointer =
    this.browser()?.matchMedia?.('(hover: hover) and (pointer: fine)').matches === true;
  private readonly announcer = inject(LiveAnnouncer);
  private readonly injector = inject(Injector);
  /** Where the pointer picked the item up, while a mouse drag runs. */
  protected pickup: { clientX: number; clientY: number } | null = null;
  /** Set by a drop: the CDK has already moved the items on screen. */
  private dropped = false;

  private pendingFocus?: ReturnType<typeof afterNextRender>;

  constructor() {
    // A new order from a key or from outside: the items glide from where they stood. The effect
    // runs before the DOM updates, so the old places can still be read.
    effect(() => {
      this.items();
      untracked(() => {
        if (this.dropped) {
          this.dropped = false;
          return;
        }
        const before = this.rects();
        afterNextRender(() => this.glide(before), { injector: this.injector });
      });
    });
  }
  private browser(): Partial<Window> | null {
    return this.host.ownerDocument.defaultView;
  }

  protected onDragStart({ event }: CdkDragStart): void {
    this.pickup =
      event instanceof MouseEvent ? { clientX: event.clientX, clientY: event.clientY } : null;
  }

  /**
   * The CDK has no cancel, so the pointer is replayed back to the pickup point and released there:
   * the others slide back, the item settles into its own slot, and the drop changes nothing.
   */
  protected cancelDrag(): void {
    const at = this.pickup;
    if (!at) {
      return;
    }
    const doc = this.host.ownerDocument;
    doc.dispatchEvent(new MouseEvent('mousemove', { ...at, bubbles: true, cancelable: true }));
    doc.dispatchEvent(new MouseEvent('mouseup', { ...at, bubbles: true, cancelable: true }));
    this.announcer
      .announce(this.labels.sortCancelled)
      .catch((error: unknown) => reportError(error));
  }

  protected drop(event: CdkDragDrop<RubySortableList<T>>): void {
    if (event.previousContainer !== event.container) {
      const source = event.previousContainer.data;
      const from = [...source.items()];
      const to = [...this.items()];
      transferArrayItem(from, to, event.previousIndex, event.currentIndex);
      source.dropped = this.dropped = true;
      source.items.set(from);
      this.items.set(to);
      this.transfer.emit({
        item: to[event.currentIndex],
        from: event.previousIndex,
        to: event.currentIndex,
      });
      return;
    }
    if (event.previousIndex === event.currentIndex) {
      return;
    }
    this.dropped = true;
    this.move(event.previousIndex, event.currentIndex);
  }

  protected onKey(event: KeyboardEvent, item: T): void {
    const index = this.items().indexOf(item);
    if (index < 0) {
      return;
    }
    const last = this.items().length - 1;
    const target: Record<string, number> = {
      ArrowUp: index - 1,
      ArrowDown: index + 1,
      Home: 0,
      End: last,
    };
    const to = target[event.key] ?? index;
    if (to === index || to < 0 || to > last) {
      return;
    }
    event.preventDefault();
    this.move(index, to);
    this.pendingFocus?.destroy();
    this.pendingFocus = afterNextRender(
      () => this.elements()[to]?.querySelector<HTMLElement>('.ruby-sortable-grip')?.focus(),
      { injector: this.injector },
    );
    this.announcer
      .announce(
        this.labels.sortPosition(this.label()(this.items()[to]), to + 1, this.items().length),
      )
      .catch((error: unknown) => reportError(error));
  }

  private move(from: number, to: number): void {
    const next = [...this.items()];
    moveItemInArray(next, from, to);
    this.items.set(next);
  }

  private elements(): HTMLElement[] {
    return [
      ...this.host.querySelectorAll<HTMLElement>('.ruby-sortable-list > .ruby-sortable-item'),
    ];
  }

  private rects(): Map<HTMLElement, number> {
    return new Map(this.elements().map((el) => [el, el.getBoundingClientRect().top]));
  }

  /**
   * FLIP: every item that moved slides from where it was drawn (mid-glide included) to its new
   * place, blurred on the way. Running glides are cancelled first, so the new places are read at rest.
   */
  private glide(before: Map<HTMLElement, number>): void {
    const elements = this.elements();
    elements.forEach((el) => cancelAnimations(el));
    if (this.motion.instant()) {
      return;
    }
    elements.forEach((el) => {
      const dy =
        (before.get(el) ?? el.getBoundingClientRect().top) - el.getBoundingClientRect().top;
      if (Math.abs(dy) < 1) {
        return;
      }
      const duration = this.motion.ms(RUBY_DURATION.move);
      el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], {
        duration,
        easing: RUBY_EASE.io,
      });
      motionBlur(el, duration, 1.2, 'y');
    });
  }
}

export const RubySortableListImports = [RubySortableList, RubySortableItem] as const;
