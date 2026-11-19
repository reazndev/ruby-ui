import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChildren,
} from '@angular/core';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { cubicBezierEasing, linearEasing } from './easing';
import { RU_ICON_STROKES, RuIconData } from './format';
import { hintFor } from './hints';
import { MorphStyle, Shape, iconShape, morphFrame, pathData, planMorph } from './morph';

const easeIo = cubicBezierEasing(RU_EASE.io);
/** Path elements: a morph can split strokes (eye to eye-off), so it may draw more than an icon has. */
const SLOTS = Array.from({ length: RU_ICON_STROKES * 2 }, (_, i) => i);
/** The stagger style runs a little longer, so the delayed strokes still get the whole spring. */
const STAGGER_STRETCH = 1.25;

/**
 * A stroke icon from the ruby-ui set, 1em square and drawn in `currentColor`. When `icon`
 * changes, the strokes morph point by point into the new icon at the global motion speed.
 *
 *   <ru-icon [icon]="ruCheck" />
 *   <ru-icon [icon]="open() ? ruX : ruMenu" morph="stagger" />
 *   <ru-icon [icon]="ruBell" badge />
 *
 * Stroke width comes from `--icon-stroke` (default 1.5 in the 24-unit box). Decorative: give
 * the surrounding control its accessible name.
 */
@Component({
  selector: 'ru-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 24 24" focusable="false">
      @for (i of slots; track i) {
        <path #stroke pathLength="1" [attr.d]="paths()[i]" />
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-block;
      flex: none;
      width: 1em;
      height: 1em;
      vertical-align: -0.125em;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: visible;
      fill: none;
      stroke: currentColor;
      stroke-width: var(--icon-stroke, 1.5);
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    :host(.ru-icon-badge) {
      box-sizing: content-box;
      padding: 0.5em;
      border-radius: 50%;
      background: linear-gradient(var(--p1-top), var(--p1-bot));
      box-shadow:
        inset 0 1px 0 var(--p1-hl),
        inset 0 -1px 0 var(--p1-shade),
        0 0 0 1px var(--p1-ring);
      filter: var(--p1-drop);
    }
  `,
  host: {
    'aria-hidden': 'true',
    '[class.ru-icon-badge]': 'badge()',
  },
})
export class RuIcon {
  readonly icon = input.required<RuIconData>();
  /**
   * How a change of `icon` moves: `ease` on the ease-in-out curve; `spring` overshoots a little
   * and settles; `stagger` springs with a bounce, starts each stroke a beat after the one before
   * and draws new strokes on; `draw` draws old strokes off and new ones on.
   */
  readonly morph = input<MorphStyle>('ease');
  /** Draws the icon inside a raised circle, 2em across. */
  readonly badge = input(false, { transform: booleanAttribute });

  private readonly motion = inject(RuMotion);
  private readonly strokes = viewChildren<ElementRef<SVGPathElement>>('stroke');
  private readonly springEase = linearEasing(this.motion.spring);
  private readonly bouncyEase = linearEasing(this.motion.bouncy);
  protected readonly slots = SLOTS;

  /** The icon at rest. It changes only when a morph ends, so bindings never fight the animation. */
  private readonly shown = signal<RuIconData | undefined>(undefined);
  protected readonly paths = computed(() => {
    const icon = this.shown();
    return icon ? iconShape(icon).map((s) => (s.alpha ? pathData(s.pts) : null)) : [];
  });

  /** What is on screen right now: the resting icon or the latest morph frame. */
  private current: Shape | undefined;
  /** The icon on screen when no morph is running, which is when hints apply. */
  private resting: RuIconData | undefined;
  private frame = 0;

  constructor() {
    effect(() => {
      const icon = this.icon();
      untracked(() => this.show(icon));
    });
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  private show(icon: RuIconData): void {
    cancelAnimationFrame(this.frame);
    const target = iconShape(icon);
    const duration = this.motion.ms(RU_DURATION.morph);
    if (
      !this.current ||
      !duration ||
      typeof requestAnimationFrame === 'undefined' ||
      this.current === target
    ) {
      this.settle(icon);
      return;
    }
    const style = this.morph();
    const hint = this.resting && hintFor(this.resting.name, icon.name);
    const morph = planMorph(this.current, target, style, hint);
    const ease =
      style === 'spring' ? this.springEase : style === 'stagger' ? this.bouncyEase : easeIo;
    const length = style === 'stagger' ? duration * STAGGER_STRETCH : duration;
    this.resting = undefined;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / length);
      if (t === 1) return this.settle(icon);
      this.draw((this.current = morphFrame(morph, t, ease)));
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private settle(icon: RuIconData): void {
    this.resting = icon;
    this.current = iconShape(icon);
    this.draw(this.current);
    this.shown.set(icon);
  }

  private draw(shape: Shape): void {
    this.strokes().forEach(({ nativeElement: el }, i) => {
      const stroke = shape[i];
      if (stroke?.alpha) el.setAttribute('d', pathData(stroke.pts));
      else el.removeAttribute('d');
      const alpha = stroke?.alpha ?? 0;
      el.style.opacity = alpha > 0 && alpha < 1 ? String(alpha) : '';
      // A drawn part is a dash on a path of length 1 (pathLength), offset to where the part starts.
      const [a, b] = stroke?.trim ?? [0, 1];
      const whole = a <= 0 && b >= 1;
      el.style.strokeDasharray = whole ? '' : `${b - a} 2`;
      el.style.strokeDashoffset = whole ? '' : String(-a);
    });
  }
}
