import { DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { RU_BOUNCE, RU_DURATION, RuMotion, RuSpring } from '../foundations/motion/motion';
import { RuShapeAnimator } from '../foundations/shape/animator';
import { groupShape } from '../foundations/shape/joins';
import { ShapeBox, ShapeKind } from '../foundations/shape/kinds';
import { RuShape } from '../foundations/shape/shape';

/** Items the fused surface paints. Disabled ones keep their own faded paint and end a run. */
const RU_FUSED_ITEM = "[data-layer='1'][data-paint='control']:not([data-disabled])";

/** A footprint thinner than this draws nothing: a shrinking one ends, a growing one starts, as nothing. */
const MIN_SIZE = 0.5;

/** Items closer than this along the bar touch, so a footprint can grow out of its neighbour. */
const TOUCH = 1;

/** An item's place in the bar, in the bar's padding box, along its axis (`start`, `end`) and across it. */
interface Slot {
  el: HTMLElement;
  start: number;
  end: number;
  cross: number;
  crossSize: number;
  radius: number;
  raised: boolean;
}

/** A stretch of the fused surface along the bar's axis. */
type Span = Pick<Slot, 'start' | 'end' | 'cross' | 'crossSize' | 'radius'>;

/** Where an item paints on the fused surface: its ends spring along the bar's axis. */
class Footprint {
  readonly start: RuSpring;
  readonly end: RuSpring;
  constructor(
    public slot: Slot,
    start: number,
    end: number,
  ) {
    this.start = new RuSpring(start, RU_BOUNCE.calm);
    this.end = new RuSpring(end, RU_BOUNCE.calm);
  }

  settled(now: number): boolean {
    return this.start.settled(now) && this.end.settled(now);
  }

  span(now: number): Span {
    const { cross, crossSize, radius } = this.slot;
    return { start: this.start.at(now), end: this.end.at(now), cross, crossSize, radius };
  }
}

const sameRow = (a: Span, b: Span) => Math.abs(b.start - a.end) < MIN_SIZE && Math.abs(a.cross - b.cross) < MIN_SIZE && Math.abs(a.crossSize - b.crossSize) < MIN_SIZE;

/**
 * Touching spans of one height become one box before the group shape sees them. Given as separate
 * boxes, a short growing span would share its edge with the join, and its far corners would lose
 * their radius while it is small.
 */
function runs(spans: Span[], vertical: boolean): ShapeBox[] {
  return spans
    .filter((s) => s.end - s.start > MIN_SIZE)
    .sort((a, b) => a.start - b.start)
    .reduce<Span[]>((acc, s) => {
      const last = acc[acc.length - 1];
      if (last && sameRow(last, s)) acc[acc.length - 1] = { ...last, end: Math.max(last.end, s.end) };
      else acc.push({ ...s });
      return acc;
    }, [])
    .map(({ start, end, cross, crossSize, radius }) => {
      const r = Math.max(0, Math.min(radius, (end - start) / 2, crossSize / 2));
      return vertical
        ? { x: cross, y: start, width: crossSize, height: end - start, radius: r }
        : { x: start, y: cross, width: end - start, height: crossSize, radius: r };
    });
}

/**
 * Measures an item in the bar's padding box, without its own transform (the hover sink, the press),
 * and unscaled by any transform on the bar. Fractional, unlike offsetLeft, so items that touch in
 * layout touch here too.
 */
function slotOf(el: HTMLElement, bar: HTMLElement, frame: DOMRect, k: number, vertical: boolean): Slot {
  const cs = getComputedStyle(el);
  const own = cs.transform === 'none' ? null : new DOMMatrixReadOnly(cs.transform);
  const r = el.getBoundingClientRect();
  const x = (r.left - frame.left) / k - bar.clientLeft - (own?.m41 ?? 0);
  const y = (r.top - frame.top) / k - bar.clientTop - (own?.m42 ?? 0);
  const [w, h] = [r.width / k, r.height / k];
  const [start, size, cross, crossSize] = vertical ? [y, h, x, w] : [x, w, y, h];
  const css = cs.borderTopLeftRadius.split(' ')[0];
  const radius = css.endsWith('%') ? (parseFloat(css) / 100) * Math.min(size, crossSize) : parseFloat(css) || 0;
  return { el, start, end: start + size, cross, crossSize, radius, raised: el.matches(RU_FUSED_ITEM) };
}

const touch = (a: Slot | undefined, b: Slot | undefined) => !!a && !!b && Math.abs(a.end - b.start) < TOUCH;

/**
 * Raised neighbours in a bar fuse into one surface: the foundation group shape, drawn from the
 * items' footprints by the shape returned here. A footprint grows out of the raised neighbour it
 * joins, or out of its own centre when it stands alone, and shrinks back the same way, so runs
 * stretch and split on the spring while the corners at a closing gap square off. Footprints sit in
 * the items' layout boxes, so the hover sink and press of an item never move the surface. A
 * separator or any gap between items ends a run.
 *
 * `items` are the bar's items in order; `fuse` is the RuShape that draws the surface.
 */
export function injectToolbarFuse(items: string, fuse: () => RuShape): ShapeKind {
  const host: HTMLElement = inject(ElementRef).nativeElement;
  const animator = inject(RuShapeAnimator);
  const motion = inject(RuMotion);
  const prints = new Map<HTMLElement, Footprint>();
  let boxes: ShapeBox[] = [];
  let vertical = false;
  let running = false;
  let stop: (() => void) | undefined;

  const step = (now: number) => {
    boxes = runs([...prints.values()].map((p) => p.span(now)), vertical);
    return [...prints.values()].some((p) => !p.settled(now));
  };

  const update = () => {
    vertical = host.getAttribute('data-orientation') === 'vertical';
    const frame = host.getBoundingClientRect();
    const k = frame.width / host.offsetWidth || 1;
    const slots = [...host.querySelectorAll<HTMLElement>(items)].map((el) => slotOf(el, host, frame, k, vertical));
    const now = performance.now();
    const ms = motion.ms(RU_DURATION.move);
    slots.forEach((slot, i) => {
      const prev = slots[i - 1];
      const next = slots[i + 1];
      const anchor = prev?.raised && touch(prev, slot) ? slot.start : next?.raised && touch(slot, next) ? slot.end : (slot.start + slot.end) / 2;
      const [start, end] = slot.raised ? [slot.start, slot.end] : [anchor, anchor];
      const print = prints.get(slot.el);
      if (!print) {
        prints.set(slot.el, new Footprint(slot, start, end));
        return;
      }
      // Only a change of state springs; a layout change (a resize, a label that grew) follows at once.
      const duration = print.slot.raised !== slot.raised || !print.settled(now) ? ms : 0;
      print.start.to(start, duration, now);
      print.end.to(end, duration, now);
      print.slot = slot;
    });
    const present = new Set(slots.map((s) => s.el));
    [...prints.keys()].filter((el) => !present.has(el)).forEach((el) => prints.delete(el));
    if (running) return;
    // The first step runs inside drive(), so the flag, not `stop`, says whether a loop is live.
    running = true;
    stop = animator.drive(
      (t) => (running = step(t)),
      () => [fuse()],
    );
  };

  const destroyRef = inject(DestroyRef);
  afterNextRender(() => {
    const mutations = new MutationObserver(update);
    mutations.observe(host, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-layer', 'data-paint', 'data-disabled'] });
    const resize = new ResizeObserver(update);
    resize.observe(host);
    update();
    destroyRef.onDestroy(() => {
      stop?.();
      mutations.disconnect();
      resize.disconnect();
    });
  });

  return (ctx) => (boxes.length ? groupShape({ ...ctx, targets: boxes }) : null);
}
