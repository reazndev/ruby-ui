import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  EnvironmentInjector,
  ViewEncapsulation,
  afterNextRender,
  createComponent,
  effect,
  inject,
  input,
} from '@angular/core';
import { RU_BOUNCE, RU_DURATION, RuMotion, RuSpring } from '../../foundations/motion/motion';
import { g2Rect } from './g2';

/**
 * - `ring`: a dot on the pointer and a ring that lags behind on a spring.
 * - `snap`: a soft highlight that wraps whatever control is under the pointer.
 * - `comet`: one ruby blob that stretches along its travel.
 */
export type RuCursorVariant = 'ring' | 'snap' | 'comet';

type CursorState = 'idle' | 'hover' | 'label' | 'caret';

interface Goal {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
}

const INTERACTIVE =
  'a[href], button, select, summary, label, [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="switch"], [role="checkbox"], [role="radio"], [role="option"], [data-cursor]';
const TEXT =
  'input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"], [type="submit"], [type="reset"], [type="color"], [type="file"]), textarea, [contenteditable=""], [contenteditable="true"]';

/** Rest size per variant: [idle diameter, hover diameter]. */
const SIZE: Record<RuCursorVariant, [number, number]> = { ring: [30, 54], snap: [10, 10], comet: [14, 46] };
/** Space around a control the snap highlight wraps. */
const SNAP_PAD = 6;
/** Share of the pointer's offset from the control's centre the snap highlight follows. */
const SNAP_PULL = 0.12;

/** The fixed layer the cursor draws in. Created once per `[ruCursor]` region, appended to <body>. */
@Component({
  selector: 'ru-cursor-layer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './cursor.scss',
  template: `<svg class="ru-cursor-svg"><path class="ru-cursor-shape" /></svg><span class="ru-cursor-label"></span><span class="ru-cursor-dot"></span>`,
  host: { class: 'ru-cursor-layer', 'aria-hidden': 'true' },
})
export class RuCursorLayer {}

/**
 * Replaces the pointer inside a region with a follower that reacts to what it is over: it grows on
 * controls, turns into a pill with the text of `data-cursor-label`, and becomes a caret over text
 * fields. Mouse and pen only; touch, devices without hover and Instant keep the native cursor.
 *
 *   <section ruCursor="ring">
 *     <a href="/work" data-cursor-label="Open">…</a>
 *   </section>
 */
@Directive({ selector: '[ruCursor]' })
export class RuCursor {
  readonly variant = input<RuCursorVariant, RuCursorVariant | ''>('ring', {
    alias: 'ruCursor',
    transform: (v) => v || 'ring',
  });

  private readonly region: HTMLElement = inject(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private readonly motion = inject(RuMotion);
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);

  private layer?: { host: HTMLElement; shape: SVGPathElement; label: HTMLElement; dot: HTMLElement; destroy: () => void };
  private readonly x = new RuSpring(0, RU_BOUNCE.calm);
  private readonly y = new RuSpring(0, RU_BOUNCE.calm);
  private readonly w = new RuSpring(0, RU_BOUNCE.bouncy);
  private readonly h = new RuSpring(0, RU_BOUNCE.bouncy);
  private readonly r = new RuSpring(0, RU_BOUNCE.calm);
  private readonly scale = new RuSpring(1, RU_BOUNCE.bouncy);

  private visible = false;
  private px = 0;
  private py = 0;
  private state: CursorState = 'idle';
  private target: Element | null = null;
  private labelWidth = 0;
  private last = { x: 0, y: 0, t: 0, angle: 0, stretch: 1 };
  private raf = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const on = <K extends keyof HTMLElementEventMap>(name: K, fn: (e: HTMLElementEventMap[K]) => void) =>
        this.region.addEventListener(name, fn as EventListener, { passive: true });
      on('pointerenter', (e) => this.enter(e));
      on('pointermove', (e) => this.move(e));
      on('pointerleave', () => this.hide());
      on('pointerdown', (e) => e.pointerType !== 'touch' && this.press(true));
      on('pointerup', () => this.press(false));
    });
    effect(() => {
      if (this.motion.instant()) this.hide();
    });
    effect(() => {
      const variant = this.variant();
      if (this.layer) this.layer.host.dataset['variant'] = variant;
    });
    destroyRef.onDestroy(() => {
      cancelAnimationFrame(this.raf);
      this.region.removeAttribute('data-ru-cursor');
      this.layer?.destroy();
    });
  }

  private allowed(e: PointerEvent): boolean {
    const view = this.doc.defaultView;
    return e.pointerType !== 'touch' && !this.motion.instant() && !!view?.matchMedia('(hover: hover)').matches;
  }

  private enter(e: PointerEvent): void {
    if (!this.allowed(e)) return;
    this.ensureLayer();
    const now = performance.now();
    this.px = e.clientX;
    this.py = e.clientY;
    this.inspect(e.target);
    const goal = this.goal();
    // Appear on the pointer, not flying in from the last place the cursor left.
    [this.x, this.y, this.w, this.h, this.r].forEach((s, i) => s.to([goal.x, goal.y, goal.w, goal.h, goal.r][i], 0, now));
    this.last = { x: goal.x, y: goal.y, t: now, angle: 0, stretch: 1 };
    this.visible = true;
    this.region.setAttribute('data-ru-cursor', '');
    this.layer!.host.toggleAttribute('data-visible', true);
    this.schedule();
  }

  private move(e: PointerEvent): void {
    if (!this.visible) return this.enter(e);
    this.px = e.clientX;
    this.py = e.clientY;
    this.inspect(e.target);
    this.retarget();
  }

  private hide(): void {
    if (!this.visible) return;
    this.visible = false;
    this.region.removeAttribute('data-ru-cursor');
    this.layer?.host.removeAttribute('data-visible');
  }

  private press(down: boolean): void {
    if (!this.visible) return;
    this.scale.to(down ? 0.86 : 1, this.motion.ms(down ? RU_DURATION.press * 2 : RU_DURATION.enter), performance.now());
    this.schedule();
  }

  /** Works out what the pointer is over. Reads layout only when the label text changes. */
  private inspect(node: EventTarget | null): void {
    const el = node instanceof Element ? node : null;
    const text = el?.closest(TEXT);
    const labelled = el?.closest<HTMLElement>('[data-cursor-label]');
    const control = el?.closest(INTERACTIVE);
    const inside = (n: Element | null | undefined) => (n && this.region.contains(n) ? n : null);
    let state: CursorState = 'idle';
    let target: Element | null = null;
    if ((target = inside(text))) state = 'caret';
    else if ((target = inside(labelled))) state = 'label';
    else if ((target = inside(control))) state = 'hover';
    if (state === this.state && target === this.target) return;
    this.state = state;
    this.target = target;
    const layer = this.layer!;
    layer.host.dataset['state'] = state;
    if (state === 'label') {
      layer.label.textContent = (target as HTMLElement).dataset['cursorLabel'] ?? '';
      this.labelWidth = layer.label.offsetWidth;
    }
  }

  /** Where the shape wants to be, in viewport px. */
  private goal(): Goal {
    const [idle, hover] = SIZE[this.variant()];
    const { px: x, py: y } = this;
    const round = (d: number): Goal => ({ x, y, w: d, h: d, r: d / 2 });
    switch (this.state) {
      case 'label':
        return { x, y, w: this.labelWidth, h: 32, r: 16 };
      case 'caret': {
        const box = this.target!.getBoundingClientRect();
        const style = getComputedStyle(this.target!);
        const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.3;
        // Single-line fields hold the caret on their text line; text areas let it follow.
        const single = this.target!.tagName === 'INPUT';
        return { x, y: single ? box.top + box.height / 2 : y, w: 2.5, h: line, r: 1.25 };
      }
      case 'hover': {
        if (this.variant() !== 'snap') return round(hover);
        const box = this.target!.getBoundingClientRect();
        const radius = parseFloat(getComputedStyle(this.target!).borderTopLeftRadius) || 0;
        const cx = box.left + box.width / 2;
        const cy = box.top + box.height / 2;
        const w = box.width + SNAP_PAD * 2;
        const h = box.height + SNAP_PAD * 2;
        return { x: cx + (x - cx) * SNAP_PULL, y: cy + (y - cy) * SNAP_PULL, w, h, r: Math.min(radius + SNAP_PAD, Math.min(w, h) / 2) };
      }
      default:
        return round(idle);
    }
  }

  private retarget(): void {
    const now = performance.now();
    const goal = this.goal();
    const lag = this.variant() === 'comet' ? RU_DURATION.hover * 1.4 : RU_DURATION.move;
    // Caret and snap hold still on their target: a short move. The ring lags behind the dot.
    const follow = this.motion.ms(this.state === 'caret' ? RU_DURATION.hover : lag);
    const grow = this.motion.ms(RU_DURATION.morph);
    const set = (s: RuSpring, v: number, d: number) => Math.abs(s.target - v) > 0.01 && s.to(v, d, now);
    set(this.x, goal.x, follow);
    set(this.y, goal.y, follow);
    set(this.w, goal.w, grow);
    set(this.h, goal.h, grow);
    set(this.r, goal.r, grow);
    this.schedule();
  }

  private schedule(): void {
    if (!this.raf) this.raf = requestAnimationFrame((t) => this.frame(t));
  }

  private frame(now: number): void {
    this.raf = 0;
    const layer = this.layer;
    if (!layer) return;
    // A snapped control can move under a still pointer (scroll, layout), so follow it every frame.
    if (this.visible && this.state === 'hover' && this.variant() === 'snap') this.retarget();
    const x = this.x.at(now);
    const y = this.y.at(now);
    const w = this.w.at(now);
    const h = this.h.at(now);
    const r = this.r.at(now);
    const scale = this.scale.at(now);
    const { angle, stretch } = this.stretch(x, y, now);
    layer.shape.setAttribute('d', g2Rect(w, h, r));
    layer.shape.setAttribute(
      'transform',
      `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(1)}) scale(${(scale * stretch).toFixed(3)} ${(scale / Math.sqrt(stretch)).toFixed(3)}) rotate(${(-angle).toFixed(1)})`,
    );
    layer.label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`;
    layer.dot.style.transform = `translate(${this.px}px, ${this.py}px) translate(-50%, -50%)`;
    const springs = [this.x, this.y, this.w, this.h, this.r, this.scale];
    if (this.visible || springs.some((s) => !s.settled(now))) this.schedule();
  }

  /** The comet stretches along its velocity and keeps its area, like a motion blur you can see. */
  private stretch(x: number, y: number, now: number): { angle: number; stretch: number } {
    if (this.variant() !== 'comet' || this.state === 'label' || this.state === 'caret') {
      this.last = { x, y, t: now, angle: 0, stretch: 1 };
      return { angle: 0, stretch: 1 };
    }
    const dt = Math.max(1, now - this.last.t);
    const vx = (x - this.last.x) / dt;
    const vy = (y - this.last.y) / dt;
    const speed = Math.hypot(vx, vy);
    const want = 1 + Math.min(1.1, speed * 0.55);
    // Ease the stretch so a single fast frame does not flicker.
    const stretch = this.last.stretch + (want - this.last.stretch) * 0.35;
    const angle = speed > 0.02 ? (Math.atan2(vy, vx) * 180) / Math.PI : this.last.angle;
    this.last = { x, y, t: now, angle, stretch };
    return { angle, stretch };
  }

  private ensureLayer(): void {
    if (this.layer) return;
    const ref = createComponent(RuCursorLayer, { environmentInjector: this.injector });
    this.appRef.attachView(ref.hostView);
    const host = ref.location.nativeElement as HTMLElement;
    host.dataset['variant'] = this.variant();
    host.dataset['state'] = 'idle';
    this.doc.body.append(host);
    this.layer = {
      host,
      shape: host.querySelector('.ru-cursor-shape')!,
      label: host.querySelector('.ru-cursor-label')!,
      dot: host.querySelector('.ru-cursor-dot')!,
      destroy: () => {
        this.appRef.detachView(ref.hostView);
        ref.destroy();
        host.remove();
      },
    };
  }
}
