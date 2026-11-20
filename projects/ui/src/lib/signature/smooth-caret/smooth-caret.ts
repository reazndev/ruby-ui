import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  EnvironmentInjector,
  Injectable,
  ViewEncapsulation,
  afterNextRender,
  createComponent,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { RU_BOUNCE, RU_DURATION, RuMotion, RuSpring } from '../../foundations/motion/motion';
import { motionBlur } from '../../foundations/motion/effects';

/**
 * - `glide`: the caret springs to its new place and stretches a little while it travels.
 * - `smear`: the caret smears into a pill behind itself while it travels and snaps back to 2px.
 * - `select`: like glide, and a selection is the caret itself, widened to the selected text.
 */
export type RuSmoothCaretVariant = 'glide' | 'smear' | 'select';

/**
 * How far the caret stretches behind itself while it travels: `per` pixels for each pixel of
 * speed (speed measured per spring duration, so the stretch looks the same at every motion speed),
 * up to `max`.
 */
const STRETCH: Record<RuSmoothCaretVariant, { per: number; max: number }> = {
  glide: { per: 0.02, max: 5 },
  smear: { per: 0.12, max: 22 },
  select: { per: 0.02, max: 5 },
};
const CARET_W = 2;
const BLINK_AFTER = 500;
const PASSWORD_DOT = '•';

/** Global rules a directive cannot carry: the hidden native selection in the `select` variant. */
@Component({
  selector: 'ru-smooth-caret-styles',
  template: '',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    input[data-ru-caret] { caret-color: transparent; }
    input[data-ru-caret='select']::selection { background: transparent; }
    .ru-caret {
      position: absolute;
      left: 0;
      top: 0;
      z-index: 1;
      width: 2px;
      border-radius: 999px;
      background: var(--caret, var(--focus));
      pointer-events: none;
      opacity: 0;
      will-change: transform, width;
      transition: background-color var(--t-hover) var(--ease-out), opacity var(--t-hover) var(--ease-out);
    }
    .ru-caret[data-on] { opacity: 1; }
    .ru-caret[data-range] { background: var(--caret-range, color-mix(in srgb, var(--focus) 26%, transparent)); }
  `,
})
class RuSmoothCaretStyles {}

@Injectable({ providedIn: 'root' })
class RuSmoothCaretStyleLoader {
  private readonly injector = inject(EnvironmentInjector);
  private loaded = false;

  load(): void {
    if (this.loaded) return;
    this.loaded = true;
    createComponent(RuSmoothCaretStyles, { environmentInjector: this.injector });
  }
}

/**
 * A caret that glides to its new place instead of jumping. Works with typing, selection, arrow
 * keys, Home/End, mouse placement and IME composition. The native input stays the accessible
 * element; the drawn caret is `aria-hidden`. At Instant the native caret comes back.
 *
 *   <label class="field"><input ruSmoothCaret="smear" /></label>
 *
 * The caret is drawn in the input's parent, which becomes `position: relative` if it is static.
 * CSS: `--caret` (default `--focus`) and `--caret-range` (the selection tint in `select`).
 */
@Directive({
  selector: 'input[ruSmoothCaret]',
  host: { '[attr.data-ru-caret]': 'on() ? variant() : null' },
})
export class RuSmoothCaret {
  readonly variant = input<RuSmoothCaretVariant, RuSmoothCaretVariant | ''>('glide', {
    alias: 'ruSmoothCaret',
    transform: (v) => v || 'glide',
  });

  private readonly input: HTMLInputElement = inject(ElementRef<HTMLInputElement>).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private readonly motion = inject(RuMotion);
  protected readonly on = () => !this.motion.instant();

  private caret: HTMLElement | null = null;
  private mirror: HTMLElement | null = null;
  /** The caret's two edges, on the calm spring; they differ only for a selection. */
  private readonly left = new RuSpring(0, RU_BOUNCE.calm);
  private readonly right = new RuSpring(0, RU_BOUNCE.calm);
  /** The last painted edges, for the velocity that drives the stretch. */
  private drawn = { left: 0, right: 0, at: 0 };
  private target = { left: 0, right: 0, top: 0, height: 0 };
  private shown = false;
  private frame = 0;
  private queued = 0;
  private blink: Animation | null = null;
  private blinkTimer?: ReturnType<typeof setTimeout>;
  private resize: ResizeObserver | null = null;

  constructor() {
    inject(RuSmoothCaretStyleLoader).load();
    const win = this.doc.defaultView!;
    const schedule = () => {
      if (this.queued || !this.caret) return;
      this.queued = win.requestAnimationFrame(() => {
        this.queued = 0;
        this.update();
      });
    };
    const onSelection = () => this.doc.activeElement === this.input && schedule();
    let following = 0;
    const track = () => {
      schedule();
      following = win.requestAnimationFrame(track);
    };
    const follow = () => {
      if (!following) track();
    };
    const unfollow = () => {
      win.cancelAnimationFrame(following);
      following = 0;
      schedule();
    };
    const events = ['input', 'select', 'focus', 'blur', 'scroll', 'keydown', 'keyup', 'pointerdown', 'pointerup', 'compositionupdate', 'compositionend'];

    afterNextRender(() => {
      const parent = this.input.parentElement;
      if (!parent) return;
      if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
      this.caret = this.doc.createElement('span');
      this.caret.className = 'ru-caret';
      this.caret.setAttribute('aria-hidden', 'true');
      this.caret.setAttribute('data-transient', '');
      this.mirror = this.doc.createElement('span');
      this.mirror.setAttribute('aria-hidden', 'true');
      this.mirror.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:pre;pointer-events:none';
      this.input.after(this.caret, this.mirror);
      events.forEach((e) => this.input.addEventListener(e, schedule));
      this.input.addEventListener('pointermove', (e) => e.buttons && schedule());
      // A transitioning font (an auto-fitting amount) moves the text with no event: follow it.
      this.input.addEventListener('transitionrun', follow);
      this.input.addEventListener('transitionend', unfollow);
      this.input.addEventListener('transitioncancel', unfollow);
      this.doc.addEventListener('selectionchange', onSelection);
      this.resize = new ResizeObserver(schedule);
      this.resize.observe(this.input);
      schedule();
    });

    // Instant gives the native caret back; any other speed re-reads the spring on the next move.
    effect(() => {
      this.motion.speed();
      untracked(schedule);
    });

    inject(DestroyRef).onDestroy(() => {
      events.forEach((e) => this.input.removeEventListener(e, schedule));
      this.doc.removeEventListener('selectionchange', onSelection);
      this.resize?.disconnect();
      win.cancelAnimationFrame(this.frame);
      win.cancelAnimationFrame(this.queued);
      win.cancelAnimationFrame(following);
      clearTimeout(this.blinkTimer);
      this.caret?.remove();
      this.mirror?.remove();
    });
  }

  /** Reads the selection and moves the springs' targets there. */
  private update(): void {
    const caret = this.caret!;
    const focused = this.doc.activeElement === this.input && !this.input.readOnly && !this.input.disabled;
    if (!this.on() || !focused) {
      this.hide();
      return;
    }
    const metrics = this.measure();
    if (!metrics) {
      this.hide();
      return;
    }
    const range = metrics.left !== metrics.right;
    if (range && this.variant() !== 'select') {
      this.hide();
      return;
    }
    this.target = metrics;
    caret.toggleAttribute('data-range', range);
    this.stopBlink();

    const now = performance.now();
    if (!this.shown) {
      // The caret appears where the user acted, without travelling there.
      this.shown = true;
      this.left.to(metrics.left, 0, now);
      this.right.to(metrics.right, 0, now);
      this.drawn = { left: metrics.left, right: metrics.right, at: now };
      caret.setAttribute('data-on', '');
      this.paint(metrics.left, metrics.right, 0);
      this.settle();
      return;
    }
    if (metrics.left === this.left.target && metrics.right === this.right.target) {
      // Nothing moved sideways (a key without travel, a resize): redraw in place and rest again.
      if (!this.frame) {
        this.paint(this.drawn.left, this.drawn.right, 0);
        this.settle();
      }
      return;
    }
    const duration = this.motion.ms(RU_DURATION.move);
    this.left.to(metrics.left, duration, now);
    this.right.to(metrics.right, duration, now);
    const jump = Math.abs((metrics.left + metrics.right) / 2 - (this.drawn.left + this.drawn.right) / 2);
    // The smear is its own motion blur; the others get a light one on long jumps.
    if (jump > 40 && this.variant() !== 'smear') motionBlur(caret, this.motion.ms(RU_DURATION.move) * 0.7, Math.min(0.9, jump / 120));
    this.run();
  }

  private hide(): void {
    this.shown = false;
    this.stopBlink();
    this.doc.defaultView?.cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.caret?.removeAttribute('data-on');
  }

  /** Caret or selection edges in the parent's pixels, or null when there is no selection to show. */
  private measure(): { left: number; right: number; top: number; height: number } | null {
    const el = this.input;
    const { selectionStart: start, selectionEnd: end } = el;
    if (start === null || end === null) return null;
    const cs = getComputedStyle(el);
    const mirror = this.mirror!;
    // Longhands: the `font` shorthand serializes as '' when e.g. tabular figures are on.
    (['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontStretch', 'letterSpacing', 'wordSpacing', 'textTransform', 'fontFeatureSettings', 'fontVariantNumeric', 'fontKerning'] as const).forEach(
      (prop) => (mirror.style[prop] = cs[prop]),
    );
    const text = el.type === 'password' ? PASSWORD_DOT.repeat(el.value.length) : el.value;
    const width = (i: number) => {
      mirror.textContent = text.slice(0, i);
      return mirror.getBoundingClientRect().width / this.scale();
    };

    const parent = el.parentElement!.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const k = this.scale();
    const contentLeft = (box.left - parent.left) / k + el.clientLeft + parseFloat(cs.paddingLeft);
    const contentRight = (box.left - parent.left) / k + el.clientLeft + el.clientWidth - parseFloat(cs.paddingRight);
    const at = (i: number) => Math.min(contentRight, Math.max(contentLeft, contentLeft + width(i) - el.scrollLeft));

    const fontSize = parseFloat(cs.fontSize);
    const height = Math.round(fontSize * 1.25);
    const top = (box.top - parent.top) / k + el.offsetHeight / 2 - height / 2;
    const left = at(start);
    const right = start === end ? left : at(end);
    return { left, right, top, height };
  }

  /** The parent's on-screen scale, so a scaled field still lines the caret up. */
  private scale(): number {
    const parent = this.input.parentElement!;
    return parent.getBoundingClientRect().width / parent.offsetWidth || 1;
  }

  private run(): void {
    const win = this.doc.defaultView!;
    if (this.frame) return;
    const tick = (now: number) => {
      const left = this.left.at(now);
      const right = this.right.at(now);
      const dt = Math.max(1, now - this.drawn.at) / 1000;
      const velocity = (left + right - this.drawn.left - this.drawn.right) / 2 / dt;
      this.drawn = { left, right, at: now };
      this.paint(left, right, velocity);
      if (this.left.settled(now) && this.right.settled(now)) {
        this.frame = 0;
        this.settle();
        return;
      }
      this.frame = win.requestAnimationFrame(tick);
    };
    this.frame = win.requestAnimationFrame(tick);
  }

  /** Draws the caret between two edges; `velocity` (px/s) stretches it behind its travel. */
  private paint(edgeLeft: number, edgeRight: number, velocity: number): void {
    const caret = this.caret!;
    const { per, max } = STRETCH[this.variant()];
    const duration = Math.max(1, this.motion.ms(RU_DURATION.move)) / 1000;
    const stretch = Math.min(max, Math.abs(velocity) * duration * per);
    const left = Math.min(edgeLeft, edgeRight) - (velocity > 0 ? stretch : 0);
    const right = Math.max(edgeLeft, edgeRight) + (velocity < 0 ? stretch : 0);
    const range = this.target.left !== this.target.right;
    // A smear thins as it stretches, like a drop of ink being pulled.
    const squash = range ? 1 : 1 - 0.55 * Math.min(1, stretch / 16);
    const height = this.target.height * squash;
    caret.style.width = `${right - left + CARET_W}px`;
    caret.style.height = `${height}px`;
    caret.style.transform = `translate(${left - CARET_W / 2}px, ${this.target.top + (this.target.height - height) / 2}px)`;
  }

  /** Blink only after the caret has rested a moment, never while it moves. */
  private settle(): void {
    // A caret blink is a system cadence, not motion: fixed timing, and a steady caret at Instant.
    if (this.target.left !== this.target.right || this.motion.instant()) return;
    clearTimeout(this.blinkTimer);
    this.blinkTimer = setTimeout(() => {
      this.blink = this.caret!.animate([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.55 }, { opacity: 0 }], {
        duration: 1060,
        iterations: Infinity,
      });
    }, BLINK_AFTER);
  }

  private stopBlink(): void {
    clearTimeout(this.blinkTimer);
    this.blink?.cancel();
    this.blink = null;
  }
}
