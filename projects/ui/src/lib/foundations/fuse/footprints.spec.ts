import { expect, it } from 'vitest';

import {
  type FoldOrigin,
  initializePrints,
  type Slot,
  type Span,
  updatePrints,
} from './footprints';

const slot = (el: HTMLElement, on: boolean): Slot => ({
  el,
  start: 10,
  end: 30,
  cross: 0,
  crossSize: 8,
  radius: 4,
  on,
});

it.each<[FoldOrigin, 'start' | 'end', number]>([
  ['start', 'start', 10],
  ['end', 'end', 30],
])('grows a lone item out of its %s edge', (origin, edge, position) => {
  const el = document.createElement('span');
  const prints = new Map();
  const base = { tStart: [10], tEnd: [30], edgeInset: 0, origin };
  initializePrints(prints, { ...base, slots: [slot(el, false)] });
  updatePrints(prints, {
    ...base,
    slots: [slot(el, true)],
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
