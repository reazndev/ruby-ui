import {
  afterNextRender,
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  createComponent,
  DestroyRef,
  Directive,
  DOCUMENT,
  effect,
  ElementRef,
  EnvironmentInjector,
  inject,
  ViewEncapsulation,
} from '@angular/core';

import { cursorOutline } from './g2';
import { cancelFrame, listen } from '../../foundations/dom';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { RubySpring } from '../../foundations/motion/spring';
import { nonZeroOr } from '../../foundations/numeric';
import { requireElement } from '../../foundations/targets';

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

/** Diameter of the dot shown between controls. */
const IDLE = 10;
/** Space around a control the highlight wraps. */
const SNAP_PAD = 6;
/** Share of the pointer's offset from the control's centre the highlight follows. */
const SNAP_PULL = 0.12;
/** Scale of the cursor while the button is down. */
const PRESSED = 0.86;

/** The fixed layer the cursor draws in. Created once per `[rubyCursor]` region, appended to <body>. */
@Component({
  selector: 'ruby-cursor-layer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './cursor.scss',
  template: `<svg class="ruby-cursor-svg"><path class="ruby-cursor-shape" /></svg
    ><span class="ruby-cursor-label"></span>`,
  host: { class: 'ruby-cursor-layer', 'aria-hidden': 'true' },
})
export class RubyCursorLayer {}

/**
 * Replaces the pointer inside a region with a dot that snaps around whatever control is under it as
 * a soft highlight, turns into a pill with the text of `data-cursor-label`, and becomes a caret over
 * text fields. Mouse and pen only; touch, devices without hover and Instant keep the native cursor.
 *
 *   <section rubyCursor>
 *     <a href="/work" data-cursor-label="Open">…</a>
 *   </section>
 */
@Directive({ selector: '[rubyCursor]' })
export class RubyCursor {
  private readonly region: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private readonly motion = inject(RubyMotion);
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);

  private layer?: {
    host: HTMLElement;
    shape: SVGPathElement;
    outline: ReturnType<typeof cursorOutline>;
    label: HTMLElement;
    destroy: () => void;
  };
  private readonly x = new RubySpring(0);
  private readonly y = new RubySpring(0);
  private readonly w = new RubySpring(0);
  private readonly h = new RubySpring(0);
  private readonly r = new RubySpring(0);
  private readonly scale = new RubySpring(1);

  private visible = false;
  private px = 0;
  private py = 0;
  private state: CursorState = 'idle';
  private target: Element | null = null;
  private labelWidth = 0;
  private raf = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const on = <K extends keyof HTMLElementEventMap>(
        name: K,
        fn: (e: HTMLElementEventMap[K]) => void,
      ) => listen(this.region, name, fn, { passive: true, destroyRef });
      on('pointerenter', (e) => this.enter(e));
      on('pointermove', (e) => this.move(e));
      on('pointerleave', () => this.hide());
      on('pointerdown', (e) => e.pointerType !== 'touch' && this.press(true));
      on('pointerup', () => this.press(false));
    });
    effect(() => {
      if (this.motion.instant()) {
        this.hide();
      }
    });
    destroyRef.onDestroy(() => {
      cancelFrame(this.raf);
      this.region.removeAttribute('data-ruby-cursor');
      this.layer?.destroy();
    });
  }

  private allowed(e: PointerEvent): boolean {
    const view = this.doc.defaultView;
    return (
      e.pointerType !== 'touch' &&
      !this.motion.instant() &&
      view?.matchMedia('(hover: hover)').matches === true
    );
  }

  private enter(e: PointerEvent): void {
    if (!this.allowed(e)) {
      return;
    }
    this.ensureLayer();
    const now = performance.now();
    this.px = e.clientX;
    this.py = e.clientY;
    this.inspect(e.target);
    const goal = this.goal();
    // Appear on the pointer, not flying in from the last place the cursor left.
    [this.x, this.y, this.w, this.h, this.r].forEach((s, i) =>
      s.to([goal.x, goal.y, goal.w, goal.h, goal.r][i], 0, now),
    );
    // A press that ended outside the region sent no pointerup here.
    this.scale.to(e.buttons === 0 ? 1 : PRESSED, 0, now);
    this.visible = true;
    this.region.setAttribute('data-ruby-cursor', '');
    this.layer!.host.toggleAttribute('data-visible', true);
    this.schedule();
  }

  private move(e: PointerEvent): void {
    if (!this.visible) {
      this.enter(e);
      return;
    }
    this.px = e.clientX;
    this.py = e.clientY;
    this.inspect(e.target);
    this.retarget();
  }

  private hide(): void {
    if (!this.visible) {
      return;
    }
    this.visible = false;
    this.region.removeAttribute('data-ruby-cursor');
    this.layer?.host.removeAttribute('data-visible');
  }

  private press(down: boolean): void {
    if (!this.visible) {
      return;
    }
    this.scale.to(
      down ? PRESSED : 1,
      this.motion.ms(down ? RUBY_DURATION.press * 2 : RUBY_DURATION.enter),
      performance.now(),
    );
    this.schedule();
  }

  private pointerTarget(node: EventTarget | null) {
    const el = node instanceof Element ? node : null;
    const text = el?.closest(TEXT);
    const labelled = el?.closest<HTMLElement>('[data-cursor-label]');
    const control = el?.closest(INTERACTIVE);
    const inside = (n: Element | null | undefined) => (n && this.region.contains(n) ? n : null);
    let state: CursorState = 'idle';
    let target: Element | null;
    if ((target = inside(text))) {
      state = 'caret';
    } else if ((target = inside(labelled))) {
      state = 'label';
    } else if ((target = inside(control))) {
      state = 'hover';
    }
    return { target, state };
  }

  /** Works out what the pointer is over. Reads layout only when the label text changes. */
  private inspect(node: EventTarget | null): void {
    const { target, state } = this.pointerTarget(node);
    if (state === this.state && target === this.target) {
      return;
    }
    this.state = state;
    this.target = target;
    const layer = this.layer!;
    layer.host.dataset['state'] = state;
    if (state === 'label') {
      layer.label.textContent = target?.getAttribute('data-cursor-label') ?? '';
      this.labelWidth = layer.label.offsetWidth;
    }
  }

  /** Where the shape wants to be, in viewport px. */
  private goal(): Goal {
    const { px: x, py: y } = this;
    switch (this.state) {
      case 'label':
        return { x, y, w: this.labelWidth, h: 32, r: 16 };
      case 'caret': {
        const box = this.target!.getBoundingClientRect();
        const style = getComputedStyle(this.target!);
        const line = nonZeroOr(parseFloat(style.lineHeight), parseFloat(style.fontSize) * 1.3);
        // Single-line fields hold the caret on their text line; text areas let it follow.
        const single = this.target!.tagName === 'INPUT';
        return { x, y: single ? box.top + box.height / 2 : y, w: 2.5, h: line, r: 1.25 };
      }
      case 'hover': {
        const box = this.target!.getBoundingClientRect();
        const radius = nonZeroOr(parseFloat(getComputedStyle(this.target!).borderTopLeftRadius), 0);
        const cx = box.left + box.width / 2;
        const cy = box.top + box.height / 2;
        const w = box.width + SNAP_PAD * 2;
        const h = box.height + SNAP_PAD * 2;
        return {
          x: cx + (x - cx) * SNAP_PULL,
          y: cy + (y - cy) * SNAP_PULL,
          w,
          h,
          r: Math.min(radius + SNAP_PAD, Math.min(w, h) / 2),
        };
      }
      case 'idle':
        return { x, y, w: IDLE, h: IDLE, r: IDLE / 2 };
    }
  }

  private retarget(): void {
    const now = performance.now();
    const goal = this.goal();
    // The idle dot is the only pointer on screen, so any lag reads as input latency: it tracks 1:1.
    // The caret holds still on its field: a short move. Snapped states follow on the move tween.
    const follow =
      this.state === 'idle'
        ? 0
        : this.motion.ms(this.state === 'caret' ? RUBY_DURATION.hover : RUBY_DURATION.move);
    const grow = this.motion.ms(RUBY_DURATION.morph);
    const set = (s: RubySpring, v: number, d: number) =>
      Math.abs(s.target - v) > 0.01 && s.to(v, d, now);
    set(this.x, goal.x, follow);
    set(this.y, goal.y, follow);
    set(this.w, goal.w, grow);
    set(this.h, goal.h, grow);
    set(this.r, goal.r, grow);
    this.schedule();
  }

  private schedule(): void {
    if (this.raf === 0) {
      this.raf = requestAnimationFrame((t) => this.frame(t));
    }
  }

  private frame(now: number): void {
    this.raf = 0;
    const layer = this.layer;
    if (!layer) {
      return;
    }
    // A control that closed or left the page has no box to hold on to: look at what is there now.
    if (this.visible && this.target?.getClientRects().length === 0) {
      this.inspect(this.doc.elementFromPoint(this.px, this.py));
      this.retarget();
    }
    // A snapped control can move under a still pointer (scroll, layout), so follow it every frame.
    if (this.visible && this.state === 'hover') {
      this.retarget();
    }
    const x = this.x.at(now);
    const y = this.y.at(now);
    const scale = this.scale.at(now);
    layer.outline(this.w.at(now), this.h.at(now), this.r.at(now));
    layer.shape.setAttribute(
      'transform',
      `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(3)})`,
    );
    layer.label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`;
    const springs = [this.x, this.y, this.w, this.h, this.r, this.scale];
    if (this.visible || springs.some((s) => !s.settled(now))) {
      this.schedule();
    }
  }

  private ensureLayer(): void {
    if (this.layer) {
      return;
    }
    const ref = createComponent(RubyCursorLayer, { environmentInjector: this.injector });
    this.appRef.attachView(ref.hostView);
    const host = requireElement(ref.location.nativeElement, HTMLElement);
    host.dataset['state'] = 'idle';
    this.doc.body.append(host);
    const shape = host.querySelector<SVGPathElement>('.ruby-cursor-shape')!;
    this.layer = {
      host,
      shape,
      outline: cursorOutline(shape),
      label: host.querySelector('.ruby-cursor-label')!,
      destroy: () => {
        this.appRef.detachView(ref.hostView);
        ref.destroy();
        host.remove();
      },
    };
  }
}
