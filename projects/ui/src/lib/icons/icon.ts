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
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { easeIo, easeOut } from '../foundations/motion/easing';
import { RUBY_ICON_STROKES, RubyIconData, RubyIconDrawing, RubyIconSource } from './format';
import { hintFor } from './hints';
import { RubyIconSet, iconDrawing } from './icon-set';
import { MorphStyle, Shape, iconShape, morphFrame, pathData, planMorph } from './morph';

/** Path elements: a morph can split strokes (eye to eye-off), so it may draw more than an icon has. */
const SLOTS = Array.from({ length: RUBY_ICON_STROKES * 2 }, (_, i) => i);
/** The stagger style runs a little longer, so the delayed strokes still finish their motion. */
const STAGGER_STRETCH = 1.25;

/**
 * A stroke icon from the ruby-ui set, 1em square and drawn in `currentColor`. When `icon`
 * changes, the strokes morph point by point into the new icon at the global motion speed.
 *
 *   <ruby-icon [icon]="rubyCheck" />
 *   <ruby-icon [icon]="open() ? rubyX : rubyMenu" morph="stagger" />
 *   <ruby-icon [icon]="rubyBell" badge />
 *
 * Each icon has a Lucide and a Hugeicons drawing where both sets have it. `set` picks one;
 * without it the app-wide `RubyIconSet` decides, and an icon missing from a set falls back to the
 * other. Stroke width comes from `--icon-stroke` (default 1.5 in the 24-unit box). Decorative:
 * give the surrounding control its accessible name.
 */
@Component({
  selector: 'ruby-icon',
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
    :host(.ruby-icon-badge) {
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
    '[class.ruby-icon-badge]': 'badge()',
    '[attr.data-source]': 'drawing().source',
  },
})
export class RubyIcon {
  readonly icon = input.required<RubyIconData>();
  /**
   * `ease` uses ease-in-out. The legacy `spring` style uses ease-out.
   * `stagger` eases out each stroke with a short delay between strokes.
   */
  readonly morph = input<MorphStyle>('ease');
  /** Draws the icon inside a raised circle, 2em across. */
  readonly badge = input(false, { transform: booleanAttribute });
  /** The icon set to draw from. Unset, the app-wide `RubyIconSet` decides. */
  readonly set = input<RubyIconSource>();

  private readonly iconSet = inject(RubyIconSet);
  /** The drawing on its way to the screen; `data-source` on the host names where it is from. */
  protected readonly drawing = computed(() =>
    iconDrawing(this.icon(), this.set() ?? this.iconSet.set()),
  );

  private readonly motion = inject(RubyMotion);
  private readonly strokes = viewChildren<ElementRef<SVGPathElement>>('stroke');
  protected readonly slots = SLOTS;

  /** The icon at rest. It changes only when a morph ends, so bindings never fight the animation. */
  private readonly shown = signal<RubyIconDrawing | undefined>(undefined);
  protected readonly paths = computed(() => {
    const icon = this.shown();
    return icon ? iconShape(icon).map((s) => (s.alpha ? pathData(s.pts) : null)) : [];
  });

  /** What is on screen right now: the resting icon or the latest morph frame. */
  private current: Shape | undefined;
  /** The icon on screen when no morph is running, which is when hints apply. */
  private resting: { icon: RubyIconData; drawing: RubyIconDrawing } | undefined;
  private frame = 0;

  constructor() {
    effect(() => {
      const icon = this.icon();
      const drawing = this.drawing();
      untracked(() => this.show(icon, drawing));
    });
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  private show(icon: RubyIconData, drawing: RubyIconDrawing): void {
    cancelAnimationFrame(this.frame);
    const target = iconShape(drawing);
    const duration = this.motion.ms(RUBY_DURATION.morph);
    if (
      !this.current ||
      !duration ||
      typeof requestAnimationFrame === 'undefined' ||
      this.current === target
    ) {
      this.settle(icon, drawing);
      return;
    }
    const style = this.morph();
    // Hints name strokes of the Lucide drawings, so they apply only between those.
    const from = this.resting;
    const hint =
      from?.drawing.source === 'lucide' && drawing.source === 'lucide'
        ? hintFor(from.icon.name, icon.name)
        : undefined;
    const morph = planMorph(this.current, target, style, hint);
    const ease = style === 'ease' ? easeIo : easeOut;
    const length = style === 'stagger' ? duration * STAGGER_STRETCH : duration;
    this.resting = undefined;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / length);
      if (t === 1) return this.settle(icon, drawing);
      this.draw((this.current = morphFrame(morph, t, ease)));
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private settle(icon: RubyIconData, drawing: RubyIconDrawing): void {
    this.resting = { icon, drawing };
    this.current = iconShape(drawing);
    this.draw(this.current);
    this.shown.set(drawing);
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
