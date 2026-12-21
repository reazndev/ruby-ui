import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

import {
  crossOverlaps,
  type FoldOrigin,
  type Footprint,
  initializePrints,
  runs,
  sameSlots,
  type Slot,
  type Span,
  updatePrints,
} from './footprints';
import { RUBY_DURATION, RubyMotion } from '../motion/motion';
import { nonZeroOr } from '../numeric';
import { RubyShapeAnimator } from '../shape/animator';
import { layoutSize } from '../shape/box';
import { groupShape } from '../shape/joins';
import { type ShapeBox, type ShapeKind } from '../shape/kinds';
import { type RubyPaint } from '../shape/layer';
import { RubyShape } from '../shape/shape';

/** Paint presets for a fused surface: any +1 layer paint, `well` (−1), `tint` (`--selected-fill`), or `none` for CSS. */
export type RubyFusePaint = RubyPaint | 'well' | 'tint' | 'none';

/** Where a run with no neighbours on grows from: its own centre, or its leading edge like a meter. */
export type RubyFuseOrigin = 'centre' | 'start';

/** Axis along which items fuse; `auto` infers row or column from the items' positions. */
export type RubyFuseOrientation = 'auto' | 'horizontal' | 'vertical';

type ElementInput = HTMLElement | ElementRef<HTMLElement> | null | undefined;

/** Transient interaction attributes ignored by the selector observer unless the selector mentions them. */
const TRANSIENT_ATTRS = new Set([
  'data-hover',
  'data-hot',
  'data-press',
  'data-focus-visible',
  'tabindex',
  'style',
]);

interface Seam {
  readonly pos: number;
  readonly cross: number;
  readonly crossSize: number;
  readonly vertical: boolean;
}

const unwrap = (t: ElementInput): HTMLElement | null =>
  t instanceof ElementRef ? t.nativeElement : (t ?? null);

const resolvePx = (value: string | undefined, size: number): number => {
  if (value === undefined || value === '') {
    return 0;
  }
  if (value.endsWith('%')) {
    return (parseFloat(value) / 100) * size;
  }
  return nonZeroOr(parseFloat(value), 0);
};

/** An element's own `scale` per axis: the push-in of motion rule 6, or 1 at rest. */
function ownScale(cs: CSSStyleDeclaration): [number, number] {
  if (cs.scale === '' || cs.scale === 'none') {
    return [1, 1];
  }
  const [sx, sy = sx] = cs.scale.split(' ').map((v) => nonZeroOr(parseFloat(v), 1));
  return [sx, sy];
}

/** Extracts an element's own CSS translation (from `transform` and `translate`), in layout px. */
function ownOffset(cs: CSSStyleDeclaration, w: number, h: number): [number, number] {
  let x = 0;
  let y = 0;
  if (Boolean(cs.transform) && cs.transform !== 'none') {
    const m = new DOMMatrixReadOnly(cs.transform);
    x += m.m41;
    y += m.m42;
  }
  if (Boolean(cs.translate) && cs.translate !== 'none') {
    const parts = cs.translate.split(' ');
    x += resolvePx(parts[0], w);
    y += resolvePx(parts[1], h);
  }
  return [x, y];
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
      [attr.data-paint]="paintAttr()"
    ></span>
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
    if (p === 'tint' || p === 'none') {
      return null;
    }
    if (p === 'well') {
      return -1;
    }
    return 1;
  });
  protected readonly paintAttr = computed(() => {
    const p = this.paint();
    return p === 'tint' || p === 'none' || p === 'well' ? null : p;
  });

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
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

  constructor() {
    let resize: ResizeObserver | null = null;
    let mutations: MutationObserver | null = null;
    const observed = new Set<HTMLElement>();
    let mounted = false;

    const syncObservers = (els: readonly HTMLElement[]) => {
      if (!resize) {
        return;
      }
      const keep = new Set<HTMLElement>([this.host, ...els]);
      observed.forEach((el) => {
        if (keep.has(el)) {
          return;
        }
        resize!.unobserve(el);
        observed.delete(el);
      });
      keep.forEach((el) => {
        if (observed.has(el)) {
          return;
        }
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
      if (!mounted || !parent || (typeof itemsInput !== 'string' && typeof onInput !== 'string')) {
        return;
      }
      const watchAttrs = typeof onInput === 'string';
      const watchChildren = typeof itemsInput === 'string';
      const selectorText = `${typeof itemsInput === 'string' ? itemsInput : ''} ${typeof onInput === 'string' ? onInput : ''}`;
      mutations = new MutationObserver((records) => {
        const relevant = records.some((r) => {
          // Shape surfaces inside the items rewrite their paths on every redraw; that never
          // changes which items exist or are on.
          if (this.host.contains(r.target) || r.target instanceof SVGElement) {
            return false;
          }
          if (r.type === 'childList') {
            return watchChildren;
          }
          if (r.type === 'attributes') {
            if (!watchAttrs) {
              return false;
            }
            const attr = r.attributeName;
            return (
              attr === null ||
              attr === '' ||
              !TRANSIENT_ATTRS.has(attr) ||
              selectorText.includes(attr)
            );
          }
          return false;
        });
        if (relevant) {
          this.update(syncObservers);
        }
      });
      mutations.observe(parent, {
        subtree: true,
        childList: watchChildren,
        attributes: watchAttrs,
      });
    };

    this.animator.beforeRedraw(() => (mounted ? this.measureUpdate() : null));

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
        if (!mounted) {
          return;
        }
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

  protected readonly kind: ShapeKind = (ctx) =>
    this.boxes.length > 0 ? groupShape({ ...ctx, targets: this.boxes }) : null;

  /** Re-measures items and updates the fused surface immediately. */
  redraw(): void {
    this.update();
  }

  private resolveElements(): HTMLElement[] {
    const raw = this.items();
    if (typeof raw === 'string') {
      const parent = this.host.parentElement;
      if (!parent || raw.trim() === '') {
        return [];
      }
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
        if (print.leaving) {
          this.prints.delete(el);
        }
      } else {
        active = true;
      }
    }
    this.boxes = runs(spans, this.vertical);
    return active;
  }

  private measureSlots(els: readonly HTMLElement[]) {
    const hostCs = getComputedStyle(this.host);
    const [W, H] = layoutSize(this.host, hostCs);
    if (W === 0 || H === 0) {
      return;
    }

    const frame = this.host.getBoundingClientRect();
    const k = nonZeroOr(frame.width / W, 1);
    const [hx, hy] = ownOffset(hostCs, W, H);
    const frameLeft = frame.left - hx * k;
    const frameTop = frame.top - hy * k;
    const rawRadius = hostCs.getPropertyValue('--fuse-radius').trim();
    const edgeInset = Math.max(
      0,
      nonZeroOr(parseFloat(hostCs.getPropertyValue('--fuse-inset')), 0),
    );
    const maxGap = this.maxGap();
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
      const radius =
        rawRadius !== ''
          ? resolvePx(rawRadius, Math.min(w, h))
          : resolvePx(cs.borderTopLeftRadius.split(' ')[0], Math.min(w, h));
      return { el, x, y, w, h, radius };
    });

    const vertical = this.detectVertical(rawBoxes);
    const rtl = !vertical && hostCs.direction === 'rtl';
    const origin: FoldOrigin = rtl && this.origin() === 'start' ? 'end' : this.origin();
    const onInput = this.on();
    const slots: Slot[] = rawBoxes.map((b, i) => {
      const [start, size, cross, crossSize] = vertical
        ? [b.y, b.h, b.x, b.w]
        : [b.x, b.w, b.y, b.h];
      let on = true;
      if (typeof onInput === 'string') {
        on = b.el.matches(onInput);
      } else if (onInput !== null) {
        on = Boolean(onInput[i]);
      }
      return { el: b.el, start, end: start + size, cross, crossSize, radius: b.radius, on };
    });
    // Neighbours are joined from left to right, whichever way the items read.
    if (rtl) {
      slots.reverse();
    }

    return { slots, vertical, edgeInset, showSeam, maxGap, origin };
  }

  private updateSeams(
    slots: readonly Slot[],
    joinable: readonly boolean[],
    vertical: boolean,
    showSeam: boolean,
  ): void {
    const n = slots.length;
    if (showSeam) {
      const nextSeams: Seam[] = [];
      for (let i = 0; i < n - 1; i++) {
        if (!joinable[i] || !slots[i].on || !slots[i + 1].on) {
          continue;
        }
        const a = slots[i];
        const b = slots[i + 1];
        const cross = Math.max(a.cross, b.cross);
        const crossSize = Math.max(
          0,
          Math.min(a.cross + a.crossSize, b.cross + b.crossSize) - cross,
        );
        nextSeams.push({ pos: (a.end + b.start) / 2, cross, crossSize, vertical });
      }
      this.seams.set(nextSeams);
    } else if (this.seams().length > 0) {
      this.seams.set([]);
    }
  }

  private update(onElements?: (els: readonly HTMLElement[]) => void): void {
    this.measureUpdate(onElements)?.();
  }

  private measureUpdate(onElements?: (els: readonly HTMLElement[]) => void): (() => void) | null {
    const els = this.resolveElements();
    onElements?.(els);

    const measured = this.measureSlots(els);
    if (!measured) {
      return null;
    }
    const { slots, vertical, edgeInset, showSeam, maxGap } = measured;
    if (
      this.initialized &&
      vertical === this.lastVertical &&
      edgeInset === this.lastEdgeInset &&
      showSeam === this.lastSeam &&
      maxGap === this.lastMaxGap &&
      sameSlots(slots, this.lastSlots)
    ) {
      return null;
    }

    return () => this.applySlots(measured);
  }

  private applySlots(measured: NonNullable<ReturnType<RubyFuse['measureSlots']>>): void {
    const { slots, vertical, edgeInset, showSeam, maxGap, origin } = measured;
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

    this.updateSeams(slots, joinable, vertical, showSeam);
    const tStart = slots.map((s, i) =>
      i > 0 && joinable[i - 1] && slots[i - 1].on ? (slots[i - 1].end + s.start) / 2 : s.start,
    );
    const tEnd = slots.map((s, i) =>
      i < n - 1 && joinable[i] && slots[i + 1].on ? (s.end + slots[i + 1].start) / 2 : s.end,
    );
    const now = performance.now();
    const targets = { slots, tStart, tEnd, edgeInset, origin };

    if (!this.initialized) {
      this.initialized = true;
      initializePrints(this.prints, targets);
      this.step(now);
      this.surface().redraw();
      return;
    }

    updatePrints(this.prints, {
      ...targets,
      joinable,
      maxGap,
      now,
      lastIndex,
      ms: this.motion.ms(this.duration()),
    });

    if (this.running) {
      return;
    }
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

  private detectVertical(
    boxes: ReadonlyArray<{ x: number; y: number; w: number; h: number }>,
  ): boolean {
    const mode = this.orientation();
    if (mode === 'vertical') {
      return true;
    }
    if (mode === 'horizontal') {
      return false;
    }
    if (boxes.length >= 2) {
      const cx = boxes.map((b) => b.x + b.w / 2);
      const cy = boxes.map((b) => b.y + b.h / 2);
      return Math.max(...cy) - Math.min(...cy) > Math.max(...cx) - Math.min(...cx);
    }
    const parent = this.host.parentElement;
    if (!parent) {
      return false;
    }
    if (parent.getAttribute('data-orientation') === 'vertical') {
      return true;
    }
    return getComputedStyle(parent).flexDirection.startsWith('column');
  }
}
