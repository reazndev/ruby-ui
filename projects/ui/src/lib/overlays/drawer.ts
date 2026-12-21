import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  type ElementRef,
  inject,
  Injector,
  input,
  model,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { injectDialogRef, NgpDialog, NgpDialogOverlay } from 'ng-primitives/dialog';
import { NgpOverlayRegistry } from 'ng-primitives/portal';

import {
  RubyDialogActions,
  RubyDialogClose,
  RubyDialogDescription,
  RubyDialogs,
  RubyDialogTitle,
  RubyDialogTrigger,
} from './dialog';
import { isolateModalHotkeys, whenAllowed } from './modal-surface';
import { injectRubyDefaults } from '../foundations/config/defaults';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { dragVelocity, drawnTranslate, NO_DRAG } from '../foundations/motion/drag';
import { nonZeroOr } from '../foundations/numeric';
import { handleShape } from '../foundations/shape/joins';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import { RubyScrollFade } from '../layout/scroll-fade';

/** Where the drawer comes from. `bottom` is attached to the edge; `right` floats with a margin. */
export type RubyDrawerSide = 'bottom' | 'top' | 'right' | 'left' | 'start' | 'end';

/** Pointer travel before a press on the panel becomes a drag, so taps on buttons still work. */
const DRAG_SLOP = 6;
/** A flick faster than this (px/ms) moves one snap point in its direction. */
const FLICK = 0.45;
/** How stiff the panel is past fully open: it gives this much times the root of the pull. */
const STIFFNESS = 2.2;

/**
 * A sheet that follows the finger and snaps, reimplementing Vaul's drag on top of the ng-primitives
 * dialog (focus trap, Escape, focus return). Open it with `[rubyDialogTrigger]`.
 *
 *   <ng-template #sheet><ruby-drawer [snapPoints]="[0.5, 1]">…</ruby-drawer></ng-template>
 *
 * Snap points are visible fractions of the panel, smallest first; 1 is fully open. Dragging past
 * the lowest point (or flicking down from it) closes the drawer. The handle is a −1 pill with a
 * bump on the side it can go: down when fully open; a plain pill when it can go both ways.
 */
@Component({
  selector: 'ruby-drawer',
  imports: [NgpDialog, RubyShape, RubyLayer, RubyScrollFade],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpDialogOverlay],
  host: {
    class: 'ruby-drawer-backdrop',
    '[attr.data-side]': 'side()',
    '[attr.data-nonmodal]': 'modal ? null : ""',
    '[attr.data-dragging]': 'dragging() ? "" : null',
    '[style.--drawer-shown]': 'shown()',
  },
  template: `
    <div
      #panel
      class="ruby-drawer"
      ngpDialog
      rubyShape
      rubyLayer="1"
      [attr.aria-label]="label() ?? null"
      [style.--drawer-offset.px]="offset()"
      [attr.data-expanded]="offset() < 1 ? '' : null"
      (pointerdown)="press($event)"
    >
      @if (vertical) {
        <span
          #handle
          class="ruby-drawer-handle"
          [rubyShape]="handleKind"
          rubyLayer="-1"
          aria-hidden="true"
        ></span>
      }
      <div
        class="ruby-drawer-content"
        rubyScrollFade="y"
        ><ng-content
      /></div>
    </div>
  `,
  styleUrl: './drawer.scss',
})
export class RubyDrawer {
  readonly side = input<RubyDrawerSide>('bottom');
  readonly snapPoints = input<readonly number[], readonly number[]>([1], {
    transform: (values) => {
      const points = [
        ...new Set(
          values
            .filter((value) => Number.isFinite(value) && value > 0)
            .map((value) => Math.min(value, 1)),
        ),
      ];
      return points.length > 0 ? points.sort((a, b) => a - b) : [1];
    },
  });
  /** Zero-based index into the sorted snap points. */
  readonly snap = model(0);
  readonly dismissible = input(injectRubyDefaults('drawer').dismissible ?? true, {
    transform: booleanAttribute,
  });
  readonly handleOnly = input(injectRubyDefaults('drawer').handleOnly ?? false, {
    transform: booleanAttribute,
  });
  /** The dialog's name when the content has no `rubyDialogTitle`. One of the two is required. */
  readonly label = input<string>();

  /** How far the panel is pushed back from fully open, in px. */
  protected readonly offset = signal(0);
  protected readonly dragging = signal(false);
  /** The panel's size along the drag axis. */
  private readonly size = signal(0);
  /** The backdrop: full at the lowest snap point and above, fading out as the panel is dragged below it. */
  protected readonly shown = computed(() => {
    const lowest = this.restAt(0);
    const travel = this.size() - lowest;
    return travel > 0 ? Math.max(0, Math.min(1, (this.size() - this.offset()) / travel)) : 1;
  });

  protected readonly handleKind = handleShape;
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private readonly handle = viewChild('handle', { read: RubyShape });
  private readonly ref = injectDialogRef();
  private readonly dialogs = inject(RubyDialogs);
  private readonly injector = inject(Injector);
  /** A nonmodal drawer leaves the page usable: no backdrop, no scroll lock, page shortcuts stay on. */
  protected readonly modal = this.ref.config.modal !== false;
  private readonly snapIndex = computed(() =>
    Math.max(0, Math.min(this.snapPoints().length - 1, nonZeroOr(Math.trunc(this.snap()), 0))),
  );
  /** The one pointer that owns the press; a second finger is ignored until it lets go. */
  private pointer: number | null = null;
  /** Stops following the pointer of a press in progress. */
  private endPress?: () => void;
  /** At the top snap point the sheet only goes down. */
  private readonly atTop = computed(() => this.snapIndex() >= this.snapPoints().length - 1);

  constructor() {
    if (this.modal) {
      isolateModalHotkeys('ruby-drawer');
    }
    let panel: HTMLElement | undefined;
    const registry = inject(NgpOverlayRegistry);
    const outside = this.ref.closeOnOutsideClick;
    afterNextRender(() => {
      const entry = registry.getEntries().find((entry) => entry.overlay === this.ref);
      if (!entry) {
        return;
      }
      const escape = entry.dismissPolicy.escapeKey;
      entry.dismissPolicy.escapeKey = (event) =>
        this.dismissible() && (typeof escape === 'function' ? escape(event) : escape);
      this.ref.closeOnOutsideClick = (element) =>
        this.dismissible() &&
        (typeof outside === 'function' ? outside(element) : (outside ?? true));
    });
    effect(() => {
      if (!this.dragging()) {
        this.offset.set(this.restAt(this.snapIndex()));
      }
    });
    const resized: RubyMeasure = () => this.measure();
    afterNextRender(() => {
      rubySizes.observe((panel = this.panel().nativeElement), resized);
      this.measure();
    });
    inject(DestroyRef).onDestroy(() => {
      if (panel) {
        rubySizes.unobserve(panel, resized);
      }
      this.endPress?.();
    });
    // The bump appears as the drawer opens and springs when the snap point changes.
    let drawn = false;
    effect(() => {
      const handle = this.handle();
      const vars = { '--bump-down': this.atTop() ? 1 : 0 };
      if (!handle) {
        return;
      }
      if (drawn) {
        handle.animateTo(vars).catch((error: unknown) => reportError(error));
      } else {
        handle.setVars(vars);
      }
      drawn = true;
    });
  }

  protected get vertical(): boolean {
    return this.side() === 'bottom' || this.side() === 'top';
  }

  private measure(): void {
    const el = this.panel().nativeElement;
    this.size.set(this.vertical ? el.offsetHeight : el.offsetWidth);
    if (!this.dragging()) {
      this.offset.set(this.restAt(this.snapIndex()));
    }
  }

  /** Offset for a snap index. */
  private restAt(i: number): number {
    const points = this.snapPoints();
    return this.size() * (1 - (points[i] ?? 1));
  }

  protected press(e: PointerEvent): void {
    if (
      !primaryPress(e) ||
      this.pointer !== null ||
      requireElement(e.target, Element).closest(NO_DRAG)
    ) {
      return;
    }
    const panel = this.panel().nativeElement;
    if (this.handleOnly() && !requireElement(e.target, Element).closest('.ruby-drawer-handle')) {
      return;
    }
    const scroller = requireElement(e.target, Element).closest('.ruby-drawer-content');
    const side = this.side();
    if (scroller && canScroll(scroller, side === 'top')) {
      return;
    }
    const rtl = panel.matches(':dir(rtl)');
    const reverse = side === 'top' || side === 'left' || side === (rtl ? 'end' : 'start');
    const axis = (ev: PointerEvent) =>
      (reverse ? -1 : 1) * (this.vertical ? ev.clientY : ev.clientX);
    const start = axis(e);
    let from = 0;
    let samples: Array<readonly [number, number]> = [[e.timeStamp, start]];
    this.pointer = e.pointerId;

    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== this.pointer) {
        return;
      }
      const delta = axis(ev) - start;
      if (!this.dragging()) {
        if (Math.abs(delta) < DRAG_SLOP) {
          return;
        }
        // Grabbed while it still moves, the panel goes on from where it is drawn, not from its target.
        const { x, y } = drawnTranslate(panel);
        from = unstretch((reverse ? -1 : 1) * (this.vertical ? y : x));
        this.dragging.set(true);
        // Captured only once it drags: capturing on press would retarget a tap's click to the panel.
        if (panel.isConnected) {
          panel.setPointerCapture(ev.pointerId);
        }
      }
      this.offset.set(stretch(from + delta));
      samples = [...samples.filter(([t]) => ev.timeStamp - t < 90), [ev.timeStamp, axis(ev)]];
    };
    // The finger leaves the panel as soon as it drags, so follow it on the window.
    const win = panel.ownerDocument.defaultView ?? window;
    const end = () => {
      this.pointer = null;
      win.removeEventListener('pointermove', move);
      win.removeEventListener('pointerup', up);
      win.removeEventListener('pointercancel', up);
      this.endPress = undefined;
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== this.pointer) {
        return;
      }
      end();
      if (!this.dragging()) {
        return;
      }
      this.dragging.set(false);
      // The browser took the gesture over: nobody let go, so the panel returns to its snap point.
      if (ev.type === 'pointercancel') {
        return;
      }
      // A drag that ends off the panel would land as an outside click and close the drawer.
      const swallow = (ev: Event) => ev.stopPropagation();
      win.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => win.removeEventListener('click', swallow, { capture: true }));
      this.release(dragVelocity(samples, ev.timeStamp));
    };
    win.addEventListener('pointermove', move);
    win.addEventListener('pointerup', up);
    win.addEventListener('pointercancel', up);
    this.endPress = end;
  }

  /** Snaps to the nearest point, or one point along a flick; past the lowest point it closes. */
  private release(velocity: number): void {
    const offsets = this.snapPoints().map((_, i) => this.restAt(i));
    const closeAt = this.size();
    const now = this.offset();
    let target: number;
    if (Math.abs(velocity) > FLICK) {
      // Positive velocity pushes the panel back (down or right), towards smaller snap points.
      const ahead =
        velocity > 0 ? offsets.filter((o) => o > now + 1) : offsets.filter((o) => o < now - 1);
      if (velocity > 0) {
        target = ahead.length > 0 ? Math.min(...ahead) : closeAt;
      } else {
        target = ahead.length > 0 ? Math.max(...ahead) : offsets[offsets.length - 1];
      }
    } else {
      const lowest = offsets[0];
      target =
        now > lowest + (closeAt - lowest) / 2
          ? closeAt
          : offsets.reduce(
              (best, o) => (Math.abs(o - now) < Math.abs(best - now) ? o : best),
              offsets[offsets.length - 1],
            );
    }
    if (target >= closeAt) {
      const decision =
        this.dismissible() && this.dialogs.allowsClose(this.ref, { reason: 'swipe' });
      if (decision === true) {
        // Close once data-dragging is gone, so the exit transition runs from where the finger let go.
        afterNextRender(() => this.close(), { injector: this.injector });
        return;
      }
      // Refused, or the app is still deciding: settle back in place and close later if it agrees.
      target = offsets[0];
      if (decision !== false) {
        whenAllowed(decision, () => this.close());
      }
    }
    this.snap.set(offsets.indexOf(target));
    this.offset.set(target);
  }

  private close(): void {
    this.ref.close().catch((error: unknown) => reportError(error));
  }
}

export const RubyDrawerImports = [
  RubyDrawer,
  RubyDialogTrigger,
  RubyDialogTitle,
  RubyDialogDescription,
  RubyDialogActions,
  RubyDialogClose,
] as const;

/** Where a panel pulled to `raw` is drawn: past fully open it resists, like a rubber band. */
function stretch(raw: number): number {
  return raw < 0 ? -Math.sqrt(-raw) * STIFFNESS : raw;
}
/** The pull that draws a panel at `drawn`. */
function unstretch(drawn: number): number {
  return drawn < 0 ? -((drawn / STIFFNESS) ** 2) : drawn;
}
function canScroll(scroller: Element, top: boolean): boolean {
  if (top) {
    return scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 1;
  }
  return scroller.scrollTop > 0;
}
function primaryPress(event: PointerEvent): boolean {
  return event.isPrimary && event.button === 0;
}
