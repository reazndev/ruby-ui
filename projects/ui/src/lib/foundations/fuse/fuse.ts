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
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { RUBY_BOUNCE, RUBY_DURATION, RubyMotion, RubySpring } from '../motion/motion';
import { RubyShapeAnimator } from '../shape/animator';
import { layoutSize } from '../shape/box';
import { groupShape } from '../shape/joins';
import { ShapeBox, ShapeKind } from '../shape/kinds';
import { RubyPaint } from '../shape/layer';
import { RubyShape } from '../shape/shape';

/** Paint presets for a fused surface: any +1 layer paint, `well` (−1), `tint` (`--selected-fill`), or `none` for CSS. */
export type RubyFusePaint = RubyPaint | 'well' | 'tint' | 'none';

/** Where a run with no neighbours on grows from: its own centre, or its leading edge like a meter. */
export type RubyFuseOrigin = 'centre' | 'start';

/** Axis along which items fuse; `auto` infers row or column from the items' positions. */
export type RubyFuseOrientation = 'auto' | 'horizontal' | 'vertical';

type ElementInput = HTMLElement | ElementRef<HTMLElement> | null | undefined;

/** A span thinner than this draws nothing: shrinking ends, and growing starts, as nothing. */
const MIN_SIZE = 0.5;

/** Transient interaction attributes ignored by the selector observer unless the selector mentions them. */
const TRANSIENT_ATTRS = new Set(['data-hover', 'data-hot', 'data-press', 'data-focus-visible', 'tabindex', 'style']);

interface Slot {
  readonly el: HTMLElement;
  readonly start: number;
  readonly end: number;
  readonly cross: number;
  readonly crossSize: number;
  readonly radius: number;
  readonly on: boolean;
}

interface Span {
  start: number;
  end: number;
  cross: number;
  crossSize: number;
  radius: number;
}

interface Seam {
  readonly pos: number;
  readonly cross: number;
  readonly crossSize: number;
  readonly vertical: boolean;
}

/**
 * One item's animated footprint: two half-spans (`a` and `b`) plus a cross-axis inset.
 *
 * Keeping two halves lets a middle item leaving a run split symmetrically at its centre — each half
 * folding back into its surviving neighbour — while every other transition keeps both halves
 * touching so `runs()` merges them into one box.
 */
class Footprint {
  readonly aStart: RubySpring;
  readonly aEnd: RubySpring;
  readonly bStart: RubySpring;
  readonly bEnd: RubySpring;
  readonly crossInset: RubySpring;
  wasOn: boolean;
  leaving = false;

  constructor(
    public slot: Slot,
    a0: number,
    a1: number,
    b0: number,
    b1: number,
    inset: number,
    wasOn: boolean,
  ) {
    this.aStart = new RubySpring(a0, RUBY_BOUNCE.calm);
    this.aEnd = new RubySpring(a1, RUBY_BOUNCE.calm);
    this.bStart = new RubySpring(b0, RUBY_BOUNCE.calm);
    this.bEnd = new RubySpring(b1, RUBY_BOUNCE.calm);
    this.crossInset = new RubySpring(inset, RUBY_BOUNCE.calm);
    this.wasOn = wasOn;
  }

  static folded(slot: Slot, f: Fold): Footprint {
    return new Footprint(slot, f.a, f.a, f.b, f.b, f.inset, false);
  }

  fold(f: Fold, duration: number, now: number): void {
    this.to(f.a, f.a, f.b, f.b, f.inset, duration, now);
  }

  to(a0: number, a1: number, b0: number, b1: number, inset: number, duration: number, now: number): void {
    this.aStart.to(a0, duration, now);
    this.aEnd.to(a1, duration, now);
    this.bStart.to(b0, duration, now);
    this.bEnd.to(b1, duration, now);
    this.crossInset.to(inset, duration, now);
  }

  settled(now: number): boolean {
    return (
      this.aStart.settled(now) &&
      this.aEnd.settled(now) &&
      this.bStart.settled(now) &&
      this.bEnd.settled(now) &&
      this.crossInset.settled(now)
    );
  }

  isInvisible(now: number): boolean {
    const cross = this.slot.crossSize - 2 * clamp(this.crossInset.at(now), 0, this.slot.crossSize / 2);
    if (cross <= MIN_SIZE) return true;
    return this.aEnd.at(now) - this.aStart.at(now) <= MIN_SIZE && this.bEnd.at(now) - this.bStart.at(now) <= MIN_SIZE;
  }

  spans(now: number, out: Span[]): void {
    const { cross, crossSize, radius } = this.slot;
    const inset = clamp(this.crossInset.at(now), 0, crossSize / 2);
    const size = crossSize - 2 * inset;
    if (size <= MIN_SIZE) return;
    const c = cross + inset;
    const a0 = this.aStart.at(now);
    const a1 = this.aEnd.at(now);
    if (a1 - a0 > MIN_SIZE) out.push({ start: a0, end: a1, cross: c, crossSize: size, radius });
    const b0 = this.bStart.at(now);
    const b1 = this.bEnd.at(now);
    if (b1 - b0 > MIN_SIZE) out.push({ start: b0, end: b1, cross: c, crossSize: size, radius });
  }
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Where an item's two halves fold to (leaving) or grow out of (arriving), and its cross-axis inset. */
interface Fold {
  readonly a: number;
  readonly b: number;
  readonly inset: number;
}

/**
 * The fold point of item `k` in the run `i..j` that is turning on or off. `left` and `right` are
 * the edges of the neighbours that stay on (null when there is none). A run between two neighbours
 * splits at its centre, each side folding into its own neighbour; a run with one neighbour folds into
 * it; a lone run folds into its own centre, thinning on the cross axis too, or with `origin` `start`
 * into its leading edge at full thickness.
 */
function foldPoint(
  k: number,
  i: number,
  j: number,
  left: number | null,
  right: number | null,
  run: Span,
  edgeInset: number,
  origin: RubyFuseOrigin,
): Fold {
  const mid = (i + j) / 2;
  if (left !== null && right !== null) {
    if (k === mid) return { a: left, b: right, inset: edgeInset };
    const edge = k < mid ? left : right;
    return { a: edge, b: edge, inset: edgeInset };
  }
  const edge = left ?? right;
  if (edge !== null) return { a: edge, b: edge, inset: edgeInset };
  if (origin === 'start') return { a: run.start, b: run.start, inset: edgeInset };
  const centre = (run.start + run.end) / 2;
  return { a: centre, b: centre, inset: run.crossSize / 2 };
}

const unwrap = (t: ElementInput): HTMLElement | null => (t instanceof ElementRef ? t.nativeElement : (t ?? null));

const resolvePx = (value: string | undefined, size: number): number =>
  !value ? 0 : value.endsWith('%') ? (parseFloat(value) / 100) * size : parseFloat(value) || 0;

/** An element's own `scale` per axis: the push-in of motion rule 6, or 1 at rest. */
function ownScale(cs: CSSStyleDeclaration): [number, number] {
  if (!cs.scale || cs.scale === 'none') return [1, 1];
  const [sx, sy = sx] = cs.scale.split(' ').map((v) => parseFloat(v) || 1);
  return [sx, sy];
}

/** Extracts an element's own CSS translation (from `transform` and `translate`), in layout px. */
function ownOffset(cs: CSSStyleDeclaration, w: number, h: number): [number, number] {
  let x = 0;
  let y = 0;
  if (cs.transform && cs.transform !== 'none') {
    const m = new DOMMatrixReadOnly(cs.transform);
    x += m.m41;
    y += m.m42;
  }
  if (cs.translate && cs.translate !== 'none') {
    const parts = cs.translate.split(' ');
    x += resolvePx(parts[0], w);
    y += resolvePx(parts[1], h);
  }
  return [x, y];
}

const crossOverlaps = (a: Pick<Slot, 'cross' | 'crossSize'>, b: Pick<Slot, 'cross' | 'crossSize'>) =>
  Math.min(a.cross + a.crossSize, b.cross + b.crossSize) > Math.max(a.cross, b.cross);

/** Whether two slots sit in the same place (more than a pixel of overlap on both axes). */
const covers = (a: Slot, b: Slot) => b.start < a.end - 1 && b.end > a.start + 1 && crossOverlaps(a, b);

const sameCross = (a: Span, b: Span) =>
  Math.abs(a.cross - b.cross) < MIN_SIZE && Math.abs(a.crossSize - b.crossSize) < MIN_SIZE;

/**
 * Touching or overlapping spans with the same cross bounds merge into one box before `groupShape`
 * sees them. Given separately, a short growing span would share its edge with the join and its far
 * corners would pinch down to half its sliver width instead of keeping full pill corners.
 */
function runs(spans: Span[], vertical: boolean): ShapeBox[] {
  return spans
    .sort((a, b) => a.start - b.start || a.end - b.end)
    .reduce<Span[]>((acc, s) => {
      const last = acc[acc.length - 1];
      if (last && sameCross(last, s) && s.start <= last.end + MIN_SIZE) {
        last.end = Math.max(last.end, s.end);
        last.radius = Math.max(last.radius, s.radius);
      } else {
        acc.push({ ...s });
      }
      return acc;
    }, [])
    .map(({ start, end, cross, crossSize, radius }) => {
      const len = end - start;
      const r = Math.max(0, Math.min(radius, len / 2, crossSize / 2));
      return vertical
        ? { x: cross, y: start, width: crossSize, height: len, radius: r }
        : { x: start, y: cross, width: len, height: crossSize, radius: r };
    });
}

/** Index ranges [i, j] of consecutive joinable items that all match `changed`. */
function changedRuns(slots: readonly Slot[], joinable: readonly boolean[], changed: (k: number) => boolean): [number, number][] {
  const runs: [number, number][] = [];
  for (let i = 0; i < slots.length; i++) {
    if (!changed(i)) continue;
    let j = i;
    while (j + 1 < slots.length && joinable[j] && changed(j + 1)) j++;
    runs.push([i, j]);
    i = j;
  }
  return runs;
}

function sameSlots(a: readonly Slot[], b: readonly Slot[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const p = a[i];
    const q = b[i];
    if (
      p.el !== q.el ||
      p.on !== q.on ||
      Math.abs(p.start - q.start) > 0.01 ||
      Math.abs(p.end - q.end) > 0.01 ||
      Math.abs(p.cross - q.cross) > 0.01 ||
      Math.abs(p.crossSize - q.crossSize) > 0.01 ||
      Math.abs(p.radius - q.radius) > 0.01
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Fuses neighbouring items that are on into one shaped surface (`groupShape`). Runs stretch out of
 * their neighbours and fold back into them; a run losing its middle item splits symmetrically from
 * the centre; a lone item blooms from its own centre. Sub-pixel measurements strip each item's own
 * translate and push-in scale so hover and press never drag the surface.
 *
 * Put `<ruby-fuse>` inside the positioned container that holds the items:
 *
 *   <ruby-fuse [items]="items()" [on]="picked()" />
 *   <ruby-fuse [items]="pills()" [on]="filled()" paint="primary" />
 *   <ruby-fuse items="[rubyToolbarItem]" on="[data-layer='1'][data-paint='control']:not([data-disabled])" [maxGap]="1" />
 *   <ruby-fuse [items]="rows()" [on]="selected()" [paint]="look() === 'thumb' ? 'well' : 'tint'" />
 *   <ruby-fuse [items]="[dec, inc]" seam />
 *
 * CSS knobs (all optional, inherited): `--fuse-radius` (default: each item's `border-radius`),
 * `--fuse-inset` (cross-axis inset while growing from a neighbour, default `0px`),
 * `--fuse-seam-inset` (default `8px`), `--split-gap` (default `6px`), `--join-radius` (default `8px`).
 */
@Component({
  selector: 'ruby-fuse',
  imports: [RubyShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-fuse',
    'aria-hidden': 'true',
    '[attr.data-fuse-paint]': 'paint()',
  },
  template: `
    <span
      #surface
      class="ruby-fuse-surface"
      [rubyShape]="kind"
      [attr.data-layer]="layer()"
      [attr.data-paint]="paintAttr()"></span>
    @if (seam()) {
      @for (s of seams(); track $index) {
        <span
          class="ruby-fuse-seam"
          [attr.data-vertical]="s.vertical ? '' : null"
          [style.left.px]="s.vertical ? s.cross : s.pos"
          [style.top.px]="s.vertical ? s.pos : s.cross"
          [style.width.px]="s.vertical ? s.crossSize : null"
          [style.height.px]="s.vertical ? null : s.crossSize"
        ></span>
      }
    }
  `,
  styles: `
    .ruby-fuse {
      --split-gap: 6px;
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .ruby-fuse-surface {
      position: absolute;
      inset: 0;
      border-radius: 0;
      background: none;
      box-shadow: none;
      pointer-events: none;
    }
    .ruby-fuse-surface:not([data-shaped]) {
      visibility: hidden;
    }
    .ruby-fuse[data-fuse-paint='tint'] > .ruby-fuse-surface {
      --s-top: var(--selected-fill);
      --s-bot: var(--selected-fill);
    }
    .ruby-fuse-seam {
      position: absolute;
      pointer-events: none;
    }
    .ruby-fuse-seam::before {
      content: '';
      position: absolute;
      background: var(--row-line);
    }
    .ruby-fuse-seam:not([data-vertical])::before {
      left: -0.5px;
      top: var(--fuse-seam-inset, 8px);
      bottom: var(--fuse-seam-inset, 8px);
      width: 1px;
    }
    .ruby-fuse-seam[data-vertical]::before {
      top: -0.5px;
      left: var(--fuse-seam-inset, 8px);
      right: var(--fuse-seam-inset, 8px);
      height: 1px;
    }
  `,
})
export class RubyFuse {
  /** Items in order: element array or CSS selector queried inside the parent container. */
  readonly items = input<readonly ElementInput[] | string>([]);
  /** Which items are on: boolean array, CSS selector matched per item, or null for all on. */
  readonly on = input<readonly boolean[] | string | null>(null);
  /** Surface paint: `+1` layer paint (`control`, `quiet`, `float`, `primary`), `well`, `tint`, or `none`. */
  readonly paint = input<RubyFusePaint>('control');
  /** Stacking axis; `auto` detects horizontal vs vertical from the items' layout. */
  readonly orientation = input<RubyFuseOrientation>('auto');
  /** Maximum gap (px) between consecutive items that may fuse. `Infinity` bridges layout gaps. */
  readonly maxGap = input<number>(Infinity);
  /** Draws a 1px `--row-line` divider between fused neighbours. */
  readonly seam = input(false, { transform: booleanAttribute });
  /** Where a run with no neighbours on grows from and folds back to. */
  readonly origin = input<RubyFuseOrigin>('centre');
  /** Base spring duration in ms at speed ×1 (scaled by `RubyMotion`). */
  readonly duration = input<number>(RUBY_DURATION.move);

  protected readonly layer = computed(() => {
    const p = this.paint();
    return p === 'tint' || p === 'none' ? null : p === 'well' ? -1 : 1;
  });
  protected readonly paintAttr = computed(() => {
    const p = this.paint();
    return p === 'tint' || p === 'none' || p === 'well' ? null : p;
  });

  private readonly host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly surface = viewChild.required('surface', { read: RubyShape });
  private readonly animator = inject(RubyShapeAnimator);
  private readonly motion = inject(RubyMotion);

  private readonly prints = new Map<HTMLElement, Footprint>();
  private boxes: ShapeBox[] = [];
  private vertical = false;
  private initialized = false;
  private running = false;
  private stop: (() => void) | undefined;
  private lastSlots: Slot[] = [];
  private lastVertical = false;
  private lastEdgeInset = 0;
  private lastSeam = false;
  private lastMaxGap = Infinity;
  protected readonly seams = signal<readonly Seam[]>([]);

  protected readonly kind: ShapeKind = (ctx) => (this.boxes.length ? groupShape({ ...ctx, targets: this.boxes }) : null);

  constructor() {
    let resize: ResizeObserver | null = null;
    let mutations: MutationObserver | null = null;
    const observed = new Set<HTMLElement>();
    let mounted = false;

    const syncObservers = (els: readonly HTMLElement[]) => {
      if (!resize) return;
      const keep = new Set<HTMLElement>([this.host, ...els]);
      observed.forEach((el) => {
        if (keep.has(el)) return;
        resize!.unobserve(el);
        observed.delete(el);
      });
      keep.forEach((el) => {
        if (observed.has(el)) return;
        resize!.observe(el);
        observed.add(el);
      });
    };

    const syncMutations = () => {
      mutations?.disconnect();
      mutations = null;
      const parent = this.host.parentElement;
      const itemsInput = this.items();
      const onInput = this.on();
      if (!mounted || !parent || (typeof itemsInput !== 'string' && typeof onInput !== 'string')) return;
      const watchAttrs = typeof onInput === 'string';
      const watchChildren = typeof itemsInput === 'string';
      const selectorText = `${typeof itemsInput === 'string' ? itemsInput : ''} ${typeof onInput === 'string' ? onInput : ''}`;
      mutations = new MutationObserver((records) => {
        const relevant = records.some((r) => {
          // Shape surfaces inside the items rewrite their paths on every redraw; that never
          // changes which items exist or are on.
          if (this.host.contains(r.target) || r.target instanceof SVGElement) return false;
          if (r.type === 'childList') return watchChildren;
          if (r.type === 'attributes') {
            if (!watchAttrs) return false;
            const attr = r.attributeName;
            return !attr || !TRANSIENT_ATTRS.has(attr) || selectorText.includes(attr);
          }
          return false;
        });
        if (relevant) this.update(syncObservers);
      });
      mutations.observe(parent, { subtree: true, childList: watchChildren, attributes: watchAttrs });
    };

    afterNextRender(() => {
      mounted = true;
      resize = new ResizeObserver(() => this.update(syncObservers));
      syncMutations();
      this.update(syncObservers);
    });

    afterRenderEffect(() => {
      this.items();
      this.on();
      this.orientation();
      this.maxGap();
      this.seam();
      untracked(() => {
        if (!mounted) return;
        syncMutations();
        this.update(syncObservers);
      });
    });

    inject(DestroyRef).onDestroy(() => {
      this.stop?.();
      resize?.disconnect();
      mutations?.disconnect();
    });
  }

  /** Re-measures items and updates the fused surface immediately. */
  redraw(): void {
    this.update();
  }

  private resolveElements(): HTMLElement[] {
    const raw = this.items();
    if (typeof raw === 'string') {
      const parent = this.host.parentElement;
      if (!parent || !raw.trim()) return [];
      return [...parent.querySelectorAll<HTMLElement>(raw)].filter((el) => !this.host.contains(el));
    }
    return raw.map(unwrap).filter((el): el is HTMLElement => !!el && el.isConnected);
  }

  private step(now: number): boolean {
    const spans: Span[] = [];
    let active = false;
    for (const [el, print] of this.prints) {
      print.spans(now, spans);
      if (print.settled(now)) {
        if (print.leaving) this.prints.delete(el);
      } else {
        active = true;
      }
    }
    this.boxes = runs(spans, this.vertical);
    return active;
  }

  private update(onElements?: (els: readonly HTMLElement[]) => void): void {
    const els = this.resolveElements();
    onElements?.(els);

    const hostCs = getComputedStyle(this.host);
    const [W, H] = layoutSize(this.host, hostCs);
    if (!W || !H) return;

    const frame = this.host.getBoundingClientRect();
    const k = frame.width / W || 1;
    const [hx, hy] = ownOffset(hostCs, W, H);
    const frameLeft = frame.left - hx * k;
    const frameTop = frame.top - hy * k;
    const rawRadius = hostCs.getPropertyValue('--fuse-radius').trim();
    const edgeInset = Math.max(0, parseFloat(hostCs.getPropertyValue('--fuse-inset')) || 0);
    const maxGap = this.maxGap();
    const origin = this.origin();
    const showSeam = this.seam();

    const rawBoxes = els.map((el) => {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      // A pushed item is scaled about its centre: measure it at rest, around the same centre.
      const [sx, sy] = ownScale(cs);
      const w = r.width / k / sx;
      const h = r.height / k / sy;
      const [ex, ey] = ownOffset(cs, w, h);
      const x = (r.left + r.width / 2 - frameLeft) / k - w / 2 - this.host.clientLeft - ex;
      const y = (r.top + r.height / 2 - frameTop) / k - h / 2 - this.host.clientTop - ey;
      const radius = rawRadius
        ? resolvePx(rawRadius, Math.min(w, h))
        : resolvePx(cs.borderTopLeftRadius.split(' ')[0], Math.min(w, h));
      return { el, x, y, w, h, radius };
    });

    const vertical = this.detectVertical(rawBoxes);
    const onInput = this.on();
    const slots: Slot[] = rawBoxes.map((b, i) => {
      const [start, size, cross, crossSize] = vertical ? [b.y, b.h, b.x, b.w] : [b.x, b.w, b.y, b.h];
      const on = onInput === null ? true : typeof onInput === 'string' ? b.el.matches(onInput) : Boolean(onInput[i]);
      return { el: b.el, start, end: start + size, cross, crossSize, radius: b.radius, on };
    });

    if (
      this.initialized &&
      vertical === this.lastVertical &&
      edgeInset === this.lastEdgeInset &&
      showSeam === this.lastSeam &&
      maxGap === this.lastMaxGap &&
      sameSlots(slots, this.lastSlots)
    ) {
      return;
    }

    const lastIndex = new Map(this.lastSlots.map((s, i) => [s.el, i]));
    this.vertical = vertical;
    this.lastSlots = slots;
    this.lastVertical = vertical;
    this.lastEdgeInset = edgeInset;
    this.lastSeam = showSeam;
    this.lastMaxGap = maxGap;

    const n = slots.length;
    const joinable: boolean[] = Array.from({ length: Math.max(0, n - 1) }, (_, i) => {
      const a = slots[i];
      const b = slots[i + 1];
      const gap = b.start - a.end;
      return gap >= -1 && gap <= maxGap && crossOverlaps(a, b);
    });

    if (showSeam) {
      const nextSeams: Seam[] = [];
      for (let i = 0; i < n - 1; i++) {
        if (!joinable[i] || !slots[i].on || !slots[i + 1].on) continue;
        const a = slots[i];
        const b = slots[i + 1];
        const cross = Math.max(a.cross, b.cross);
        const crossSize = Math.max(0, Math.min(a.cross + a.crossSize, b.cross + b.crossSize) - cross);
        nextSeams.push({ pos: (a.end + b.start) / 2, cross, crossSize, vertical });
      }
      this.seams.set(nextSeams);
    } else if (this.seams().length) {
      this.seams.set([]);
    }

    const tStart = slots.map((s, i) => (i > 0 && joinable[i - 1] && slots[i - 1].on ? (slots[i - 1].end + s.start) / 2 : s.start));
    const tEnd = slots.map((s, i) => (i < n - 1 && joinable[i] && slots[i + 1].on ? (s.end + slots[i + 1].start) / 2 : s.end));
    const now = performance.now();

    if (!this.initialized) {
      this.initialized = true;
      for (let i = 0; i < n; i++) {
        const s = slots[i];
        const mid = (tStart[i] + tEnd[i]) / 2;
        this.prints.set(
          s.el,
          s.on ? new Footprint(s, tStart[i], mid, mid, tEnd[i], 0, true) : Footprint.folded(s, foldPoint(0, 0, 0, null, null, s, edgeInset, origin)),
        );
      }
      this.step(now);
      this.surface().redraw();
      return;
    }

    // A re-rendered list (new elements in the old places) takes over the footprints drawn there, so
    // it carries on from what is on screen instead of blooming again from nothing.
    const present = new Set(els);
    const orphans = [...this.prints].filter(([el, p]) => !present.has(el) && !p.leaving);
    for (const s of slots) {
      if (this.prints.has(s.el)) continue;
      const at = orphans.findIndex(([, p]) => covers(p.slot, s));
      if (at < 0) continue;
      const [[old, print]] = orphans.splice(at, 1);
      this.prints.delete(old);
      this.prints.set(s.el, print);
    }

    const ms = this.motion.ms(this.duration());
    const wasOn = slots.map((s) => this.prints.get(s.el)?.wasOn ?? false);

    // 1. Runs turning on grow out of the neighbours already on (from where they are drawn now).
    for (const [i, j] of changedRuns(slots, joinable, (k) => slots[k].on && !wasOn[k])) {
      const left = i > 0 && joinable[i - 1] && slots[i - 1].on && wasOn[i - 1] ? (this.prints.get(slots[i - 1].el)?.bEnd.at(now) ?? slots[i - 1].end) : null;
      const right = j < n - 1 && joinable[j] && slots[j + 1].on && wasOn[j + 1] ? (this.prints.get(slots[j + 1].el)?.aStart.at(now) ?? slots[j + 1].start) : null;
      const run = { ...slots[i], end: slots[j].end };
      for (let k = i; k <= j; k++) {
        const s = slots[k];
        const from = foldPoint(k, i, j, left, right, run, edgeInset, origin);
        let print = this.prints.get(s.el);
        if (!print) this.prints.set(s.el, (print = Footprint.folded(s, from)));
        else if (print.isInvisible(now)) print.fold(from, 0, now);
        const tMid = (tStart[k] + tEnd[k]) / 2;
        print.slot = s;
        print.wasOn = true;
        print.leaving = false;
        print.to(tStart[k], tMid, tMid, tEnd[k], 0, ms, now);
      }
    }

    // 2. Runs turning off fold back into the neighbours that stay on.
    for (const [i, j] of changedRuns(slots, joinable, (k) => !slots[k].on && wasOn[k])) {
      const left = i > 0 && joinable[i - 1] && slots[i - 1].on ? slots[i - 1].end : null;
      const right = j < n - 1 && joinable[j] && slots[j + 1].on ? slots[j + 1].start : null;
      const run = { ...slots[i], end: slots[j].end };
      for (let k = i; k <= j; k++) {
        const print = this.prints.get(slots[k].el);
        if (!print) continue;
        print.slot = slots[k];
        print.wasOn = false;
        print.leaving = false;
        print.fold(foldPoint(k, i, j, left, right, run, edgeInset, origin), ms, now);
      }
    }

    // 3. Items staying ON or staying OFF.
    for (let i = 0; i < n; i++) {
      const s = slots[i];
      if (s.on && wasOn[i]) {
        const print = this.prints.get(s.el)!;
        const tMid = (tStart[i] + tEnd[i]) / 2;
        const neighbourChanged =
          (i > 0 && joinable[i - 1] && slots[i - 1].on !== wasOn[i - 1]) ||
          (i < n - 1 && joinable[i] && slots[i + 1].on !== wasOn[i + 1]);
        // State changes and reorders (a sorted table) spring; pure layout resizes follow immediately.
        const moved = lastIndex.has(s.el) && lastIndex.get(s.el) !== i;
        const dur = neighbourChanged || moved || !print.settled(now) ? ms : 0;
        print.slot = s;
        print.leaving = false;
        print.to(tStart[i], tMid, tMid, tEnd[i], 0, dur, now);
      } else if (!s.on && !wasOn[i]) {
        const print = this.prints.get(s.el);
        if (print) print.slot = s;
        else this.prints.set(s.el, Footprint.folded(s, foldPoint(0, 0, 0, null, null, s, edgeInset, origin)));
      }
    }

    // 4. Items removed from DOM.
    for (const [el, print] of this.prints) {
      if (present.has(el)) continue;
      const old = print.slot;
      const overlapped = slots.some((s) => covers(old, s));
      if (overlapped || ms <= 0 || (!print.wasOn && !print.leaving)) {
        this.prints.delete(el);
        continue;
      }
      if (!print.leaving) {
        print.leaving = true;
        print.wasOn = false;
        const left = slots.find((s) => s.on && crossOverlaps(s, old) && old.start - s.end >= -1 && old.start - s.end <= maxGap);
        const right = slots.find((s) => s.on && crossOverlaps(s, old) && s.start - old.end >= -1 && s.start - old.end <= maxGap);
        print.fold(foldPoint(0, 0, 0, left?.end ?? null, right?.start ?? null, old, edgeInset, origin), ms, now);
      }
    }

    if (this.running) return;
    if ([...this.prints.values()].some((p) => !p.settled(now))) {
      this.running = true;
      this.stop = this.animator.drive(
        (t) => (this.running = this.step(t)),
        () => [this.surface()],
      );
    } else {
      this.step(now);
      this.surface().redraw();
    }
  }

  private detectVertical(boxes: readonly { x: number; y: number; w: number; h: number }[]): boolean {
    const mode = this.orientation();
    if (mode === 'vertical') return true;
    if (mode === 'horizontal') return false;
    if (boxes.length >= 2) {
      const cx = boxes.map((b) => b.x + b.w / 2);
      const cy = boxes.map((b) => b.y + b.h / 2);
      return Math.max(...cy) - Math.min(...cy) > Math.max(...cx) - Math.min(...cx);
    }
    const parent = this.host.parentElement;
    if (!parent) return false;
    if (parent.getAttribute('data-orientation') === 'vertical') return true;
    return getComputedStyle(parent).flexDirection.startsWith('column');
  }
}
