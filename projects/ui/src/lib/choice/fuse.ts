import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  viewChildren,
} from '@angular/core';
import { groupShape } from '../foundations/shape/joins';
import { ShapeKind } from '../foundations/shape/kinds';
import { RuLayer, RuPaint } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';

interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/**
 * One slot per item. An item that is on covers its own box plus half the gap to each neighbour
 * that is also on, so a run of neighbours touches and merges into one outline. An item that is off
 * collapses to a point at its centre, so it grows out of (or shrinks into) its own middle.
 */
function fuseSlots(boxes: readonly Box[], on: readonly boolean[]): Box[] {
  if (boxes.length !== on.length) return [];
  const cx = boxes.map((b) => b.x + b.w / 2);
  const cy = boxes.map((b) => b.y + b.h / 2);
  const row = Math.max(...cx) - Math.min(...cx) >= Math.max(...cy) - Math.min(...cy);
  const [pos, size] = row ? (['x', 'w'] as const) : (['y', 'h'] as const);
  const half = (a: Box, b: Box) => Math.max(0, b[pos] - (a[pos] + a[size])) / 2;
  return boxes.map((b, i) => {
    if (!on[i]) return { x: cx[i], y: cy[i], w: 0, h: 0 };
    const before = on[i - 1] ? half(boxes[i - 1], b) : 0;
    const after = on[i + 1] ? half(b, boxes[i + 1]) : 0;
    return { ...b, [pos]: b[pos] - before, [size]: b[size] + before + after };
  });
}

/** The engine's joined group over the slots that have grown; nothing when none have. */
const fusedShape: ShapeKind = (ctx) => {
  const targets = ctx.targets.filter((b) => b.width >= 1 && b.height >= 1);
  return targets.length ? groupShape({ ...ctx, targets }) : null;
};

/**
 * Fuses neighbouring items that are on into one raised surface: a run of picked toggles, the
 * filled pills of a rating, selected rows. Picking an item next to a run stretches the run over
 * it; dropping one splits the run, and the corners facing the opening gap round off on the same
 * spring (the engine's `groupShape`).
 *
 * Put it inside the positioned element that holds the items, and pass the items and which of them
 * are on, in order. It covers that element and draws under items that are positioned above it
 * (`position: relative; z-index: 1`), over items that are not:
 *
 *   <ru-fuse [items]="toggleEls()" [on]="picked()" />
 *   <ru-fuse [items]="pillEls()" [on]="filled()" paint="primary" />
 *
 * Rows or columns, whichever way the items spread. CSS: `--fuse-radius` (default `--r`) is the
 * corner radius, `--split-gap` (4px here) and `--join-radius` tune the engine's group.
 */
@Component({
  selector: 'ru-fuse',
  imports: [RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ru-fuse', 'aria-hidden': 'true', '[attr.data-ready]': 'ready() ? "" : null' },
  template: `
    <span class="surface" [ruShape]="kind" [ruShapeTargets]="targets()" ruLayer="1" [ruPaint]="paint()"></span>
    @for (slot of slots(); track $index) {
      <span #slot class="slot" [style.left.px]="slot.x" [style.top.px]="slot.y" [style.width.px]="slot.w" [style.height.px]="slot.h"></span>
    }
  `,
  styles: `
    :host,
    .surface {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    /* Parts keep round corners until they nearly touch, so a join reads as a merge, not a seam. */
    :host {
      --split-gap: 4px;
    }
    .surface:not([data-shaped]) {
      visibility: hidden;
    }
    .slot {
      position: absolute;
      border-radius: var(--fuse-radius, var(--r));
    }
    :host([data-ready]) .slot {
      transition-property: left, top, width, height;
      transition-duration: var(--t-move);
      transition-timing-function: var(--ease-spring);
    }
  `,
})
export class RuFuse {
  /** The items, in order along the row or column. */
  readonly items = input.required<readonly HTMLElement[]>();
  /** Which items are on, by index. */
  readonly on = input.required<readonly boolean[]>();
  readonly paint = input<RuPaint>('control');

  protected readonly kind = fusedShape;
  private readonly host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly boxes = signal<readonly Box[]>([]);
  protected readonly slots = computed(() => fuseSlots(this.boxes(), this.on()));
  private readonly slotRefs = viewChildren<ElementRef<HTMLElement>>('slot');
  protected readonly targets = computed(() => this.slotRefs().map((ref) => ref.nativeElement));
  protected readonly ready = signal(false);

  constructor() {
    let observer: ResizeObserver | null = null;
    const observed = new Set<HTMLElement>();
    afterRenderEffect(() => {
      const items = this.items();
      observer ??= new ResizeObserver(() => this.measure());
      observed.forEach((el) => items.includes(el) || (observer!.unobserve(el), observed.delete(el)));
      [this.host, ...items].forEach((el) => observed.has(el) || (observer!.observe(el), observed.add(el)));
      this.measure();
    });
    // Slots start where they belong; transitions begin after the first layout.
    afterNextRender(() => requestAnimationFrame(() => this.ready.set(true)));
    inject(DestroyRef).onDestroy(() => observer?.disconnect());
  }

  /** Item boxes in the host's frame. Offsets, not client rects, so hover and press nudges don't count. */
  private measure(): void {
    const { offsetLeft: left, offsetTop: top } = this.host;
    const boxes = this.items().map((el) => ({ x: el.offsetLeft - left, y: el.offsetTop - top, w: el.offsetWidth, h: el.offsetHeight }));
    const same = (a: Box, b: Box) => a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
    const current = this.boxes();
    if (boxes.length !== current.length || boxes.some((b, i) => !same(b, current[i]))) this.boxes.set(boxes);
  }
}
