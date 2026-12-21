import type { RubyFuseOrigin } from './fuse';
import { RubySpring } from '../motion/spring';
import type { ShapeBox } from '../shape/kinds';

/** A span thinner than this draws nothing: shrinking ends, and growing starts, as nothing. */
const MIN_SIZE = 0.5;

export interface Slot {
  readonly el: HTMLElement;
  readonly start: number;
  readonly end: number;
  readonly cross: number;
  readonly crossSize: number;
  readonly radius: number;
  readonly on: boolean;
}

export interface Span {
  start: number;
  end: number;
  cross: number;
  crossSize: number;
  radius: number;
}

/**
 * One item's animated footprint: two half-spans (`a` and `b`) plus a cross-axis inset.
 *
 * Keeping two halves lets a middle item leaving a run split symmetrically at its centre — each half
 * folding back into its surviving neighbour — while every other transition keeps both halves
 * touching so `runs()` merges them into one box.
 */
export class Footprint {
  static folded(slot: Slot, f: Fold): Footprint {
    return new Footprint(slot, f.a, f.a, f.b, f.b, f.inset, false);
  }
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
    this.aStart = new RubySpring(a0);
    this.aEnd = new RubySpring(a1);
    this.bStart = new RubySpring(b0);
    this.bEnd = new RubySpring(b1);
    this.crossInset = new RubySpring(inset);
    this.wasOn = wasOn;
  }

  fold(f: Fold, duration: number, now: number): void {
    this.to(f.a, f.a, f.b, f.b, f.inset, duration, now);
  }

  to(
    a0: number,
    a1: number,
    b0: number,
    b1: number,
    inset: number,
    duration: number,
    now: number,
  ): void {
    this.aStart.to(a0, duration, now);
    this.aEnd.to(a1, duration, now);
    this.bStart.to(b0, duration, now);
    this.bEnd.to(b1, duration, now);
    this.crossInset.to(inset, duration, now);
  }

  /** Follows a layout change without restarting the move under way. */
  aim(a0: number, a1: number, b0: number, b1: number): void {
    this.aStart.aim(a0);
    this.aEnd.aim(a1);
    this.bStart.aim(b0);
    this.bEnd.aim(b1);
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
    const cross =
      this.slot.crossSize - 2 * clamp(this.crossInset.at(now), 0, this.slot.crossSize / 2);
    if (cross <= MIN_SIZE) {
      return true;
    }
    return (
      this.aEnd.at(now) - this.aStart.at(now) <= MIN_SIZE &&
      this.bEnd.at(now) - this.bStart.at(now) <= MIN_SIZE
    );
  }

  spans(now: number, out: Span[]): void {
    const { cross, crossSize, radius } = this.slot;
    const inset = clamp(this.crossInset.at(now), 0, crossSize / 2);
    const size = crossSize - 2 * inset;
    if (size <= MIN_SIZE) {
      return;
    }
    const c = cross + inset;
    const a0 = this.aStart.at(now);
    const a1 = this.aEnd.at(now);
    if (a1 - a0 > MIN_SIZE) {
      out.push({ start: a0, end: a1, cross: c, crossSize: size, radius });
    }
    const b0 = this.bStart.at(now);
    const b1 = this.bEnd.at(now);
    if (b1 - b0 > MIN_SIZE) {
      out.push({ start: b0, end: b1, cross: c, crossSize: size, radius });
    }
  }
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** `RubyFuseOrigin` resolved against the reading direction: a right-to-left meter starts at its end. */
export type FoldOrigin = RubyFuseOrigin | 'end';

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
 * or `end` into that edge at full thickness.
 */
function foldPoint(
  k: number,
  i: number,
  j: number,
  left: number | null,
  right: number | null,
  run: Span,
  edgeInset: number,
  origin: FoldOrigin,
): Fold {
  const mid = (i + j) / 2;
  if (left !== null && right !== null) {
    if (k === mid) {
      return { a: left, b: right, inset: edgeInset };
    }
    const edge = k < mid ? left : right;
    return { a: edge, b: edge, inset: edgeInset };
  }
  const edge = left ?? right;
  if (edge !== null) {
    return { a: edge, b: edge, inset: edgeInset };
  }
  if (origin !== 'centre') {
    const lead = origin === 'start' ? run.start : run.end;
    return { a: lead, b: lead, inset: edgeInset };
  }
  const centre = (run.start + run.end) / 2;
  return { a: centre, b: centre, inset: run.crossSize / 2 };
}

export const crossOverlaps = (
  a: Pick<Slot, 'cross' | 'crossSize'>,
  b: Pick<Slot, 'cross' | 'crossSize'>,
): boolean => Math.min(a.cross + a.crossSize, b.cross + b.crossSize) > Math.max(a.cross, b.cross);

/** Whether two slots sit in the same place (more than a pixel of overlap on both axes). */
const covers = (a: Slot, b: Slot) =>
  b.start < a.end - 1 && b.end > a.start + 1 && crossOverlaps(a, b);

const sameCross = (a: Span, b: Span) =>
  Math.abs(a.cross - b.cross) < MIN_SIZE && Math.abs(a.crossSize - b.crossSize) < MIN_SIZE;

/**
 * Touching or overlapping spans with the same cross bounds merge into one box before `groupShape`
 * sees them. Given separately, a short growing span would share its edge with the join and its far
 * corners would pinch down to half its sliver width instead of keeping full pill corners.
 */
export function runs(spans: Span[], vertical: boolean): ShapeBox[] {
  return spans
    .sort((a, b) => (a.start === b.start ? a.end - b.end : a.start - b.start))
    .reduce<Span[]>((acc, s) => {
      const last = acc[acc.length - 1];
      if (Boolean(last) && sameCross(last, s) && s.start <= last.end + MIN_SIZE) {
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
function changedRuns(
  slots: readonly Slot[],
  joinable: readonly boolean[],
  changed: (k: number) => boolean,
): Array<[number, number]> {
  const runs: Array<[number, number]> = [];
  for (let i = 0; i < slots.length; i++) {
    if (!changed(i)) {
      continue;
    }
    let j = i;
    while (j + 1 < slots.length && joinable[j] && changed(j + 1)) {
      j++;
    }
    runs.push([i, j]);
    i = j;
  }
  return runs;
}

export function sameSlots(a: readonly Slot[], b: readonly Slot[]): boolean {
  if (a.length !== b.length) {
    return false;
  }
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

interface FuseTargets {
  readonly slots: readonly Slot[];
  readonly tStart: readonly number[];
  readonly tEnd: readonly number[];
  readonly edgeInset: number;
  readonly origin: FoldOrigin;
}

type Prints = Map<HTMLElement, Footprint>;

export function initializePrints(
  prints: Prints,
  { slots, tStart, tEnd, edgeInset, origin }: FuseTargets,
): void {
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    const mid = (tStart[i] + tEnd[i]) / 2;
    prints.set(
      s.el,
      s.on
        ? new Footprint(s, tStart[i], mid, mid, tEnd[i], 0, true)
        : Footprint.folded(s, foldPoint(0, 0, 0, null, null, s, edgeInset, origin)),
    );
  }
}

interface Transition extends FuseTargets {
  readonly joinable: readonly boolean[];
  readonly maxGap: number;
  readonly now: number;
  readonly ms: number;
  readonly lastIndex: ReadonlyMap<HTMLElement, number>;
}

export function updatePrints(prints: Prints, transition: Transition): void {
  const { slots } = transition;
  // A re-rendered list (new elements in the old places) takes over the footprints drawn there, so
  // it carries on from what is on screen instead of blooming again from nothing.
  const present = new Set(slots.map((s) => s.el));
  const orphans = [...prints].filter(([el, p]) => !present.has(el) && !p.leaving);
  for (const s of slots) {
    if (prints.has(s.el)) {
      continue;
    }
    const at = orphans.findIndex(([, p]) => covers(p.slot, s));
    if (at < 0) {
      continue;
    }
    const [[old, print]] = orphans.splice(at, 1);
    prints.delete(old);
    prints.set(s.el, print);
  }

  const wasOn = slots.map((s) => prints.get(s.el)?.wasOn ?? false);

  grow(prints, transition, wasOn);
  shrink(prints, transition, wasOn);
  retain(prints, transition, wasOn);
  remove(prints, transition, present);
}

function neighbour(i: number, edge: number, { slots, joinable }: Transition): Slot | undefined {
  return joinable[edge] && slots[i].on ? slots[i] : undefined;
}

function growthEdges(
  i: number,
  j: number,
  prints: Prints,
  transition: Transition,
  wasOn: readonly boolean[],
) {
  const { now } = transition;
  const prev = neighbour(i - 1, i - 1, transition);
  const next = neighbour(j + 1, j, transition);
  const left = prev && wasOn[i - 1] ? (prints.get(prev.el)?.bEnd.at(now) ?? prev.end) : null;
  const right = next && wasOn[j + 1] ? (prints.get(next.el)?.aStart.at(now) ?? next.start) : null;
  return { left, right };
}

function grow(prints: Prints, transition: Transition, wasOn: readonly boolean[]): void {
  const { slots, joinable, now, ms, tStart, tEnd, edgeInset, origin } = transition;
  // 1. Runs turning on grow out of the neighbours already on (from where they are drawn now).
  for (const [i, j] of changedRuns(slots, joinable, (k) => slots[k].on && !wasOn[k])) {
    const { left, right } = growthEdges(i, j, prints, transition, wasOn);
    const run = { ...slots[i], end: slots[j].end };
    for (let k = i; k <= j; k++) {
      const s = slots[k];
      const from = foldPoint(k, i, j, left, right, run, edgeInset, origin);
      let print = prints.get(s.el);
      if (!print) {
        prints.set(s.el, (print = Footprint.folded(s, from)));
      } else if (print.isInvisible(now)) {
        print.fold(from, 0, now);
      }
      const tMid = (tStart[k] + tEnd[k]) / 2;
      print.slot = s;
      print.wasOn = true;
      print.leaving = false;
      print.to(tStart[k], tMid, tMid, tEnd[k], 0, ms, now);
    }
  }
}

function shrink(prints: Prints, transition: Transition, wasOn: readonly boolean[]): void {
  const { slots, joinable, now, ms, edgeInset, origin } = transition;
  // 2. Runs turning off fold back into the neighbours that stay on.
  for (const [i, j] of changedRuns(slots, joinable, (k) => !slots[k].on && wasOn[k])) {
    const left = neighbour(i - 1, i - 1, transition)?.end ?? null;
    const right = neighbour(j + 1, j, transition)?.start ?? null;
    const run = { ...slots[i], end: slots[j].end };
    for (let k = i; k <= j; k++) {
      const print = prints.get(slots[k].el);
      if (!print) {
        continue;
      }
      print.slot = slots[k];
      print.wasOn = false;
      print.leaving = false;
      print.fold(foldPoint(k, i, j, left, right, run, edgeInset, origin), ms, now);
    }
  }
}

/**
 * State changes and reorders (a sorted table) spring. A pure layout resize is followed as it comes,
 * also during a move: restarting it on every frame of the resize would leave the surface behind.
 */
function springs(i: number, transition: Transition, wasOn: readonly boolean[]): boolean {
  const { slots, joinable, lastIndex } = transition;
  const before = lastIndex.get(slots[i].el);
  return (
    (i > 0 && joinable[i - 1] && slots[i - 1].on !== wasOn[i - 1]) ||
    (i < slots.length - 1 && joinable[i] && slots[i + 1].on !== wasOn[i + 1]) ||
    (before !== undefined && before !== i)
  );
}

function retain(prints: Prints, transition: Transition, wasOn: readonly boolean[]): void {
  const { slots, tStart, tEnd, now, ms, edgeInset, origin } = transition;
  const n = slots.length;
  // 3. Items staying ON or staying OFF.
  for (let i = 0; i < n; i++) {
    const s = slots[i];
    if (s.on && wasOn[i]) {
      const print = prints.get(s.el)!;
      const tMid = (tStart[i] + tEnd[i]) / 2;
      print.slot = s;
      print.leaving = false;
      if (springs(i, transition, wasOn)) {
        print.to(tStart[i], tMid, tMid, tEnd[i], 0, ms, now);
      } else {
        print.aim(tStart[i], tMid, tMid, tEnd[i]);
      }
    } else if (!s.on && !wasOn[i]) {
      const print = prints.get(s.el);
      if (print) {
        print.slot = s;
      } else {
        prints.set(s.el, Footprint.folded(s, foldPoint(0, 0, 0, null, null, s, edgeInset, origin)));
      }
    }
  }
}

function remove(prints: Prints, transition: Transition, present: ReadonlySet<HTMLElement>): void {
  const { slots, now, ms, edgeInset, origin, maxGap } = transition;
  // 4. Items removed from DOM.
  for (const [el, print] of prints) {
    if (present.has(el)) {
      continue;
    }
    const old = print.slot;
    const overlapped = slots.some((s) => covers(old, s));
    if (overlapped || ms <= 0 || (!print.wasOn && !print.leaving)) {
      prints.delete(el);
      continue;
    }
    if (!print.leaving) {
      print.leaving = true;
      print.wasOn = false;
      const left = slots.find(
        (s) =>
          s.on && crossOverlaps(s, old) && old.start - s.end >= -1 && old.start - s.end <= maxGap,
      );
      const right = slots.find(
        (s) =>
          s.on && crossOverlaps(s, old) && s.start - old.end >= -1 && s.start - old.end <= maxGap,
      );
      print.fold(
        foldPoint(0, 0, 0, left?.end ?? null, right?.start ?? null, old, edgeInset, origin),
        ms,
        now,
      );
    }
  }
}
