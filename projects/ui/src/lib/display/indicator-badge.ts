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
  signal,
  viewChild,
} from '@angular/core';
import { RuSlidingNumber } from '../effects/sliding-number';
import { Point, RuShape, ShapeGeometry, ShapeKind, rectShape } from '../foundations/shape';
import { RuCorner, ringBiteShape } from '../layout/kinds';
import { RuShapeClip } from '../signature/shape-clip/shape-clip';
import { RU_TONE_STYLES, RuTone } from './badge';

export type RuIndicatorPosition = RuCorner;
export type RuIndicatorSize = 'sm' | 'md' | 'lg';
export type RuIndicatorHostShape = 'auto' | 'rect' | 'circle';

const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const cornerIndex = (left: boolean, top: boolean) => (top ? (left ? 0 : 1) : left ? 3 : 2);

/** Points along a circle from angle a0 to a1 (radians, either direction), roughly every 2px. */
function arcPoints(cx: number, cy: number, r: number, a0: number, a1: number): Point[] {
  const steps = Math.max(6, Math.ceil((Math.abs(a1 - a0) * r) / 2));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / steps;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as Point;
  });
}

/**
 * Circular host cut around a horizontal pill/stadium badge (e.g. "99+"). Finds where the outer
 * circle meets the expanded stadium boundary and traces the concave inner arc back.
 */
function circleStadiumBite(
  W: number,
  H: number,
  target: { x: number; y: number; width: number; height: number },
  gap: number,
): ShapeGeometry {
  const r0 = Math.min(W, H) / 2;
  const cx0 = W / 2;
  const cy0 = H / 2;
  const circle: ShapeGeometry = {
    points: [
      [0, 0],
      [W, 0],
      [W, H],
      [0, H],
    ],
    radii: [r0, r0, r0, r0],
  };

  const ry = target.height / 2 + gap;
  const halfStraight = Math.max(0, (target.width - target.height) / 2);
  const cy = target.y + target.height / 2;
  const xL = target.x + target.width / 2 - halfStraight;
  const xR = target.x + target.width / 2 + halfStraight;

  const signedDist = (a: number): number => {
    const px = cx0 + r0 * Math.cos(a);
    const py = cy0 + r0 * Math.sin(a);
    const sx = clamp(px, xL, xR);
    return Math.hypot(px - sx, py - cy) - ry;
  };

  // Sample around the circle to find the angular span inside the stadium.
  const N = 144;
  const inside = Array.from({ length: N }, (_, i) => signedDist((i / N) * TAU) < 0);
  const anyIn = inside.some(Boolean);
  const allIn = inside.every(Boolean);
  if (!anyIn || allIn) return circle;

  // Locate entry (outside -> inside) and exit (inside -> outside) transitions.
  let enterIdx = -1;
  let exitIdx = -1;
  for (let i = 0; i < N; i++) {
    const prev = inside[(i - 1 + N) % N];
    if (!prev && inside[i]) enterIdx = i;
    if (prev && !inside[i]) exitIdx = i;
  }
  if (enterIdx < 0 || exitIdx < 0) return circle;

  const bisect = (aOut: number, aIn: number): number => {
    let lo = aOut;
    let hi = aIn;
    for (let k = 0; k < 18; k++) {
      const mid = (lo + hi) / 2;
      if (signedDist(mid) < 0) hi = mid;
      else lo = mid;
    }
    return (lo + hi) / 2;
  };

  const aEnter = bisect(((enterIdx - 1) / N) * TAU, (enterIdx / N) * TAU);
  const aExit = bisect((exitIdx / N) * TAU, ((exitIdx - 1) / N) * TAU);

  // Outer clockwise arc from exit around to enter.
  let span = aEnter - aExit;
  while (span <= 0) span += TAU;
  const outer = arcPoints(cx0, cy0, r0, aExit, aExit + span);
  const pEnter = outer[outer.length - 1];
  const pExit = outer[0];

  // Sample the stadium perimeter counter-clockwise (concave) and keep the points inside the circle.
  const perimeter: Point[] = [];
  const rightArc = arcPoints(xR, cy, ry, -Math.PI / 2, Math.PI / 2);
  const leftArc = arcPoints(xL, cy, ry, Math.PI / 2, (3 * Math.PI) / 2);
  const fullCW: Point[] = [...rightArc, ...leftArc];
  const insidePts = fullCW.filter(([px, py]) => Math.hypot(px - cx0, py - cy0) < r0 - 0.25);

  if (insidePts.length) {
    // Sort inner stadium points from pEnter toward pExit by angle around the stadium center.
    const scx = (xL + xR) / 2;
    const ang = (p: Point) => Math.atan2(p[1] - cy, p[0] - scx);
    const startA = ang(pEnter);
    const normCCW = (a: number) => {
      let d = startA - a;
      while (d < 0) d += TAU;
      return d;
    };
    insidePts.sort((a, b) => normCCW(ang(a)) - normCCW(ang(b)));
    perimeter.push(...insidePts);
  }

  const points: Point[] = [...outer, ...perimeter];
  const radii = points.map((_, i) => (i === 0 || i === outer.length - 1 ? 1.5 : 0));
  return { points, radii };
}

/**
 * Draws the inverted (concave) cut around a corner indicator through the shape engine.
 * Rectangular/squircle hosts get a G2 corner notch with curved shoulders concentric to the pin;
 * circular hosts get a concentric ring bite (or stadium bite for wide count pills like `99+`).
 */
export function indicatorCutShape(position: RuIndicatorPosition, circular: boolean): ShapeKind {
  const flipX = position.endsWith('left');
  const flipY = position.startsWith('bottom');
  return (ctx) => {
    const { width: W, height: H, radii, target } = ctx;
    if (!target) {
      if (circular) {
        const r0 = Math.min(W, H) / 2;
        return { ...rectShape(ctx), radii: [r0, r0, r0, r0] };
      }
      return rectShape(ctx);
    }

    const gap = ctx.length('--notch-gap', 3);
    if (circular) {
      if (Math.abs(target.width - target.height) < 2) return ringBiteShape(ctx);
      return circleStadiumBite(W, H, target, gap);
    }

    const tx = flipX ? W - target.x - target.width : target.x;
    const ty = flipY ? H - target.y - target.height : target.y;
    const r = (left: boolean, top: boolean) => radii[cornerIndex(left !== flipX, top !== flipY)];

    const nw = Math.min(Math.max(0, W - tx + gap), Math.max(0, W - r(true, true) - 2));
    const nh = Math.min(Math.max(0, ty + target.height + gap), Math.max(0, H - r(false, false) - 2));
    if (nw <= 1 || nh <= 1) return rectShape(ctx);

    const shoulder = Math.min(ctx.length('--notch-shoulder', 6), Math.max(3, r(false, true)));
    const innerR = Math.min(target.radius + gap, nw, nh);
    const points: Point[] = [
      [0, 0],
      [W - nw, 0],
      [W - nw, nh],
      [W, nh],
      [W, H],
      [0, H],
    ];
    const cornerRadii = [r(true, true), shoulder, innerR, shoulder, r(false, false), r(true, false)];
    const mapped = points.map(([x, y]): Point => [flipX ? W - x : x, flipY ? H - y : y]);
    return flipX !== flipY ? { points: mapped.reverse(), radii: cornerRadii.reverse() } : { points: mapped, radii: cornerRadii };
  };
}

/**
 * Pins a status dot, label or rolling count to a corner of an avatar, icon button or tile.
 * Where the indicator overlaps, the wrapped host gets a G2 inverted (concave) cut-out drawn by
 * the shape engine, revealing whatever surface sits behind it.
 *
 *   <ru-indicator [count]="unread()" tone="accent" position="top-right">
 *     <button ruIconButton variant="raised" [icon]="ruBell" aria-label="Notifications"></button>
 *   </ru-indicator>
 */
@Component({
  selector: 'ru-indicator',
  imports: [RuShape, RuShapeClip, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-ind',
    '[attr.data-position]': 'position()',
    '[attr.data-tone]': 'tone()',
    '[attr.data-size]': 'size()',
    '[attr.data-mode]': 'mode()',
    '[attr.data-circular]': 'circular() ? "" : null',
    '[attr.data-visible]': 'visible() ? "" : null',
  },
  template: `
    <span #stage class="ru-ind-stage">
      <span #clip class="ru-ind-clip" [ruShape]="cutKind()" [ruShapeTarget]="visible() ? pin()?.nativeElement : null">
        <span #content class="ru-ind-content" ruShapeClip>
          <ng-content />
        </span>
      </span>
    </span>
    @if (visible()) {
      <span
        #pin
        class="ru-ind-pin"
        [attr.data-pulse]="pulse() && !offscreen() ? '' : null"
        [attr.role]="ariaLabel() ? 'status' : null"
        [attr.aria-label]="ariaLabel() || null"
        [attr.aria-hidden]="ariaLabel() ? null : 'true'"
      >
        @if (pulse() && !offscreen()) {
          <span class="ru-ind-pulse" aria-hidden="true"></span>
        }
        @if (mode() === 'count') {
          <span class="ru-ind-count">
            <ru-sliding-number [value]="shownCount()" [announce]="false" />
            @if (overMax()) {
              <span>+</span>
            }
          </span>
        } @else if (mode() === 'label') {
          <span class="ru-ind-label">{{ label() }}</span>
        }
      </span>
    }
  `,
  styleUrls: ['./indicator-badge.scss'],
  styles: [RU_TONE_STYLES],
})
export class RuIndicatorBadge {
  /** Numeric count. Leave unset for a dot indicator; values above `max` display `max+`. */
  readonly count = input<number | undefined, unknown>(undefined, {
    transform: (v) => (v === undefined || v === null || v === '' ? undefined : numberAttribute(v, 0)),
  });
  /** Short text label (e.g. `"New"`). Ignored when `count` is set. */
  readonly label = input<string | undefined>(undefined);
  /** Maximum count shown before adding `+` (default `99` → `99+`). */
  readonly max = input(99, { transform: numberAttribute });
  /** Corner the indicator is pinned to. */
  readonly position = input<RuIndicatorPosition>('top-right');
  /** Theme color role. Defaults to ruby `accent`. */
  readonly tone = input<RuTone>('accent');
  /** Dot size (`sm` 8px, `md` 10px, `lg` 12px) or badge scale. */
  readonly size = input<RuIndicatorSize>('md');
  /** Emit a soft pulsing ring (for live / processing states). Pauses off-screen and at Instant. */
  readonly pulse = input(false, { transform: booleanAttribute });
  /** Show the badge even when `count` is `0`. */
  readonly showZero = input(false, { transform: booleanAttribute });
  /** Hide the indicator and remove the concave cut-out. */
  readonly hidden = input(false, { transform: booleanAttribute });
  /** Override the host outline geometry (`auto` reads the wrapped element's border radius). */
  readonly hostShape = input<RuIndicatorHostShape>('auto');
  /** Accessible label for the indicator (e.g. `"5 unread notifications"`). */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  protected readonly pin = viewChild<ElementRef<HTMLElement>>('pin');
  private readonly clip = viewChild.required<ElementRef<HTMLElement>>('clip');
  private readonly clipShape = viewChild.required('clip', { read: RuShape });
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');
  private readonly host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly destroyRef = inject(DestroyRef);

  private readonly detectedCircle = signal(false);
  protected readonly offscreen = signal(false);

  protected readonly mode = computed<'count' | 'label' | 'dot'>(() => {
    if (this.count() !== undefined) return 'count';
    if (this.label()) return 'label';
    return 'dot';
  });

  protected readonly visible = computed(() => {
    if (this.hidden()) return false;
    const c = this.count();
    if (c !== undefined && c <= 0 && !this.showZero()) return false;
    return true;
  });

  protected readonly overMax = computed(() => (this.count() ?? 0) > this.max());
  protected readonly shownCount = computed(() => Math.min(Math.max(0, this.count() ?? 0), this.max()));

  protected readonly circular = computed(() => {
    const mode = this.hostShape();
    return mode === 'auto' ? this.detectedCircle() : mode === 'circle';
  });

  protected readonly cutKind = computed<ShapeKind>(() => indicatorCutShape(this.position(), this.circular()));

  constructor() {
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;

    const syncChildRadii = () => {
      const child = this.content().nativeElement.firstElementChild as HTMLElement | null;
      const clipEl = this.clip().nativeElement;
      if (!child) return;
      // Look inside ru-avatar for its body element if wrapping an avatar.
      const radiusSource = child.matches('.ru-avatar')
        ? (child.querySelector<HTMLElement>('.ru-avatar-body') ?? child)
        : child;
      const cs = getComputedStyle(radiusSource);
      const rect = child.getBoundingClientRect();
      const tl = cs.borderTopLeftRadius;
      const tr = cs.borderTopRightRadius;
      const br = cs.borderBottomRightRadius;
      const bl = cs.borderBottomLeftRadius;
      clipEl.style.borderRadius = `${tl} ${tr} ${br} ${bl}`;
      const minSide = Math.min(rect.width, rect.height);
      const parsedR = tl.endsWith('%') ? (parseFloat(tl) / 100) * minSide : parseFloat(tl) || 0;
      const isCircle = minSide > 0 && Math.abs(rect.width - rect.height) < 2 && parsedR >= minSide / 2 - 1;
      this.detectedCircle.set(isCircle);
    };

    afterNextRender(() => {
      syncChildRadii();
      ro = new ResizeObserver(() => {
        syncChildRadii();
        this.clipShape().redraw();
      });
      ro.observe(this.content().nativeElement);
      const first = this.content().nativeElement.firstElementChild;
      if (first) ro.observe(first);

      if (typeof IntersectionObserver !== 'undefined') {
        io = new IntersectionObserver(([entry]) => this.offscreen.set(!entry.isIntersecting));
        io.observe(this.host);
      }
      const onVis = () => this.offscreen.set(document.hidden);
      document.addEventListener('visibilitychange', onVis);
      this.destroyRef.onDestroy(() => {
        ro?.disconnect();
        io?.disconnect();
        document.removeEventListener('visibilitychange', onVis);
      });
    });

    // Redraw the concave cut whenever position, visibility, count or size changes.
    afterRenderEffect(() => {
      this.position();
      this.visible();
      this.mode();
      this.size();
      this.count();
      this.label();
      this.hostShape();
      requestAnimationFrame(() => this.clipShape().redraw());
    });
  }
}
