import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  Injectable,
  Injector,
  TemplateRef,
  ViewContainerRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgpFocusTrap } from 'ng-primitives/focus-trap';
import { NgpPopover, NgpPopoverArrow } from 'ng-primitives/popover';
import { NgpOverlay, NgpPlacement, createOverlay, injectOverlay } from 'ng-primitives/portal';
import { RuButton, RuIconButton } from '../actions/button';
import { RuSlidingNumber } from '../effects/sliding-number';
import { motionBlur, originFrom } from '../foundations/motion/effects';
import { RU_BOUNCE, RU_DURATION, RU_EASE, RuMotion, RuSpring } from '../foundations/motion/motion';
import { RuLayer, RuShape, RuShapeAnimator, ShapeGeometry, shapePath } from '../foundations/shape';
import { ruArrowLeft, ruArrowRight, ruCheck, ruX } from '../icons/icons';
import { RuAnnouncer } from '../services/announcer';
import { arrowShape, redrawOnArrowMove } from './arrow';

/** One step in a `ru-tour`. */
export interface RuTourStep {
  /**
   * The anchor for this step: a `[ruTourTarget]` id, a CSS selector (e.g. `'#search'`),
   * an `HTMLElement`, or a function returning one.
   */
  readonly target: string | HTMLElement | (() => HTMLElement | null);
  readonly title: string;
  readonly description?: string;
  /** Preferred side for the popover (flips automatically when space is tight). */
  readonly placement?: NgpPlacement;
  /** Extra breathing room around the spotlight cutout in px (overrides the tour's `padding`). */
  readonly padding?: number;
}

/** Shared registry mapping `[ruTourTarget]` ids to their elements. */
@Injectable({ providedIn: 'root' })
export class RuTourRegistry {
  private readonly targets = new Map<string, HTMLElement>();

  register(id: string, el: HTMLElement): void {
    this.targets.set(id, el);
  }

  unregister(id: string, el: HTMLElement): void {
    if (this.targets.get(id) === el) this.targets.delete(id);
  }

  resolve(ref: RuTourStep['target'], doc: Document): HTMLElement | null {
    if (typeof ref === 'function') return ref();
    if (ref instanceof HTMLElement) return ref.isConnected ? ref : null;
    const named = this.targets.get(ref);
    if (named?.isConnected) return named;
    try {
      return doc.querySelector<HTMLElement>(ref);
    } catch {
      return null;
    }
  }
}

/**
 * Marks an element as a named target for `ru-tour`.
 *
 *   <button ruButton ruTourTarget="deploy">Deploy</button>
 */
@Directive({
  selector: '[ruTourTarget]',
  host: { '[attr.data-ru-tour-target]': 'id()' },
})
export class RuTourTarget {
  readonly id = input.required<string>({ alias: 'ruTourTarget' });

  constructor() {
    const el: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
    const registry = inject(RuTourRegistry);
    let current = '';
    effect(() => {
      const next = this.id();
      if (current) registry.unregister(current, el);
      current = next;
      if (next) registry.register(next, el);
    });
    inject(DestroyRef).onDestroy(() => {
      if (current) registry.unregister(current, el);
    });
  }
}

/**
 * Optional custom content template for a tour step body.
 *
 *   <ng-template ruTourStep let-step let-index="index" let-total="total">…</ng-template>
 */
@Directive({ selector: 'ng-template[ruTourStep]' })
export class RuTourStepTemplate {
  readonly template = inject<TemplateRef<{ $implicit: RuTourStep; index: number; total: number }>>(TemplateRef);
}

interface TourController {
  readonly steps: () => readonly RuTourStep[];
  readonly index: () => number;
  readonly current: () => RuTourStep | null;
  readonly direction: () => 1 | -1;
  readonly targetEl: () => HTMLElement | null;
  readonly customBody: () => RuTourStepTemplate | undefined;
  readonly showSkip: () => boolean;
  readonly nextLabel: () => string;
  readonly backLabel: () => string;
  readonly skipLabel: () => string;
  readonly finishLabel: () => string;
  next(): void;
  prev(): void;
  skip(): void;
  goTo(index: number): void;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const svgEl = <T extends SVGElement>(tag: string, attrs: Record<string, string> = {}): T => {
  const el = document.createElementNS(SVG_NS, tag) as T;
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
};

/**
 * Internal floating coachmark card, portaled by ng-primitives' floating-ui overlay.
 * Grows from the target on open, slides content in the direction of travel on step changes,
 * and traps keyboard focus.
 */
@Component({
  selector: 'ru-tour-card',
  imports: [NgTemplateOutlet, NgpPopoverArrow, NgpFocusTrap, RuShape, RuLayer, RuButton, RuIconButton, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpPopover],
  host: {
    class: 'ru-tour-popover ru-float ru-float-arrowed',
    role: 'dialog',
    'aria-modal': 'true',
    '[attr.aria-label]': 'ariaLabel()',
    '(keydown)': 'onKeyDown($event)',
  },
  template: `
    <div
      #surface
      class="ru-float-surface ru-tour-surface"
      [ruShape]="arrowShape"
      [ruShapeTarget]="arrowMarker()?.nativeElement"
      ruLayer="2"
      ngpFocusTrap
      tabindex="-1"
    >
      <span #arrowMarkerEl class="ru-float-arrow" ngpPopoverArrow></span>

      <header class="ru-tour-head">
        <span class="ru-tour-counter">
          <ru-sliding-number [value]="tour.index() + 1" [announce]="false" />
          <span class="ru-tour-sep">/</span>
          <span>{{ tour.steps().length }}</span>
        </span>
        <button
          ruIconButton
          size="sm"
          [icon]="closeIcon"
          aria-label="Close tour"
          (click)="tour.skip()"
        ></button>
      </header>

      @if (tour.current(); as s) {
        <div #body class="ru-tour-body">
          <h3 class="ru-tour-title">{{ s.title }}</h3>
          @if (tour.customBody(); as tpl) {
            <div class="ru-tour-desc">
              <ng-container
                *ngTemplateOutlet="tpl.template; context: { $implicit: s, index: tour.index(), total: tour.steps().length }"
              />
            </div>
          } @else if (s.description) {
            <p class="ru-tour-desc">{{ s.description }}</p>
          }
        </div>
      }

      <div class="ru-tour-dots" role="tablist" aria-label="Tour steps">
        @for (s of tour.steps(); track $index) {
          <button
            type="button"
            class="ru-tour-dot"
            role="tab"
            [attr.aria-selected]="$index === tour.index()"
            [attr.aria-label]="'Step ' + ($index + 1) + ': ' + s.title"
            [attr.data-state]="$index === tour.index() ? 'current' : $index < tour.index() ? 'done' : 'upcoming'"
            (click)="tour.goTo($index)"
          ></button>
        }
      </div>

      <footer class="ru-tour-foot">
        @if (tour.showSkip() && !isLast()) {
          <button ruButton variant="ghost" size="sm" (click)="tour.skip()">{{ tour.skipLabel() }}</button>
        } @else {
          <span></span>
        }
        <div class="ru-tour-actions">
          @if (!isFirst()) {
            <button ruButton variant="secondary" size="sm" [icon]="backIcon" (click)="tour.prev()">
              {{ tour.backLabel() }}
            </button>
          }
          <button
            ruButton
            variant="primary"
            size="sm"
            [iconEnd]="isLast() ? checkIcon : nextIcon"
            (click)="tour.next()"
          >
            {{ isLast() ? tour.finishLabel() : tour.nextLabel() }}
          </button>
        </div>
      </footer>
    </div>
  `,
  styleUrl: './tour.scss',
})
class RuTourCard {
  protected readonly tour = inject(RuTour) as unknown as TourController;
  protected readonly arrowShape = arrowShape;
  protected readonly closeIcon = ruX;
  protected readonly backIcon = ruArrowLeft;
  protected readonly nextIcon = ruArrowRight;
  protected readonly checkIcon = ruCheck;

  protected readonly arrowMarker = viewChild<ElementRef<HTMLElement>>('arrowMarkerEl');
  private readonly surface = viewChild.required('surface', { read: RuShape });
  private readonly surfaceEl = viewChild.required<ElementRef<HTMLElement>>('surface');
  private readonly bodyEl = viewChild<ElementRef<HTMLElement>>('body');
  private readonly host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly overlay = injectOverlay();
  private readonly motion = inject(RuMotion);

  protected readonly isFirst = computed(() => this.tour.index() <= 0);
  protected readonly isLast = computed(() => this.tour.index() >= this.tour.steps().length - 1);
  protected readonly ariaLabel = computed(() => {
    const s = this.tour.current();
    return s ? `Step ${this.tour.index() + 1} of ${this.tour.steps().length}: ${s.title}` : 'Tour';
  });

  private entered = false;
  private lastStep = -1;
  private lastPos: { x: number; y: number } | null = null;

  constructor() {
    redrawOnArrowMove(() => this.surface());

    // Enter from target on first placement; FLIP-glide on subsequent step moves.
    afterRenderEffect(() => {
      const positioned = this.overlay.isPositioned();
      const pos = this.overlay.position();
      if (!positioned) return;

      untracked(() => {
        if (!this.entered) {
          this.entered = true;
          this.lastStep = this.tour.index();
          const target = this.tour.targetEl();
          if (target) originFrom(target, this.host);
          this.host.setAttribute('data-ru-in', '');
          if (!this.motion.instant()) {
            this.host.animate([{ opacity: 0 }, { opacity: 1 }], {
              duration: this.motion.ms(RU_DURATION.hover),
              easing: RU_EASE.out,
            });
            this.host.animate([{ transform: 'scale(0.92)' }, { transform: 'none' }], {
              duration: this.motion.ms(RU_DURATION.enter),
              easing: this.motion.spring,
            });
          }
          // Move initial keyboard focus into the dialog surface.
          requestAnimationFrame(() => {
            if (!this.host.contains(document.activeElement)) {
              this.surfaceEl().nativeElement.focus({ preventScroll: true });
            }
          });
          if (pos.x !== undefined && pos.y !== undefined) this.lastPos = { x: pos.x, y: pos.y };
          return;
        }

        // Smooth glide when floating-ui moves the card to the next step's anchor.
        if (pos.x !== undefined && pos.y !== undefined) {
          const prev = this.lastPos;
          this.lastPos = { x: pos.x, y: pos.y };
          if (prev && !this.motion.instant()) {
            const dx = prev.x - pos.x;
            const dy = prev.y - pos.y;
            if (Math.hypot(dx, dy) > 2) {
              const dur = this.motion.ms(RU_DURATION.move);
              this.host.animate(
                [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
                { duration: dur, easing: RU_EASE.io },
              );
              const axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
              motionBlur(this.surfaceEl().nativeElement, dur, Math.min(1.6, Math.hypot(dx, dy) / 60), axis);
            }
          }
        }
      });
    });

    // Content slides in the direction of travel when moving between steps (motion rules 2 & 3).
    afterRenderEffect(() => {
      const idx = this.tour.index();
      const body = this.bodyEl()?.nativeElement;
      if (!this.entered || idx === this.lastStep) return;
      this.lastStep = idx;
      if (!body || this.motion.instant()) return;
      const dir = this.tour.direction();
      const dur = this.motion.ms(RU_DURATION.move);
      body.animate(
        [
          { opacity: 0, transform: `translateX(${dir * 16}px)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: dur, easing: RU_EASE.out },
      );
      motionBlur(body, dur, 1.2, 'x');
    });
  }

  protected onKeyDown(e: KeyboardEvent): void {
    if (e.key === 'ArrowRight' && !this.isLast()) {
      e.preventDefault();
      this.tour.next();
    } else if (e.key === 'ArrowLeft' && !this.isFirst()) {
      e.preventDefault();
      this.tour.prev();
    }
  }
}

/**
 * Step-by-step coachmarks anchored to page elements via ng-primitives' floating-ui, with a
 * G2-smoothed spotlight cut-out drawn by the shape engine (`shapePath`). Moving between steps
 * springs the spotlight to the new element and slides content in the direction of travel.
 *
 *   <ru-tour [(open)]="tourOpen" [(step)]="step" [steps]="steps" (finished)="done()" />
 */
@Component({
  selector: 'ru-tour',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: '',
})
export class RuTour {
  /** The ordered steps to walk through. */
  readonly steps = input.required<readonly RuTourStep[]>();
  /** Whether the tour is currently visible. */
  readonly open = model(false);
  /** Zero-based index of the active step. */
  readonly step = model(0);
  /** Default breathing room around the spotlighted element (px). */
  readonly padding = input(8, { transform: numberAttribute });
  /** Default placement for steps that don't specify one. */
  readonly placement = input<NgpPlacement>('bottom');
  /** Show the Skip button on steps before the last. */
  readonly showSkip = input(true, { transform: booleanAttribute });
  /** Whether clicking the dimmed backdrop outside the target dismisses the tour. */
  readonly dismissible = input(true, { transform: booleanAttribute });
  readonly nextLabel = input('Next');
  readonly backLabel = input('Back');
  readonly skipLabel = input('Skip');
  readonly finishLabel = input('Done');

  /** Emits when the user completes the final step. */
  readonly finished = output<void>();
  /** Emits when the user skips, presses Escape or clicks the close button. */
  readonly skipped = output<number>();

  readonly customBody = contentChild(RuTourStepTemplate);

  readonly index = computed(() => {
    const len = this.steps().length;
    if (!len) return 0;
    return Math.min(Math.max(0, this.step()), len - 1);
  });
  readonly current = computed(() => this.steps()[this.index()] ?? null);
  readonly direction = signal<1 | -1>(1);
  readonly targetEl = signal<HTMLElement | null>(null);

  private readonly host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly registry = inject(RuTourRegistry);
  private readonly injector = inject(Injector);
  private readonly vcr = inject(ViewContainerRef);
  private readonly motion = inject(RuMotion);
  private readonly animator = inject(RuShapeAnimator);
  private readonly announcer = inject(RuAnnouncer);
  private readonly destroyRef = inject(DestroyRef);

  private overlay: NgpOverlay<void> | null = null;
  private backdrop: HTMLElement | null = null;
  private scrimPath: SVGPathElement | null = null;
  private ringPath: SVGPathElement | null = null;
  private stopSpring: (() => void) | null = null;
  private springs: { x: RuSpring; y: RuSpring; w: RuSpring; h: RuSpring; r: RuSpring } | null = null;
  private targetRect: { x: number; y: number; w: number; h: number; r: number } | null = null;
  private focusBeforeOpen: HTMLElement | null = null;
  private activePlacement = computed<NgpPlacement>(() => this.current()?.placement ?? this.placement());

  constructor() {
    afterNextRender(() => {
      this.overlay = createOverlay<void>({
        content: signal(RuTourCard),
        triggerElement: this.host,
        anchorElement: this.targetEl,
        injector: this.injector,
        viewContainerRef: this.vcr,
        placement: this.activePlacement,
        offset: 12,
        flip: { padding: 12 },
        shift: { padding: 12 },
        strategy: 'fixed',
        scrollBehaviour: 'reposition',
        closeOnOutsideClick: false,
        closeOnEscape: true,
        restoreFocus: false,
        onClose: () => {
          if (this.open()) {
            this.open.set(false);
            this.skipped.emit(this.index());
            this.restoreFocus();
          }
        },
      });
    });

    // Open / close lifecycle and step tracking.
    effect((onCleanup) => {
      const isOpen = this.open();
      const s = this.current();
      const idx = this.index();

      if (!isOpen || !s) {
        untracked(() => this.teardown());
        return;
      }

      untracked(() => {
        const doc = this.host.ownerDocument;
        const el = this.registry.resolve(s.target, doc);
        if (!el) {
          this.open.set(false);
          return;
        }
        const firstOpen = !this.backdrop;
        if (firstOpen) {
          this.focusBeforeOpen = doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
          this.mountBackdrop(doc);
        }

        el.scrollIntoView({
          behavior: this.motion.instant() ? 'instant' : 'smooth',
          block: 'nearest',
          inline: 'nearest',
        });

        this.targetEl.set(el);
        this.updateCutout(el, s.padding ?? this.padding(), !firstOpen);

        if (firstOpen) {
          this.overlay?.show();
        } else {
          this.overlay?.updatePosition();
        }

        this.announcer.polite(`Step ${idx + 1} of ${this.steps().length}: ${s.title}`);
      });

      // Keep the spotlight cutout glued to the anchor on scroll and resize.
      const onMove = () => {
        const el = this.targetEl();
        const cur = this.current();
        if (el && cur) this.updateCutout(el, cur.padding ?? this.padding(), false);
      };
      const win = this.host.ownerDocument.defaultView;
      win?.addEventListener('scroll', onMove, { capture: true, passive: true });
      win?.addEventListener('resize', onMove, { passive: true });
      onCleanup(() => {
        win?.removeEventListener('scroll', onMove, { capture: true });
        win?.removeEventListener('resize', onMove);
      });
    });

    this.destroyRef.onDestroy(() => {
      this.teardown();
      this.overlay?.destroy();
    });
  }

  /** Advance to the next step, or complete the tour on the last step. */
  next(): void {
    if (this.index() >= this.steps().length - 1) {
      this.open.set(false);
      this.finished.emit();
      this.restoreFocus();
      return;
    }
    this.direction.set(1);
    this.step.set(this.index() + 1);
  }

  /** Return to the previous step. */
  prev(): void {
    if (this.index() <= 0) return;
    this.direction.set(-1);
    this.step.set(this.index() - 1);
  }

  /** Jump directly to a step by zero-based index. */
  goTo(nextIndex: number): void {
    const clamped = Math.min(Math.max(0, nextIndex), this.steps().length - 1);
    if (clamped === this.index()) return;
    this.direction.set(clamped > this.index() ? 1 : -1);
    this.step.set(clamped);
  }

  /** Dismiss the tour early and emit `skipped`. */
  skip(): void {
    if (!this.open()) return;
    const at = this.index();
    this.open.set(false);
    this.skipped.emit(at);
    this.restoreFocus();
  }

  private mountBackdrop(doc: Document): void {
    const wrap = doc.createElement('div');
    wrap.className = 'ru-tour-backdrop';
    wrap.setAttribute('aria-hidden', 'true');

    const svg = svgEl<SVGSVGElement>('svg', { class: 'ru-tour-scrim-svg' });
    const fill = svgEl<SVGPathElement>('path', { class: 'ru-tour-scrim-fill', 'fill-rule': 'evenodd' });
    const ring = svgEl<SVGPathElement>('path', { class: 'ru-tour-scrim-ring' });
    svg.append(fill, ring);
    wrap.append(svg);

    wrap.addEventListener('click', (e) => {
      if (!this.dismissible()) return;
      const box = this.targetRect;
      if (box && e.clientX >= box.x && e.clientX <= box.x + box.w && e.clientY >= box.y && e.clientY <= box.y + box.h) {
        return;
      }
      this.skip();
    });

    doc.body.append(wrap);
    this.backdrop = wrap;
    this.scrimPath = fill;
    this.ringPath = ring;
    requestAnimationFrame(() => wrap.setAttribute('data-on', ''));
  }

  private measureTarget(el: HTMLElement, pad: number): { x: number; y: number; w: number; h: number; r: number } {
    const rect = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const rawR = parseFloat(cs.borderTopLeftRadius) || 0;
    const clampedR = Math.min(rawR, Math.min(rect.width, rect.height) / 2);
    const w = rect.width + pad * 2;
    const h = rect.height + pad * 2;
    const r = Math.min(clampedR + pad * 0.75, Math.min(w, h) / 2);
    return { x: rect.left - pad, y: rect.top - pad, w, h, r };
  }

  private updateCutout(el: HTMLElement, pad: number, animate: boolean): void {
    const next = this.measureTarget(el, pad);
    this.targetRect = next;
    const dur = animate && !this.motion.instant() ? this.motion.ms(RU_DURATION.move) : 0;
    const now = performance.now();

    if (!this.springs || dur === 0) {
      this.stopSpring?.();
      this.stopSpring = null;
      this.springs = {
        x: new RuSpring(next.x, RU_BOUNCE.calm),
        y: new RuSpring(next.y, RU_BOUNCE.calm),
        w: new RuSpring(next.w, RU_BOUNCE.calm),
        h: new RuSpring(next.h, RU_BOUNCE.calm),
        r: new RuSpring(next.r, RU_BOUNCE.calm),
      };
      this.drawCutout(next.x, next.y, next.w, next.h, next.r);
      return;
    }

    this.springs.x.to(next.x, dur, now);
    this.springs.y.to(next.y, dur, now);
    this.springs.w.to(next.w, dur, now);
    this.springs.h.to(next.h, dur, now);
    this.springs.r.to(next.r, dur, now);

    this.stopSpring?.();
    const sp = this.springs;
    this.stopSpring = this.animator.drive(
      (t) => {
        this.drawCutout(sp.x.at(t), sp.y.at(t), sp.w.at(t), sp.h.at(t), sp.r.at(t));
        const running = !sp.x.settled(t) || !sp.y.settled(t) || !sp.w.settled(t) || !sp.h.settled(t) || !sp.r.settled(t);
        if (!running) this.stopSpring = null;
        return running;
      },
      () => [],
    );
  }

  /** Draws the full-viewport scrim with a G2-smoothed spotlight hole via the shape engine. */
  private drawCutout(x: number, y: number, w: number, h: number, r: number): void {
    if (!this.scrimPath || !this.ringPath || !this.backdrop) return;
    const win = this.host.ownerDocument.defaultView;
    const W = win?.innerWidth ?? 1280;
    const H = win?.innerHeight ?? 800;
    const smooth = parseFloat(getComputedStyle(this.host.ownerDocument.documentElement).getPropertyValue('--smooth')) || 0.6;
    const hole: ShapeGeometry = {
      points: [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ],
      radii: [r, r, r, r],
    };
    const inner = shapePath(hole, smooth);
    this.scrimPath.setAttribute('d', `M0 0H${W}V${H}H0Z${inner}`);
    this.ringPath.setAttribute('d', inner);
  }

  private teardown(): void {
    this.stopSpring?.();
    this.stopSpring = null;
    this.springs = null;
    this.targetRect = null;
    this.targetEl.set(null);
    if (this.overlay?.isOpen()) this.overlay.hide({ immediate: this.motion.instant() });
    const wrap = this.backdrop;
    if (!wrap) return;
    this.backdrop = null;
    this.scrimPath = null;
    this.ringPath = null;
    if (this.motion.instant()) {
      wrap.remove();
      return;
    }
    wrap.removeAttribute('data-on');
    const dur = this.motion.ms(RU_DURATION.hover);
    setTimeout(() => wrap.remove(), dur + 20);
  }

  private restoreFocus(): void {
    const el = this.focusBeforeOpen;
    this.focusBeforeOpen = null;
    if (el?.isConnected) {
      requestAnimationFrame(() => el.focus({ preventScroll: true }));
    }
  }
}

export const RU_TOUR = [RuTour, RuTourTarget, RuTourStepTemplate] as const;
