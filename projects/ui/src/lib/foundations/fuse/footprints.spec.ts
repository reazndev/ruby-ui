import { expect, it } from 'vitest';

import {
  type FoldOrigin,
  type Footprint,
  initializePrints,
  type Slot,
  type Span,
  updatePrints,
} from './footprints';

const slot = (el: HTMLElement, start: number, end: number, on: boolean): Slot => ({
  el,
  start,
  end,
  cross: 0,
  crossSize: 30,
  radius: 15,
  on,
});

it('lands a move on time while the items under it keep resizing', () => {
  const prints = new Map<HTMLElement, Footprint>();
  const [a, b] = [document.createElement('i'), document.createElement('i')];
  const lastIndex = new Map([a, b].map((el, i) => [el, i]));
  const targets = (slots: Slot[]) => ({
    slots,
    tStart: slots.map((s) => s.start),
    tEnd: slots.map((s) => s.end),
    edgeInset: 0,
    origin: 'centre' as const,
  });
  const update = (width: number, now: number) =>
    updatePrints(prints, {
      ...targets([slot(a, 0, width, true), slot(b, width, width + 60, true)]),
      joinable: [true],
      maxGap: Infinity,
      now,
      ms: 200,
      lastIndex,
    });

  initializePrints(prints, targets([slot(a, 0, 60, true), slot(b, 60, 120, false)]));
  update(60, 0);
  // The first item widens on every frame of the move, and after it.
  for (let now = 16; now <= 320; now += 16) {
    update(60 + now, now);
  }

  const print = prints.get(b)!;
  expect(print.settled(200)).toBe(true);
  expect(print.bEnd.at(320)).toBe(60 + 320 + 60);
});

it.each<[FoldOrigin, 'start' | 'end', number]>([
  ['start', 'start', 10],
  ['end', 'end', 30],
])('grows a lone item out of its %s edge', (origin, edge, position) => {
  const el = document.createElement('i');
  const prints = new Map<HTMLElement, Footprint>();
  const base = { tStart: [10], tEnd: [30], edgeInset: 0, origin };
  initializePrints(prints, { ...base, slots: [slot(el, 10, 30, false)] });
  updatePrints(prints, {
    ...base,
    slots: [slot(el, 10, 30, true)],
    joinable: [],
    maxGap: Infinity,
    now: 0,
    ms: 200,
    lastIndex: new Map([[el, 0]]),
  });

  const spans: Span[] = [];
  prints.get(el)!.spans(20, spans);
  const drawn = {
    start: Math.min(...spans.map((s) => s.start)),
    end: Math.max(...spans.map((s) => s.end)),
  };
  expect(drawn[edge]).toBeCloseTo(position);
  expect(drawn.end - drawn.start).toBeLessThan(20);
});
