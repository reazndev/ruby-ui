import {
  afterNextRender,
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
  Injectable,
  untracked,
  ViewEncapsulation,
} from '@angular/core';

import { listen } from '../dom';
import { RUBY_DURATION, RubyMotion } from './motion';
import { RubySpring } from './spring';
import { type RubyMeasure, rubySizes } from '../layout/sizes';
import { isNonZero, nonZeroOr } from '../numeric';
import { RubyPreferences } from '../theme/preferences';

/**
 * How far the caret smears behind itself while it travels: `per` pixels for each pixel of speed
 * (speed measured per spring duration, so the smear looks the same at every motion speed), up to
 * `max`.
 */
const STRETCH = { per: 0.12, max: 22 };
const CARET_W = 2;
const BLINK_AFTER = 500;
/** One frame at 60 Hz, in ms. */
const FRAME = 1000 / 60;
/**
 * Key moves take time by the characters they cross (one character is about `em` of the font
 * size): at least `min` ms, so a typed character lands within two frames at any size, growing to
 * the full move at `full` characters (a word jump, Home, End). Moves longer than `smear`
 * characters smear; shorter ones only glide.
 */
const KEY_MOVE = { em: 0.55, min: FRAME * 2, full: 12, smear: 3 };
const PASSWORD_DOT = '•';

/** Global rules a directive cannot carry: the hidden native caret and the drawn one. */
@Component({
  selector: 'ruby-smooth-caret-styles',
  template: '',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    input[data-ruby-caret] {
      caret-color: transparent;
    }
    .ruby-caret {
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
      transition:
        background-color var(--t-hover) var(--ease-out),
        opacity var(--t-hover) var(--ease-out);
    }
    .ruby-caret[data-on] {
      opacity: 1;
    }
  `,
})
class RubySmoothCaretStyles {}

@Injectable({ providedIn: 'root' })
class RubySmoothCaretStyleLoader {
  private readonly injector = inject(EnvironmentInjector);
  private loaded = false;

  load(): void {
    if (this.loaded) {
      return;
    }
    this.loaded = true;
    createComponent(RubySmoothCaretStyles, { environmentInjector: this.injector });
  }
}

/**
 * A caret that smears into a pill behind itself while it travels to its new place, then snaps
 * back to 2px. Works with typing, selection, arrow
 * keys, Home/End, mouse placement and IME composition. The native input stays the accessible
 * element; the drawn caret is `aria-hidden`. At Instant the native caret comes back.
 *
 *   <label class="field"><input rubySmoothCaret /></label>
 *
 * The caret is drawn in the input's parent, which becomes `position: relative` if it is static.
 * CSS: `--caret` (default `--focus`). A selection shows the native highlight and hides the caret.
 */
@Directive({
  selector: 'input[rubySmoothCaret]',
  host: { '[attr.data-ruby-caret]': 'on() ? "" : null' },
})
export class RubySmoothCaret {
  private readonly input: HTMLInputElement =
    inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private readonly motion = inject(RubyMotion);
  private readonly preferences = inject(RubyPreferences);

  private caret: HTMLElement | null = null;
  private mirror: HTMLElement | null = null;
  /** The caret's x, on the calm spring. */
  private readonly x = new RubySpring(0);
  /** The last painted x, for the velocity that drives the smear. */
  private drawn = { x: 0, at: 0 };
  private target = { x: 0, top: 0, height: 0, size: 0 };
  /** When the target last moved, to tell a burst of keys from a single move. */
  private movedAt = -Infinity;
  /** 1 while the caret smears behind its travel, 0 while it keeps pace with a burst of keys. */
  private smear = 1;
  /** The pointer placed the caret: always a full move, whatever came before. */
  private pointer = false;
  /** The next move lands at once: see `land()`. */
  private landing = false;
  private shown = false;
  private frame = 0;
  private queued = 0;
  private blink: Animation | null = null;
  private blinkTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(RubySmoothCaretStyleLoader).load();
    const win = this.doc.defaultView!;
    const schedule = () => this.schedule(win);
    const resized: RubyMeasure = () => schedule();
    const onSelection = () => this.doc.activeElement === this.input && schedule();
    const onPointer = () => (this.pointer = true);
    const onKey = () => (this.pointer = false);
    let following = 0;
    const track = () => {
      schedule();
      following = win.requestAnimationFrame(track);
    };
    const follow = () => {
      if (!isNonZero(following)) {
        track();
      }
    };
    const unfollow = () => {
      win.cancelAnimationFrame(following);
      following = 0;
      schedule();
    };
    const destroyRef = inject(DestroyRef);
    const on = <E extends Event>(
      type: string,
      handler: (event: E) => void,
      target: EventTarget = this.input,
    ) => listen(target, type, handler, { destroyRef });

    afterNextRender(() => {
      const parent = this.input.parentElement;
      if (!parent) {
        return;
      }
      if (getComputedStyle(parent).position === 'static') {
        parent.style.position = 'relative';
      }
      this.caret = this.doc.createElement('span');
      this.caret.className = 'ruby-caret';
      this.caret.setAttribute('aria-hidden', 'true');
      this.caret.setAttribute('data-transient', '');
      this.mirror = this.doc.createElement('span');
      this.mirror.setAttribute('aria-hidden', 'true');
      this.mirror.style.cssText =
        'position:absolute;left:0;top:0;visibility:hidden;white-space:pre;pointer-events:none';
      this.input.after(this.caret, this.mirror);
      CARET_EVENTS.forEach((e) => on(e, schedule));
      on('pointerdown', onPointer);
      on('keydown', onKey);
      on<PointerEvent>('pointermove', (e) => {
        if (e.buttons !== 0) {
          schedule();
        }
      });
      // A transitioning font (an auto-fitting amount) moves the text with no event: follow it.
      on('transitionrun', follow);
      on('transitionend', unfollow);
      on('transitioncancel', unfollow);
      on('selectionchange', onSelection, this.doc);
      if (typeof ResizeObserver !== 'undefined') {
        rubySizes.observe(this.input, resized);
      }
      schedule();
    });

    // Instant gives the native caret back; any other speed re-reads the spring on the next move.
    effect(() => {
      this.motion.speed();
      this.on();
      untracked(schedule);
    });

    destroyRef.onDestroy(() => {
      rubySizes.unobserve(this.input, resized);
      // Server-side teardown runs even when the host has no animation frame API.
      cancelCaretFrames(this.doc.defaultView, this.frame, this.queued, following);
      clearTimeout(this.blinkTimer);
      this.caret?.remove();
      this.mirror?.remove();
    });
  }
  protected readonly on = (): boolean =>
    this.preferences.smoothCaret() &&
    !this.preferences.forcedColors() &&
    !this.motion.instant() &&
    this.input.selectionStart != null;

  /**
   * The next move lands at once. For text the field itself takes away while it moves on, such as a
   * typed tag that turns into a chip: there is no journey to show.
   */
  land(): void {
    this.landing = true;
  }

  private schedule(win: Window): void {
    if (Boolean(this.queued) || !this.caret) {
      return;
    }
    this.queued = win.requestAnimationFrame(() => {
      this.queued = 0;
      this.update();
    });
  }

  /** Reads the caret position and moves the spring's target there. */
  private update(): void {
    const caret = this.caret!;
    const focused =
      this.doc.activeElement === this.input && !this.input.readOnly && !this.input.disabled;
    const metrics = this.on() && focused ? this.measure() : null;
    if (!metrics) {
      this.hide();
      return;
    }
    const previous = this.target;
    this.target = metrics;
    this.stopBlink();

    const now = performance.now();
    if (!this.shown) {
      // The caret appears where the user acted, without travelling there.
      this.shown = true;
      this.x.to(metrics.x, 0, now);
      this.drawn = { x: metrics.x, at: now };
      this.movedAt = now;
      caret.setAttribute('data-on', '');
      this.paint(metrics.x, 0);
      this.settle();
      return;
    }
    if (metrics.x === this.x.target) {
      // Nothing moved sideways (a key without travel, a resize): redraw in place and rest again.
      if (!isNonZero(this.frame)) {
        this.paint(this.drawn.x, 0);
        this.settle();
      }
      return;
    }
    this.x.to(
      metrics.x,
      this.travel(now, Math.abs(metrics.x - previous.x) / (metrics.size * KEY_MOVE.em)),
      now,
    );
    this.movedAt = now;
    // In a burst the first frame already shows the move: the new text paints in this frame too.
    this.run(isNonZero(this.smear) ? now : now + FRAME);
  }

  /**
   * How long the caret takes to cross `chars` characters. A click always gets the full move and
   * the smear. A key move takes time by its length (`KEY_MOVE`), so a typed character keeps up
   * with the text while Home, End and word jumps still glide and smear. A change that lands while
   * the last one is still travelling is part of a burst (fast typing, key repeat, a font that is
   * still resizing): the caret retargets from where it is and arrives within half the gap between
   * changes, so it is home before the next key; under a frame and a half it jumps.
   */
  private travel(now: number, chars: number): number {
    const full = this.motion.ms(RUBY_DURATION.move);
    if (this.landing) {
      this.landing = false;
      this.smear = 0;
      return 0;
    }
    if (this.pointer) {
      this.smear = 1;
      return full;
    }
    const keyed = Math.max(KEY_MOVE.min, full * Math.min(1, chars / KEY_MOVE.full));
    const burst = now - this.movedAt < full && chars <= 1.5;
    this.smear = !burst && chars > KEY_MOVE.smear ? 1 : 0;
    if (!burst) {
      return keyed;
    }
    const travel = Math.min(keyed, (now - this.movedAt) / 2);
    return travel < FRAME * 1.5 ? 0 : travel;
  }

  private hide(): void {
    this.shown = false;
    this.landing = false;
    this.stopBlink();
    this.doc.defaultView?.cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.caret?.removeAttribute('data-on');
  }

  /** The caret's x and its line box in the parent's pixels, or null for a selection or none. */
  private measure(): { x: number; top: number; height: number; size: number } | null {
    const el = this.input;
    const { selectionStart: start, selectionEnd: end } = el;
    if (start === null || start !== end) {
      return null;
    }
    const cs = getComputedStyle(el);
    const mirror = this.mirror!;
    // Longhands: the `font` shorthand serializes as '' when e.g. tabular figures are on.
    (
      [
        'fontFamily',
        'fontSize',
        'fontWeight',
        'fontStyle',
        'fontStretch',
        'letterSpacing',
        'wordSpacing',
        'textTransform',
        'fontFeatureSettings',
        'fontVariantNumeric',
        'fontKerning',
        'direction',
      ] as const
    ).forEach((prop) => (mirror.style[prop] = cs[prop]));
    const text = el.type === 'password' ? PASSWORD_DOT.repeat(el.value.length) : el.value;
    mirror.textContent = text;
    const k = this.scale();
    const rtl = cs.direction === 'rtl';
    const width = mirror.getBoundingClientRect().width / k;
    const offset = caretOffset(mirror, start, rtl) / k;
    mirror.textContent = '';

    const parent = el.parentElement!.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    // Counted from the edge the text starts at, which stays put when the parent changes width.
    this.caret!.style.left = rtl ? '100%' : '0';
    const origin = rtl ? parent.right : parent.left;
    const contentLeft = (box.left - origin) / k + el.clientLeft + parseFloat(cs.paddingLeft);
    // From the border box, not clientWidth: Firefox leaves an input's padding out of clientWidth.
    const contentRight =
      (box.right - origin) / k - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingRight);
    const room = contentRight - contentLeft - width;
    // Text that overflows starts at the edge its direction reads from, whatever its alignment.
    const textLeft = contentLeft + room * (room > 0 ? alignment(cs.textAlign, rtl) : Number(rtl));
    const x = Math.min(contentRight, Math.max(contentLeft, textLeft + offset - el.scrollLeft));

    const size = parseFloat(cs.fontSize);
    const height = Math.round(size * 1.25);
    // The browser centres the text between the paddings, which differ under a floating label.
    const contentTop = (box.top - parent.top) / k + el.clientTop + parseFloat(cs.paddingTop);
    const contentBottom =
      (box.bottom - parent.top) / k -
      parseFloat(cs.borderBottomWidth) -
      parseFloat(cs.paddingBottom);
    const top = (contentTop + contentBottom - height) / 2;
    return { x, top, height, size };
  }

  /** The parent's on-screen scale, so a scaled field still lines the caret up. */
  private scale(): number {
    const parent = this.input.parentElement!;
    return nonZeroOr(parent.getBoundingClientRect().width / parent.offsetWidth, 1);
  }

  /** Paints this frame at once (a jump lands with the text it follows), then every frame until rest. */
  private run(now: number): void {
    const win = this.doc.defaultView!;
    win.cancelAnimationFrame(this.frame);
    const tick = (frame: number) => {
      // The first paint may run a frame ahead; a frame stamped earlier must not step back from it.
      const now = Math.max(frame, this.drawn.at);
      const x = this.x.at(now);
      const dt = Math.max(1, now - this.drawn.at) / 1000;
      const velocity = (x - this.drawn.x) / dt;
      this.drawn = { x, at: now };
      this.paint(x, velocity);
      if (this.x.settled(now)) {
        this.frame = 0;
        this.settle();
        return;
      }
      this.frame = win.requestAnimationFrame(tick);
    };
    tick(now);
  }

  /** Draws the caret at `x`; `velocity` (px/s) smears it behind its travel. */
  private paint(x: number, velocity: number): void {
    const caret = this.caret!;
    const { per, max } = STRETCH;
    const duration = Math.max(1, this.motion.ms(RUBY_DURATION.move)) / 1000;
    const stretch = this.smear * Math.min(max, Math.abs(velocity) * duration * per);
    const left = x - (velocity > 0 ? stretch : 0);
    const right = x + (velocity < 0 ? stretch : 0);
    // A smear thins as it stretches, like a drop of ink being pulled.
    const height = this.target.height * (1 - 0.55 * Math.min(1, stretch / 16));
    caret.style.width = `${right - left + CARET_W}px`;
    caret.style.height = `${height}px`;
    caret.style.transform = `translate(${left - CARET_W / 2}px, ${this.target.top + (this.target.height - height) / 2}px)`;
  }

  /** Blink only after the caret has rested a moment, never while it moves. */
  private settle(): void {
    // A caret blink is a system cadence, not motion: fixed timing, and a steady caret at Instant.
    if (this.motion.instant()) {
      return;
    }
    clearTimeout(this.blinkTimer);
    this.blinkTimer = setTimeout(() => {
      this.blink = this.caret!.animate(
        [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.55 }, { opacity: 0 }],
        {
          duration: 1060,
          iterations: Infinity,
        },
      );
    }, BLINK_AFTER);
  }

  private stopBlink(): void {
    clearTimeout(this.blinkTimer);
    this.blink?.cancel();
    this.blink = null;
  }
}

const CARET_EVENTS = [
  'input',
  'select',
  'focus',
  'blur',
  'scroll',
  'keydown',
  'keyup',
  'pointerdown',
  'pointerup',
  'compositionupdate',
  'compositionend',
];

/** The share of the free space that sits to the left of the text. */
function alignment(textAlign: string, rtl: boolean): number {
  switch (textAlign) {
    case 'center':
      return 0.5;
    case 'left':
      return 0;
    case 'right':
      return 1;
    case 'end':
      return rtl ? 0 : 1;
    default:
      return rtl ? 1 : 0;
  }
}

/**
 * How far the caret before character `at` sits from the left of the mirrored text, as drawn. The
 * ends of the line follow the field's direction; in between, the browser places it, so Latin text
 * in a right-to-left field counts from its own start.
 */
function caretOffset(mirror: HTMLElement, at: number, rtl: boolean): number {
  const line = mirror.getBoundingClientRect();
  const text = mirror.firstChild;
  // No text, or no layout to measure (jsdom, a hidden field).
  if (!text || line.width === 0) {
    return 0;
  }
  if (at === 0 || at === text.textContent?.length) {
    return (at === 0) === rtl ? line.width : 0;
  }
  const range = mirror.ownerDocument.createRange();
  range.setStart(text, at);
  range.collapse(true);
  return range.getBoundingClientRect().left - line.left;
}

function cancelCaretFrames(view: Partial<Window> | null, ...frames: number[]): void {
  for (const frame of frames) {
    view?.cancelAnimationFrame?.(frame);
  }
}
