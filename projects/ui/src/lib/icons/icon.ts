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
import { RuIconData } from './format';
import { Shape, iconShape, morphFrame, pathData, planMorph } from './morph';

const easeIo = cubicBezierEasing(RU_EASE.io);

/**
 * A stroke icon from the ruby-ui set, 1em square and drawn in `currentColor`. When `icon`
 * changes, the strokes morph point by point into the new icon at the global motion speed.
 *
 *   <ru-icon [icon]="ruCheck" />
 *   <ru-icon [icon]="open() ? ruX : ruMenu" morph="spring" />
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
      @for (d of paths(); track $index) {
        <path #stroke [attr.d]="d" />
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
  /** `ease` moves every point on the ease-in-out curve; `spring` overshoots a little and settles. */
  readonly morph = input<'ease' | 'spring'>('ease');
  /** Draws the icon inside a raised circle, 2em across. */
  readonly badge = input(false, { transform: booleanAttribute });

  private readonly motion = inject(RuMotion);
  private readonly strokes = viewChildren<ElementRef<SVGPathElement>>('stroke');
  private readonly springEase = linearEasing(this.motion.spring);

  /** The icon at rest. It changes only when a morph ends, so bindings never fight the animation. */
  private readonly shown = signal<RuIconData | undefined>(undefined);
  protected readonly paths = computed(() => {
    const icon = this.shown();
    return icon ? iconShape(icon).map((s) => (s.alpha ? pathData(s.pts) : null)) : [];
  });

  /** What is on screen right now: the resting icon or the latest morph frame. */
  private current: Shape | undefined;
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
    const morph = planMorph(this.current, target);
    const ease = this.morph() === 'spring' ? this.springEase : easeIo;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      if (t === 1) return this.settle(icon);
      this.draw((this.current = morphFrame(morph, ease(t))));
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private settle(icon: RuIconData): void {
    this.current = iconShape(icon);
    this.draw(this.current);
    this.shown.set(icon);
  }

  private draw(shape: Shape): void {
    this.strokes().forEach(({ nativeElement: el }, i) => {
      const { pts, alpha } = shape[i];
      if (alpha) el.setAttribute('d', pathData(pts));
      else el.removeAttribute('d');
      el.style.opacity = alpha > 0 && alpha < 1 ? String(alpha) : '';
    });
  }
}
