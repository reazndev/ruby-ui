import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  ViewContainerRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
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
import { NgpOverlay, NgpPlacement, createOverlay, injectOverlay, ngpOverlayArrow } from 'ng-primitives/portal';
import { RuButton } from '../actions/button';
import { playSwap, snapshotSwap, SwapSnapshot } from '../effects/swap';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';
import { RuLayer, RuShape, shapePath } from '../foundations/shape';
import { arrowShape, redrawOnArrowMove } from './arrow';
import { floatMotion } from './float';

/** One stop of a tour. */
export interface RuTourStep {
  /** What the step points at: an element, an ElementRef or a CSS selector. None centres the card on the page. */
  readonly target?: HTMLElement | ElementRef<HTMLElement> | string | null;
  readonly title: string;
  readonly body?: string;
  /** Where the card sits next to the target (`bottom`). */
  readonly placement?: NgpPlacement;
  /** Room between the target and the spotlight's edge (8px). */
  readonly padding?: number;
  /** The spotlight's corner radius (14px; a pill target can pass 999). */
  readonly radius?: number;
}

/** The ease-in-out curve the spotlight travels on between targets (motion rule 4). */
function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
}

const SVG = 'http://www.w3.org/2000/svg';
let uid = 0;
/** Card hosts → their component, so the tour can reach the card it rendered in a portal. */
const cardOf = new WeakMap<Element, RuTourCard>();

/**
 * Marks the arrow element inside the tour card; floating-ui slides it along the edge that faces the
 * target and the card's shape grows its bump there.
 */
@Directive({ selector: '[ruTourArrow]' })
export class RuTourArrow {
  constructor() {
    ngpOverlayArrow({ padding: signal(18) });
  }
}

/** The floating card of a tour step. Rendered by `ru-tour`; not used on its own. */
@Component({
  selector: 'ru-tour-card',
  imports: [RuShape, RuLayer, RuTourArrow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-tour-card ru-float ru-float-arrowed',
    role: 'dialog',
    'aria-modal': 'false',
    '[attr.data-placement]': 'overlay.finalPlacement() ?? null',
    '[style.left.px]': 'overlay.position().x ?? null',
    '[style.top.px]': 'overlay.position().y ?? null',
  },
  template: `
    <div class="ru-float-surface ru-tour-surface" [ruShape]="arrow() ? arrowKind : ''" [ruShapeTarget]="marker()?.nativeElement" ruLayer="2">
      @if (arrow()) {
        <span #marker class="ru-float-arrow" ruTourArrow></span>
      }
      <ng-content />
    </div>
  `,
  styleUrl: './tour.scss',
})
export class RuTourCard {
  readonly arrow = input(true);

  protected readonly overlay = injectOverlay();
  protected readonly arrowKind = arrowShape;
  protected readonly marker = viewChild<ElementRef<HTMLElement>>('marker');
  private readonly surface = viewChild.required(RuShape);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RuMotion);
  /** The card's last placed position, to glide from when the next step moves it. */
  private placed: { x: number; y: number } | null = null;
  private gliding = false;

  constructor() {
    this.overlay.registerOutletElement(this.host);
    cardOf.set(this.host, this);
    floatMotion({ fromTrigger: false });
    redrawOnArrowMove(() => this.surface());
    // A new step re-anchors the card; it glides from where it was instead of jumping (motion rule 2).
    afterRenderEffect(() => {
      const { x, y } = this.overlay.position();
      if (x === undefined || y === undefined) return;
      const from = this.placed;
      this.placed = { x, y };
      if (!from || !this.gliding || this.motion.instant()) return;
      const dx = from.x - x;
      const dy = from.y - y;
      if (Math.hypot(dx, dy) < 1) return;
      const duration = this.motion.ms(RU_DURATION.morph);
      this.host.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], { duration, easing: RU_EASE.io, composite: 'add' });
      const axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      motionBlur(this.host, duration, Math.min(1.8, Math.hypot(dx, dy) / 60), axis);
    });
  }

  /** The next position change is a step change: glide to it. */
  glideNext(): void {
    this.gliding = true;
    setTimeout(() => (this.gliding = false), 400);
  }
}

/**
 * A guided tour: a spotlight cut out of a dimmed page around one element at a time, and a card
 * next to it with the step's title, text, a step count and Back / Next. The spotlight is a hole
 * in the scrim with G2 corners, drawn by the shape engine; between steps it travels to the next
 * target (ease in and out) while the card glides after it and its text slides in the direction of
 * travel. Positioning is ng-primitives' floating-ui, the same stack as every other float.
 *
 *   <ru-tour [steps]="steps" [(open)]="touring" (finished)="done()" />
 *
 *   steps: RuTourStep[] = [
 *     { title: 'Welcome', body: 'A quick look around.' },
 *     { target: '#search', title: 'Search', body: 'Find anything with ⌘K.', placement: 'bottom-start' },
 *   ];
 *
 * Keyboard: ← and → (or the buttons) move between steps, Escape ends the tour. Focus moves into
 * the card when it opens and returns where it was when it closes. The highlighted element stays
 * clickable unless `blockTarget` is set; the rest of the page is not.
 */
@Component({
  selector: 'ru-tour',
  imports: [RuTourCard, RuButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-tour' },
  template: `
    <ng-template #card>
      <ru-tour-card [arrow]="!!target()" (keydown)="key($event)">
        <div class="ru-tour-head">
          <span class="ru-tour-count">{{ step() + 1 }} / {{ steps().length }}</span>
          <span class="ru-tour-dots" aria-hidden="true">
            @for (s of steps(); track $index) {
              <span class="ru-tour-dot" [attr.data-on]="$index === step() ? '' : null" [attr.data-done]="$index < step() ? '' : null"></span>
            }
          </span>
        </div>
        <div #body class="ru-tour-body">
          <h2 class="ru-tour-title" [id]="titleId">{{ current()?.title }}</h2>
          @if (current()?.body) {
            <p class="ru-tour-text" [id]="textId">{{ current()?.body }}</p>
          }
        </div>
        <div class="ru-tour-actions">
          @if (!last()) {
            <button ruButton variant="ghost" size="sm" (click)="skip()">{{ skipLabel() }}</button>
          }
          <span class="ru-tour-gap"></span>
          @if (step() > 0) {
            <button ruButton size="sm" (click)="back()">{{ backLabel() }}</button>
          }
          <button ruButton variant="primary" size="sm" (click)="next()">{{ last() ? doneLabel() : nextLabel() }}</button>
        </div>
      </ru-tour-card>
    </ng-template>
  `,
  styleUrl: './tour.scss',
})
export class RuTour {
  readonly steps = input.required<readonly RuTourStep[]>();
  /** Whether the tour shows. */
  readonly open = model(false);
  /** The current step, from 0. */
  readonly step = model(0);
  /** Clicks on the highlighted element are blocked too (false: it stays usable). */
  readonly blockTarget = input(false, { transform: booleanAttribute });
  /** Pressing the dimmed page ends the tour (false). */
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly nextLabel = input('Next');
  readonly backLabel = input('Back');
  readonly doneLabel = input('Done');
  readonly skipLabel = input('Skip');
  /** Space between the card and the spotlight (14px). */
  readonly offset = input(14, { transform: numberAttribute });

  /** Done on the last step. */
  readonly finished = output<void>();
  /** Skip, Escape or a press outside before the last step. */
  readonly skipped = output<number>();

  protected readonly titleId = `ru-tour-title-${uid}`;
  protected readonly textId = `ru-tour-text-${uid++}`;
  protected readonly current = computed(() => this.steps()[this.step()] ?? null);
  protected readonly last = computed(() => this.step() >= this.steps().length - 1);
  protected readonly target = computed(() => resolve(this.current()?.target, this.doc));

  private readonly cardTpl = viewChild.required<TemplateRef<unknown>>('card');
  private readonly doc = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly vcr = inject(ViewContainerRef);
  private readonly motion = inject(RuMotion);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private overlay: NgpOverlay | null = null;
  private spot: Spotlight | null = null;
  /** A fixed point in the middle of the page, for steps without a target. */
  private centre: HTMLElement | null = null;
  private returnFocus: HTMLElement | null = null;
  private prevStep = 0;

  constructor() {
    const anchor = computed(() => this.target() ?? this.centre);
    const placement = computed<NgpPlacement>(() => (this.target() ? (this.current()?.placement ?? 'bottom') : 'top'));

    afterNextRender(() => {
      this.centre = this.doc.createElement('div');
      this.centre.className = 'ru-tour-centre';
      this.doc.body.append(this.centre);
      this.overlay = createOverlay({
        content: computed(() => this.cardTpl() as TemplateRef<never>),
        triggerElement: this.host,
        anchorElement: anchor,
        injector: this.injector,
        viewContainerRef: this.vcr,
        placement,
        offset: this.offset(),
        flip: true,
        shift: { padding: 12 },
        closeOnOutsideClick: () => this.dismissible(),
        closeOnEscape: true,
        restoreFocus: false,
        scrollBehaviour: 'reposition',
        overlayType: 'tour',
        onClose: () => {
          if (untracked(this.open)) this.end(false);
        },
      });
      if (untracked(this.open)) this.show();
    });

    effect(() => {
      const open = this.open();
      untracked(() => {
        if (!this.overlay) return;
        if (open && !this.overlay.isOpen()) this.show();
        else if (!open && this.overlay.isOpen()) this.hide();
      });
    });

    // A new step: the spotlight travels to its target, the card glides, its text slides.
    let snap: SwapSnapshot | null = null;
    effect(() => {
      const i = this.step();
      untracked(() => {
        if (!this.overlay?.isOpen() || i === this.prevStep) return;
        const dir = Math.sign(i - this.prevStep);
        this.prevStep = i;
        const target = this.target();
        target?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: this.motion.instant() ? 'instant' : 'smooth' });
        this.spot?.moveTo(target, this.current(), true);
        const body = this.cardBody();
        if (body && !this.motion.instant()) snap = snapshotSwap(body.parentElement!, body);
        this.cardComponent()?.glideNext();
        requestAnimationFrame(() => {
          const now = this.cardBody();
          if (snap && now) {
            playSwap(now.parentElement!, now, snap, { dir, axis: 'x', distance: '14px', duration: this.motion.ms(RU_DURATION.morph), easing: RU_EASE.io });
          }
          snap = null;
        });
      });
    });

    inject(DestroyRef).onDestroy(() => {
      this.spot?.destroy();
      this.overlay?.destroy();
      this.centre?.remove();
    });
  }

  next(): void {
    if (this.last()) return this.end(true);
    this.step.update((i) => Math.min(i + 1, this.steps().length - 1));
  }

  back(): void {
    this.step.update((i) => Math.max(0, i - 1));
  }

  skip(): void {
    this.end(false);
  }

  protected key(event: KeyboardEvent): void {
    if ((event.target as Element).closest('input, textarea, [contenteditable]')) return;
    const rtl = getComputedStyle(this.host).direction === 'rtl';
    if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
      event.preventDefault();
      this.next();
    } else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
      event.preventDefault();
      this.back();
    }
  }

  private show(): void {
    this.returnFocus = this.doc.activeElement instanceof HTMLElement ? this.doc.activeElement : null;
    this.prevStep = this.step();
    const target = this.target();
    target?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    this.spot ??= new Spotlight(this.doc, this.motion, () => this.blockTarget(), () => {
      if (this.dismissible()) this.end(false);
    });
    this.spot.show(target, this.current());
    this.overlay!.show();
    // Focus the main button once the card is in place, so Enter moves on.
    const focus = () => {
      const button = this.overlay?.getElements()[0]?.querySelector<HTMLElement>('.ru-tour-actions [variant="primary"], .ru-tour-actions button:last-child');
      if (button) button.focus({ preventScroll: true });
      else requestAnimationFrame(focus);
    };
    requestAnimationFrame(focus);
  }

  private hide(): void {
    this.spot?.hide();
    this.overlay?.hide();
    const back = this.returnFocus;
    this.returnFocus = null;
    if (back?.isConnected) back.focus({ preventScroll: true });
  }

  private end(done: boolean): void {
    if (!this.open()) return;
    const at = this.step();
    this.open.set(false);
    if (done) this.finished.emit();
    else this.skipped.emit(at);
  }

  private cardBody(): HTMLElement | null {
    return this.overlay?.getElements()[0]?.querySelector<HTMLElement>('.ru-tour-body') ?? null;
  }

  private cardComponent(): RuTourCard | null {
    const el = this.overlay?.getElements()[0];
    return (el && cardOf.get(el)) ?? null;
  }
}


function resolve(target: RuTourStep['target'], doc: Document): HTMLElement | null {
  if (!target) return null;
  if (typeof target === 'string') return doc.querySelector<HTMLElement>(target);
  return target instanceof ElementRef ? target.nativeElement : target;
}

/**
 * The dimmed page with a G2 hole around the target. One fixed SVG over the viewport; its path is
 * the viewport with the hole cut out (even-odd), so the hole lets clicks through to the target.
 */
class Spotlight {
  private readonly root: SVGSVGElement;
  private readonly scrim: SVGPathElement;
  private readonly ring: SVGPathElement;
  private readonly guard: HTMLElement;
  private target: HTMLElement | null = null;
  private step: RuTourStep | null = null;
  private from: { target: HTMLElement | null; box: Box | null } | null = null;
  private start = 0;
  private frame = 0;
  private readonly onMove = () => this.schedule();

  constructor(
    private readonly doc: Document,
    private readonly motion: RuMotion,
    private readonly blockTarget: () => boolean,
    private readonly pressedOutside: () => void,
  ) {
    const el = <T extends SVGElement>(tag: string, cls: string) => {
      const node = doc.createElementNS(SVG, tag) as T;
      node.setAttribute('class', cls);
      return node;
    };
    this.root = el<SVGSVGElement>('svg', 'ru-tour-spot');
    this.root.setAttribute('aria-hidden', 'true');
    this.scrim = el<SVGPathElement>('path', 'ru-tour-scrim');
    this.scrim.setAttribute('fill-rule', 'evenodd');
    this.ring = el<SVGPathElement>('path', 'ru-tour-ring');
    this.root.append(this.scrim, this.ring);
    this.scrim.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.pressedOutside();
    });
    // Covers the hole too when the target must not be pressed.
    this.guard = doc.createElement('div');
    this.guard.className = 'ru-tour-guard';
  }

  show(target: HTMLElement | null, step: RuTourStep | null): void {
    this.target = target;
    this.step = step;
    this.from = null;
    this.doc.body.append(this.root);
    if (this.blockTarget()) this.doc.body.append(this.guard);
    this.root.removeAttribute('data-exit');
    this.root.getAnimations().forEach((a) => a.cancel());
    if (!this.motion.instant()) {
      this.root.animate([{ opacity: 0 }, { opacity: 1 }], { duration: this.motion.ms(RU_DURATION.enter), easing: RU_EASE.out });
    }
    window.addEventListener('scroll', this.onMove, { capture: true, passive: true });
    window.addEventListener('resize', this.onMove, { passive: true });
    this.draw();
  }

  /** Travels from the current hole to the new target's. */
  moveTo(target: HTMLElement | null, step: RuTourStep | null, animate: boolean): void {
    this.from = animate && !this.motion.instant() ? { target: this.target, box: this.box(this.target, this.step) } : null;
    this.target = target;
    this.step = step;
    this.start = performance.now();
    this.schedule();
  }

  hide(): void {
    window.removeEventListener('scroll', this.onMove, { capture: true });
    window.removeEventListener('resize', this.onMove);
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.guard.remove();
    if (this.motion.instant()) return this.root.remove();
    const fade = this.root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: this.motion.ms(RU_DURATION.hover), easing: RU_EASE.out, fill: 'forwards' });
    fade.finished.then(() => this.root.remove(), () => {});
  }

  destroy(): void {
    this.hide();
    this.root.remove();
  }

  private schedule(): void {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.draw();
    });
  }

  private box(target: HTMLElement | null, step: RuTourStep | null): Box | null {
    if (!target?.isConnected) return null;
    const r = target.getBoundingClientRect();
    const pad = step?.padding ?? 8;
    const w = r.width + pad * 2;
    const h = r.height + pad * 2;
    return { x: r.left - pad, y: r.top - pad, w, h, r: Math.min(step?.radius ?? 14, w / 2, h / 2) };
  }

  private draw(): void {
    const vw = this.doc.documentElement.clientWidth;
    const vh = this.doc.documentElement.clientHeight;
    let box = this.box(this.target, this.step);
    let moving = false;
    if (this.from) {
      const duration = this.motion.ms(RU_DURATION.morph);
      const t = Math.min(1, (performance.now() - this.start) / (duration || 1));
      // Both ends are measured live, so a page that scrolls under the move keeps them on target.
      const a = this.from.target ? this.box(this.from.target, this.step) ?? this.from.box : this.from.box;
      const e = easeInOut(t);
      if (a && box) {
        box = { x: lerp(a.x, box.x, e), y: lerp(a.y, box.y, e), w: lerp(a.w, box.w, e), h: lerp(a.h, box.h, e), r: lerp(a.r, box.r, e) };
      } else if (a || box) {
        // To or from the middle of the page: the hole shrinks away or opens up from nothing.
        const b = (box ?? a)!;
        const k = box ? e : 1 - e;
        const cx = b.x + b.w / 2;
        const cy = b.y + b.h / 2;
        box = { x: cx - (b.w * k) / 2, y: cy - (b.h * k) / 2, w: b.w * k, h: b.h * k, r: b.r * k };
      }
      moving = t < 1;
      if (!moving) this.from = null;
    }
    const smooth = parseFloat(getComputedStyle(this.doc.documentElement).getPropertyValue('--smooth')) || 0.6;
    const hole = box && box.w > 0.5 && box.h > 0.5 ? shapePath({ points: [[box.x, box.y], [box.x + box.w, box.y], [box.x + box.w, box.y + box.h], [box.x, box.y + box.h]], radii: [box.r, box.r, box.r, box.r] }, smooth) : '';
    this.scrim.setAttribute('d', `M0 0H${vw}V${vh}H0Z${hole}`);
    this.ring.setAttribute('d', hole);
    if (box) Object.assign(this.guard.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` });
    if (moving) this.schedule();
  }
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
