import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  CdkDrag,
  CdkDragDrop,
  CdkDragHandle,
  CdkDragPlaceholder,
  CdkDragPreview,
  CdkDragStart,
  CdkDropList,
  moveItemInArray,
} from '@angular/cdk/drag-drop';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  ViewEncapsulation,
  afterNextRender,
  contentChild,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import { motionBlur } from '../foundations/motion/effects';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuEmptyState } from '../feedback/empty-state';
import { RuIcon, ruGripVertical, ruInbox } from '../icons';

let uid = 0;

/**
 * - `cards`: each item is a raised (+1) card.
 * - `rows`: flat rows in a recessed (−1) tray.
 * Either way the dragged item lifts to +1 and springs into its slot.
 */
export type RuSortableLook = 'cards' | 'rows';

/** The content of each item; the item is the implicit context. */
@Directive({ selector: 'ng-template[ruSortableItem]' })
export class RuSortableItem<T = unknown> {
  readonly template = inject<TemplateRef<{ $implicit: T; index: number }>>(TemplateRef);
}

/**
 * Reorder items by dragging their grip, on the CDK drag-drop. Escape during a drag sends the item
 * back to its place. With the grip focused, ArrowUp and ArrowDown move the item one place, Home and
 * End move it to the top or bottom, and each move announces its new position. With no items it
 * shows an empty state; project your own `ru-empty-state` to change it.
 *
 *   <ru-sortable-list [(items)]="tasks" [label]="taskLabel">
 *     <ng-template ruSortableItem let-task>{{ task.title }}</ng-template>
 *   </ru-sortable-list>
 */
@Component({
  selector: 'ru-sortable-list',
  imports: [CdkDropList, CdkDrag, CdkDragHandle, CdkDragPreview, CdkDragPlaceholder, NgTemplateOutlet, RuShape, RuLayer, RuIcon, RuEmptyState],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-sortable', '[attr.data-look]': 'look()', '(document:keydown.escape)': 'cancelDrag()' },
  template: `
    @if (!items().length) {
      <ng-content select="ru-empty-state"><ru-empty-state [icon]="emptyIcon" text="Nothing to sort yet" /></ng-content>
    } @else {
      <div class="ru-sortable-list" cdkDropList cdkDropListLockAxis="y" (cdkDropListDropped)="drop($event)">
        @if (look() === 'rows') {
          <span class="ru-sortable-tray" ruShape ruLayer="-1" aria-hidden="true"></span>
        }
        @for (item of items(); track item; let i = $index) {
          <div
            class="ru-sortable-item"
            cdkDrag
            cdkDragLockAxis="y"
            cdkDragBoundary=".ru-sortable-list"
            cdkDragPreviewContainer="parent"
            (cdkDragStarted)="onDragStart($event)"
            (cdkDragEnded)="pickup = null"
          >
            @if (look() === 'cards') {
              <span class="ru-sortable-card" ruShape ruLayer="1" ruPaint="control" aria-hidden="true"></span>
            }
            <button
              type="button"
              class="ru-sortable-grip"
              cdkDragHandle
              [attr.aria-label]="'Move ' + label()(item)"
              [attr.aria-describedby]="hintId"
              (keydown)="onKey($event, i)"
            >
              <ru-icon [icon]="grip" />
            </button>
            <div class="ru-sortable-body">
              <ng-container *ngTemplateOutlet="content()?.template ?? null; context: { $implicit: item, index: i }" />
            </div>
            <div *cdkDragPlaceholder class="ru-sortable-slot" ruShape ruLayer="-1"></div>
            <ng-template cdkDragPreview [matchSize]="true">
              <div class="ru-sortable-preview">
                <div class="ru-sortable-item ru-sortable-lifted" ruShape ruLayer="1">
                  <span class="ru-sortable-grip"><ru-icon [icon]="grip" /></span>
                  <div class="ru-sortable-body">
                    <ng-container *ngTemplateOutlet="content()?.template ?? null; context: { $implicit: item, index: i }" />
                  </div>
                </div>
              </div>
            </ng-template>
          </div>
        }
      </div>
    }
    <span [id]="hintId" hidden>Drag, or press the arrow keys, Home or End to move.</span>
  `,
  styleUrl: './sortable-list.scss',
})
export class RuSortableList<T> {
  readonly items = model.required<T[]>();
  readonly look = input<RuSortableLook>('cards');
  /** The item's name, for the grip's label and the move announcement. */
  readonly label = input<(item: T) => string>((item) => String(item));

  protected readonly grip = ruGripVertical;
  protected readonly emptyIcon = ruInbox;
  protected readonly hintId = `ru-sortable-hint-${++uid}`;
  protected readonly content = contentChild(RuSortableItem);

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RuMotion);
  private readonly announcer = inject(LiveAnnouncer);
  private readonly injector = inject(Injector);
  /** Where the pointer picked the item up, while a mouse drag runs. */
  protected pickup: { clientX: number; clientY: number } | null = null;
  /** Set by a drop: the CDK has already moved the items on screen. */
  private dropped = false;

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

  protected onDragStart({ event }: CdkDragStart): void {
    this.pickup = event instanceof MouseEvent ? { clientX: event.clientX, clientY: event.clientY } : null;
  }

  /**
   * The CDK has no cancel, so the pointer is replayed back to the pickup point and released there:
   * the others slide back, the item settles into its own slot, and the drop changes nothing.
   */
  protected cancelDrag(): void {
    const at = this.pickup;
    if (!at) return;
    const doc = this.host.ownerDocument;
    doc.dispatchEvent(new MouseEvent('mousemove', { ...at, bubbles: true, cancelable: true }));
    doc.dispatchEvent(new MouseEvent('mouseup', { ...at, bubbles: true, cancelable: true }));
    this.announcer.announce('Move cancelled');
  }

  protected drop(event: CdkDragDrop<unknown>): void {
    if (event.previousIndex === event.currentIndex) return;
    this.dropped = true;
    this.move(event.previousIndex, event.currentIndex);
  }

  protected onKey(event: KeyboardEvent, index: number): void {
    const last = this.items().length - 1;
    const target: Record<string, number> = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: last };
    const to = target[event.key] ?? index;
    if (to === index || to < 0 || to > last) return;
    event.preventDefault();
    this.move(index, to);
    afterNextRender(() => this.elements()[to]?.querySelector<HTMLElement>('.ru-sortable-grip')?.focus(), { injector: this.injector });
    this.announcer.announce(`${this.label()(this.items()[to])}, position ${to + 1} of ${this.items().length}`);
  }

  private move(from: number, to: number): void {
    const next = [...this.items()];
    moveItemInArray(next, from, to);
    this.items.set(next);
  }

  private elements(): HTMLElement[] {
    return [...this.host.querySelectorAll<HTMLElement>('.ru-sortable-list > .ru-sortable-item')];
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
    elements.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    if (this.motion.instant()) return;
    elements.forEach((el) => {
      const dy = (before.get(el) ?? el.getBoundingClientRect().top) - el.getBoundingClientRect().top;
      if (Math.abs(dy) < 1) return;
      const duration = this.motion.ms(RU_DURATION.move);
      el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration, easing: RU_EASE.io });
      motionBlur(el, duration, 1.2, 'y');
    });
  }
}
