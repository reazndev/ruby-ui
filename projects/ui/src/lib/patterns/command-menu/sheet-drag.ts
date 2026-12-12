import { Directive, ElementRef, inject, input, output } from '@angular/core';
import { dragVelocity, rubberBand } from '../../foundations/motion/drag';

/** Below this width the command menu is a full-height sheet that rises from the bottom. */
export const SHEET = '(max-width: 640px)';

/** Pointer travel before a press becomes a drag, so taps on the head's buttons still work. */
const DRAG_SLOP = 6;
/** A drag released past this share of the sheet's height closes it. */
const CLOSE_AT = 0.3;
/** A downward flick faster than this (px/ms) closes the sheet from anywhere. */
const FLICK = 0.5;
/** The most the sheet gives when pulled above its resting place, in px. */
const STRETCH = 24;
/** Moves older than this (ms) no longer count toward the release velocity. */
const SAMPLE_WINDOW = 90;

/**
 * Drags a bottom sheet down by its head: the sheet follows the finger, closes when released past
 * 30% of its height or on a fast flick down, and otherwise eases back. Only one pointer drags.
 * Works only while the menu is a sheet (`SHEET`).
 */
@Directive({
  selector: '[ruSheetDrag]',
  host: {
    '(pointerdown)': 'press($event)',
    '(pointermove)': 'move($event)',
    '(pointerup)': 'release($event)',
    '(pointercancel)': 'cancel($event)',
  },
})
export class RuSheetDrag {
  readonly sheet = input.required<HTMLElement>({ alias: 'ruSheetDrag' });
  /** The sheet was dragged away; it is already on its way out. */
  readonly dismissed = output<void>();

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private drag: { id: number; start: number; offset: number; dragging: boolean; samples: { t: number; y: number }[] } | null = null;

  protected press(e: PointerEvent): void {
    const win = this.host.ownerDocument.defaultView;
    if (this.drag || !e.isPrimary || e.button !== 0 || !win?.matchMedia(SHEET).matches) return;
    this.drag = { id: e.pointerId, start: e.clientY, offset: 0, dragging: false, samples: [{ t: e.timeStamp, y: e.clientY }] };
  }

  protected move(e: PointerEvent): void {
    const drag = this.drag;
    if (!drag || e.pointerId !== drag.id) return;
    const dy = e.clientY - drag.start;
    if (!drag.dragging) {
      if (Math.abs(dy) < DRAG_SLOP) return;
      drag.dragging = true;
      this.host.setPointerCapture(e.pointerId);
      this.sheet().style.transition = 'none';
    }
    // Above its resting place the sheet resists, never past STRETCH.
    drag.offset = dy >= 0 ? dy : rubberBand(dy, STRETCH);
    drag.samples = [...drag.samples.filter((s) => e.timeStamp - s.t < SAMPLE_WINDOW), { t: e.timeStamp, y: e.clientY }];
    this.sheet().style.transform = `translateY(${drag.offset}px)`;
  }

  protected release(e: PointerEvent): void {
    const drag = this.end(e);
    if (!drag) return;
    const velocity = dragVelocity(drag.samples.map((s) => [s.t, s.y] as const));
    if (drag.offset > this.sheet().offsetHeight * CLOSE_AT || velocity > FLICK) this.dismiss();
    else this.settle();
  }

  protected cancel(e: PointerEvent): void {
    if (this.end(e)) this.settle();
  }

  /** Ends the drag of this pointer; returns it if it had started moving the sheet. */
  private end(e: PointerEvent): RuSheetDrag['drag'] {
    const drag = this.drag;
    if (!drag || e.pointerId !== drag.id) return null;
    this.drag = null;
    return drag.dragging ? drag : null;
  }

  /** Back to the stylesheet, which eases the sheet home from where it was let go. */
  private settle(): void {
    Object.assign(this.sheet().style, { transition: '', transform: '' });
  }

  /** Slides out from where it was let go. The dialog waits for this transition before it closes. */
  private dismiss(): void {
    Object.assign(this.sheet().style, { transition: 'transform var(--t-move) var(--ease-out)', transform: 'translateY(100%)' });
    this.dismissed.emit();
  }
}
