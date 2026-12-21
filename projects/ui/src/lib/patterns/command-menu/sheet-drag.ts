import { DestroyRef, Directive, ElementRef, inject, input, output } from '@angular/core';

import {
  dragVelocity,
  drawnTranslate,
  NO_DRAG,
  rubberBand,
  undoRubberBand,
} from '../../foundations/motion/drag';
import { RUBY_EASE } from '../../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { requireElement } from '../../foundations/targets';
import { whenAllowed } from '../../overlays/modal-surface';

/** Below this width the command menu is a full-height sheet that rises from the bottom. */
const SHEET = '(max-width: 640px)';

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
 * 30% of its height or on a fast flick down, and otherwise eases back. Only one pointer drags, and
 * never from the search field, so its text can still be selected.
 * Works only while the menu is a sheet (`SHEET`).
 */
@Directive({
  selector: '[rubySheetDrag]',
  host: { '(pointerdown)': 'press($event)' },
})
export class RubySheetDrag {
  readonly sheet = input.required<HTMLElement>({ alias: 'rubySheetDrag' });
  /**
   * Asked when a release would close the sheet. Refused, or still deciding, the sheet eases back;
   * a late yes slides it out from its resting place.
   */
  readonly allows = input<() => boolean | Promise<boolean>>(() => true, {
    alias: 'rubySheetDragAllows',
  });
  /** The sheet was dragged away; it is already on its way out. */
  readonly dismissed = output<void>();

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  /** The sheet easing back to its place. */
  private homing?: Animation;
  /** Stops following the pointer of a press in progress. */
  private endPress?: () => void;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.endPress?.();
      this.homing?.cancel();
    });
  }

  protected press(down: PointerEvent): void {
    const win = this.host.ownerDocument.defaultView;
    if (
      this.endPress ||
      !down.isPrimary ||
      down.button !== 0 ||
      win?.matchMedia(SHEET).matches !== true
    ) {
      return;
    }
    if (requireElement(down.target, Element).closest(NO_DRAG)) {
      return;
    }
    const { pointerId, clientX: x0, clientY: y0 } = down;
    let dragging = false;
    let from = 0;
    let offset = 0;
    let samples: Array<readonly [number, number]> = [[down.timeStamp, y0]];

    // Followed on the window: the finger leaves the head as soon as it drags, and a press that
    // slips off before it drags must still end.
    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) {
        return;
      }
      const dy = e.clientY - y0;
      if (!dragging) {
        if (Math.hypot(e.clientX - x0, dy) < DRAG_SLOP) {
          return;
        }
        // A mostly sideways drag is not a sheet drag.
        if (Math.abs(e.clientX - x0) > Math.abs(dy)) {
          end();
          return;
        }
        dragging = true;
        // Captured only once it drags: capturing on press would retarget a tap's click to the head.
        if (this.host.isConnected) {
          this.host.setPointerCapture(pointerId);
        }
        // Grabbed while it still moves, the sheet goes on from where it is drawn.
        const { y } = drawnTranslate(this.sheet());
        from = y < 0 ? undoRubberBand(y, STRETCH) : y;
        this.homing?.cancel();
        this.sheet().style.transition = 'none';
      }
      // Above its resting place the sheet resists, never past STRETCH.
      const pull = from + dy;
      offset = pull >= 0 ? pull : rubberBand(pull, STRETCH);
      samples = [
        ...samples.filter(([t]) => e.timeStamp - t < SAMPLE_WINDOW),
        [e.timeStamp, e.clientY],
      ];
      this.sheet().style.transform = `translateY(${offset}px)`;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) {
        return;
      }
      end();
      if (!dragging) {
        return;
      }
      if (
        e.type === 'pointerup' &&
        (offset > this.sheet().offsetHeight * CLOSE_AT ||
          dragVelocity(samples, e.timeStamp) > FLICK)
      ) {
        this.release();
      } else {
        this.settle();
      }
    };
    const end = () => {
      win.removeEventListener('pointermove', move);
      win.removeEventListener('pointerup', up);
      win.removeEventListener('pointercancel', up);
      this.endPress = undefined;
    };
    win.addEventListener('pointermove', move);
    win.addEventListener('pointerup', up);
    win.addEventListener('pointercancel', up);
    this.endPress = end;
  }

  private release(): void {
    const decision = this.allows()();
    if (decision === true) {
      this.dismiss();
      return;
    }
    this.settle();
    if (decision !== false) {
      // The panel may have closed some other way while the app decided.
      whenAllowed(decision, () => this.host.isConnected && this.dismiss());
    }
  }

  /** Eases the sheet home from where it was let go. */
  private settle(): void {
    const sheet = this.sheet();
    const { transform } = sheet.style;
    Object.assign(sheet.style, { transition: '', transform: '' });
    if (this.motion.instant()) {
      return;
    }
    // A sheet that grew from its trigger has no transition of its own to ease it.
    this.homing = sheet.animate([{ transform }, { transform: 'none' }], {
      duration: this.motion.ms(RUBY_DURATION.enter),
      easing: RUBY_EASE.out,
    });
  }

  /** Slides out from where it was let go. The dialog waits for this transition before it closes. */
  private dismiss(): void {
    const sheet = this.sheet();
    // It leaves the way it was dragged, not back into the trigger it grew from.
    sheet.removeAttribute('data-ruby-modal-grow');
    if (this.homing?.playState === 'running') {
      // A late yes catches the sheet on its way home: it turns around from where it is drawn.
      Object.assign(sheet.style, {
        transition: 'none',
        transform: `translateY(${drawnTranslate(sheet).y}px)`,
      });
      this.homing.cancel();
      void sheet.offsetHeight;
    }
    Object.assign(sheet.style, {
      transition: 'transform var(--t-move) var(--ease-out)',
      transform: 'translateY(100%)',
    });
    this.dismissed.emit();
  }
}
