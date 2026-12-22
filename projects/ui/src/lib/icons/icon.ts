import { isPlatformBrowser } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  type ElementRef,
  inject,
  input,
  PLATFORM_ID,
  untracked,
  viewChild,
} from '@angular/core';

import { type RubyIconData, type RubyIconDrawing } from './format';
import { hintFor } from './hints';
import { iconDrawing, RubyIconSet } from './icon-set';
import { iconShape, morphFrame, type MorphStyle, pathData, planMorph, type Shape } from './morph';
import { type RubyIconSource } from '../foundations/config/icon-source';
import { easeIo, easeOut } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { isNonZero } from '../foundations/numeric';

const SVG_NS = 'http://www.w3.org/2000/svg';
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
  template: `<svg
    #svg
    viewBox="0 0 24 24"
    focusable="false"
  ></svg>`,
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
  /** The server has no animation frames: icons render at rest there. */
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly svg = viewChild.required<ElementRef<SVGSVGElement>>('svg');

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
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  private stop(): void {
    if (this.browser) {
      cancelAnimationFrame(this.frame);
    }
  }

  private show(icon: RubyIconData, drawing: RubyIconDrawing): void {
    this.stop();
    const target = iconShape(drawing);
    const duration = this.motion.ms(RUBY_DURATION.morph);
    if (!this.current || !isNonZero(duration) || !this.browser || this.current === target) {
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
      if (t === 1) {
        this.settle(icon, drawing);
        return;
      }
      this.draw((this.current = morphFrame(morph, t, ease)));
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private settle(icon: RubyIconData, drawing: RubyIconDrawing): void {
    this.resting = { icon, drawing };
    this.current = iconShape(drawing);
    // At rest only the used strokes get a path; they come first in an icon's shape.
    this.draw(
      this.current,
      this.current.reduce((n, stroke, i) => (isNonZero(stroke.alpha) ? i + 1 : n), 0),
    );
  }

  /**
   * Draws a shape into one path per stroke. A morph can split strokes (eye to eye-off), so it may
   * need more paths than either icon has; they exist only while it runs.
   */
  private draw(shape: Shape, count = shape.length): void {
    const svg = this.svg().nativeElement;
    // childNodes, not children: the server DOM counts no element children in an icon that is not on
    // the page, such as one projected into a slot that is not shown, so this would never end.
    while (svg.childNodes.length > count) {
      svg.lastChild!.remove();
    }
    while (svg.childNodes.length < count) {
      const path = svg.ownerDocument.createElementNS(SVG_NS, 'path');
      path.setAttribute('pathLength', '1');
      svg.appendChild(path);
    }
    // Array.from, not spread: the server DOM's node lists are not iterable.
    Array.from(svg.childNodes).forEach((el, i) => {
      if (!(el instanceof SVGElement)) {
        return;
      }
      const { alpha, pts, trim } = shape[i];
      if (isNonZero(alpha)) {
        el.setAttribute('d', pathData(pts));
      } else {
        el.removeAttribute('d');
      }
      el.style.setProperty('opacity', alpha > 0 && alpha < 1 ? String(alpha) : '');
      // A drawn part is a dash on a path of length 1 (pathLength), offset to where the part starts.
      const [a, b] = trim;
      const whole = a <= 0 && b >= 1;
      el.style.setProperty('stroke-dasharray', whole ? '' : `${b - a} 2`);
      el.style.setProperty('stroke-dashoffset', whole ? '' : String(-a));
    });
  }
}
