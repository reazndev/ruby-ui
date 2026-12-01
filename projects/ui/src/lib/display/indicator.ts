import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
  untracked,
  viewChild,
} from '@angular/core';
import { RuSlidingNumber } from '../effects/sliding-number';
import { RU_BOUNCE, RU_DURATION, RuMotion, RuSpring } from '../foundations/motion/motion';
import { RuShapeAnimator } from '../foundations/shape/animator';
import { shapePath } from '../foundations/shape/geometry';
import { RU_TONE_STYLES, RuTone } from './badge';

/** The corner the mark sits on; `start`/`end` follow the reading direction. */
export type RuIndicatorPosition = 'top-end' | 'top-start' | 'bottom-end' | 'bottom-start';

/**
 * How the mark meets the content: `rect` on the corner of the box, `circle` on the circle drawn in
 * it (an avatar or a round button), at 45°.
 */
export type RuIndicatorOverlap = 'rect' | 'circle';

/** Room around the content the cut keeps, so the content's own shadows still show. */
const BLEED = 24;
/** cos 45°: where a circle's edge crosses the diagonal, as a share of its radius. */
const DIAGONAL = Math.SQRT1_2;

/**
 * A dot or a count pinned to a corner of an avatar, icon or button. The content gets an inverted
 * cut around the mark (an even gap with G2 corners, from the shape engine's geometry), so the mark
 * sits in its own pocket instead of covering the content. Counts roll with the sliding number;
 * the mark and its pocket spring in and out together.
 *
 *   <ru-indicator [count]="unread()" tone="accent"><ru-avatar name="Ada" /></ru-indicator>
 *   <ru-indicator overlap="circle" processing><button ruIconButton round …></button></ru-indicator>
 *
 * The content keeps its own semantics; say what the mark means in its label (`aria-label`) or
 * give `label` to the indicator, which reads it after the content.
 */
@Component({
  selector: 'ru-indicator',
  imports: [RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-ind',
    '[attr.data-position]': 'position()',
    '[attr.data-overlap]': 'overlap()',
    '[attr.data-size]': 'size()',
  },
  template: `
    <span #body class="ru-indicator-body"><ng-content /></span>
    <span
      #mark
      class="ru-indicator-mark"
      [attr.data-tone]="tone()"
      [attr.data-kind]="kind()"
      [attr.data-hidden]="visible() ? null : ''"
      [attr.data-processing]="processing() && visible() ? '' : null"
      aria-hidden="true"
    >
      @if (kind() === 'count') {
        <ru-sliding-number [value]="shown()" [announce]="false" />
        @if (over()) {
          <span>+</span>
        }
      } @else if (kind() === 'text') {
        {{ text() }}
      }
    </span>
    @if (label() && visible()) {
      <span class="ru-sr-only">{{ label() }}</span>
    }
  `,
  styles: [RU_TONE_STYLES],
  styleUrl: './indicator.scss',
})
export class RuIndicatorBadge {
  /** A number to show; unset shows a dot (or `text`). */
  readonly count = input<number | undefined, unknown>(undefined, {
    transform: (v) => (v === undefined || v === null || v === '' ? undefined : numberAttribute(v, 0)),
  });
  /** Above it the mark shows `max+` (99). */
  readonly max = input(99, { transform: numberAttribute });
  /** A short word instead of a number, e.g. "New". */
  readonly text = input<string>();
  /** Show a count of 0 instead of hiding the mark. */
  readonly showZero = input(false, { transform: booleanAttribute });
  /** Hide the mark (its pocket closes with it). */
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly tone = input<RuTone>('accent');
  readonly position = input<RuIndicatorPosition>('top-end');
  readonly overlap = input<RuIndicatorOverlap>('rect');
  /** `sm` for a dot on a 16px icon. */
  readonly size = input<'sm' | 'md'>('md');
  /** A soft ring pulses out of the mark: something is in progress. */
  readonly processing = input(false, { transform: booleanAttribute });
  /** Words for screen readers, read after the content: "3 unread messages". */
  readonly label = input<string>();

  protected readonly kind = computed(() => (this.count() !== undefined ? 'count' : this.text() ? 'text' : 'dot'));
  protected readonly visible = computed(() => {
    if (this.disabled()) return false;
    const c = this.count();
    return c === undefined || c > 0 || this.showZero();
  });
  protected readonly over = computed(() => (this.count() ?? 0) > this.max());
  protected readonly shown = computed(() => Math.min(this.count() ?? 0, this.max()));

  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly mark = viewChild.required<ElementRef<HTMLElement>>('mark');
  private readonly motion = inject(RuMotion);
  private readonly animator = inject(RuShapeAnimator);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  /** 0 = no mark and no pocket, 1 = both full size. */
  private readonly open = new RuSpring(0, RU_BOUNCE.bouncy);
  private stop: () => void = () => {};

  constructor() {
    let first = true;
    afterRenderEffect(() => {
      const show = this.visible();
      this.position();
      this.overlap();
      untracked(() => {
        const now = performance.now();
        // The first frame paints the resting state; later changes spring.
        this.open.to(show ? 1 : 0, first ? 0 : this.motion.ms(show ? RU_DURATION.enter : RU_DURATION.move), now);
        first = false;
        this.run();
      });
    });
    const observer = new ResizeObserver(() => this.run());
    afterNextRender(() => {
      observer.observe(this.body().nativeElement);
      observer.observe(this.mark().nativeElement);
    });
    inject(DestroyRef).onDestroy(() => {
      observer.disconnect();
      this.stop();
    });
  }

  /** Lays the mark and the pocket out every frame until the spring settles. */
  private run(): void {
    this.stop();
    this.stop = this.animator.drive(
      (now) => {
        this.layout(this.open.at(now));
        return !this.open.settled(now);
      },
      () => [],
    );
  }

  private layout(p: number): void {
    const body = this.body().nativeElement;
    const mark = this.mark().nativeElement;
    const W = body.offsetWidth;
    const H = body.offsetHeight;
    const w = mark.offsetWidth;
    const h = mark.offsetHeight;
    const style = getComputedStyle(this.host);
    const rtl = style.direction === 'rtl';
    const [vertical, side] = this.position().split('-');
    const right = (side === 'end') !== rtl;
    const bottom = vertical === 'bottom';
    // The point the mark centres on: the box's corner, or the circle's edge on the diagonal.
    const inset = this.overlap() === 'circle' ? (1 - DIAGONAL) / 2 : 0;
    const anchorX = right ? W * (1 - inset) : W * inset;
    const anchorY = bottom ? H * (1 - inset) : H * inset;
    // A count pill grows inward from the corner instead of hanging further out.
    const cx = anchorX + (right ? -1 : 1) * Math.max(0, w - h) / 2;
    const cy = anchorY;
    mark.style.transform = `translate(${cx - w / 2}px, ${cy - h / 2}px) scale(${Math.max(0, p)})`;
    mark.style.opacity = `${Math.min(1, Math.max(0, p * 2))}`;

    const gap = parseFloat(style.getPropertyValue('--indicator-gap')) || 2;
    const smooth = parseFloat(style.getPropertyValue('--smooth')) || 0;
    const s = Math.max(0, p);
    if (s < 0.02) {
      body.style.clipPath = '';
      return;
    }
    const pw = (w + gap * 2) * s;
    const ph = (h + gap * 2) * s;
    const r = ph / 2;
    const x0 = cx - pw / 2;
    const y0 = cy - ph / 2;
    const pocket = shapePath(
      {
        points: [
          [x0, y0],
          [x0 + pw, y0],
          [x0 + pw, y0 + ph],
          [x0, y0 + ph],
        ],
        radii: [r, r, r, r],
      },
      smooth,
    );
    const outer = `M${-BLEED} ${-BLEED}H${W + BLEED}V${H + BLEED}H${-BLEED}Z`;
    body.style.clipPath = `path(evenodd, '${outer}${pocket}')`;
  }
}
