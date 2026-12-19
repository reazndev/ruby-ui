import type { StrokeMove, StrokePlan } from './morph';

/**
 * A pair of icons whose least-travel morph reads wrong, and how their strokes should move instead.
 * Strokes are numbered in the icon's canonical order (reading order by centre, see docs/icons.md);
 * −1 means none, for a stroke that appears or vanishes. A hint written one way also serves the
 * reverse morph. `to: '*'` matches any icon.
 */
interface MorphHint {
  readonly from: string;
  readonly to: string;
  readonly strokes: ReadonlyArray<readonly [from: number, to: number, how: StrokeMove]>;
  /** Strokes not named: 'match' (least travel, the default) or 'draw' (all drawn off, then on). */
  readonly rest?: 'match' | 'draw';
}

const HINTS: readonly MorphHint[] = [
  // The outline and pupil open where the slash crosses them; the slash draws on along its line.
  {
    from: 'eye',
    to: 'eye-off',
    strokes: [
      [0, 0, 'trim'],
      [0, 3, 'trim'],
      [1, 2, 'trim'],
      [-1, 1, 'draw'],
    ],
  },
  {
    from: 'bell',
    to: 'bell-off',
    strokes: [
      [0, 0, 'trim'],
      [0, 2, 'trim'],
      [1, 3, 'move'],
      [-1, 1, 'draw'],
    ],
  },
  {
    from: 'mic',
    to: 'mic-off',
    strokes: [
      [0, 0, 'trim'],
      [0, 3, 'trim'],
      [1, 4, 'trim'],
      [1, 1, 'trim'],
      [2, 5, 'move'],
      [-1, 2, 'draw'],
    ],
  },
  // The outer bars turn about their centres into the X, mirrored; the middle bar shrinks away.
  {
    from: 'menu',
    to: 'x',
    strokes: [
      [0, 1, 'turn'],
      [2, 0, 'turn'],
      [1, -1, 'grow'],
    ],
  },
  // The plus turns 45° into the X.
  {
    from: 'plus',
    to: 'x',
    strokes: [
      [0, 1, 'turn'],
      [1, 0, 'turn'],
    ],
  },
  // The triangle splits into the two bars.
  {
    from: 'play',
    to: 'pause',
    strokes: [
      [0, 0, 'move'],
      [0, 1, 'move'],
    ],
  },
  // The speaker stays; the waves draw off and the cross draws on.
  { from: 'volume-2', to: 'volume-x', strokes: [[0, 0, 'move']], rest: 'draw' },
  { from: 'volume-1', to: 'volume-x', strokes: [[0, 0, 'move']], rest: 'draw' },
  // The squares draw off and the check draws on, rather than folding into it.
  { from: 'copy', to: 'check', strokes: [], rest: 'draw' },
  // The spinner's arc draws off into its leading end, then the next icon draws on.
  { from: 'loader-circle', to: '*', strokes: [], rest: 'draw' },
];

const reversed = (h: MorphHint): StrokePlan => ({
  strokes: h.strokes.map(([i, j, how]) => [j, i, how] as const),
  rest: h.rest ?? 'match',
});

/** The stroke plan for a morph between two icons, if a hint covers the pair. */
export function hintFor(from: string, to: string): StrokePlan | undefined {
  const fits = (a: string, b: string) => a === b || a === '*';
  for (const h of HINTS) {
    if (fits(h.from, from) && fits(h.to, to)) {
      return { strokes: h.strokes, rest: h.rest ?? 'match' };
    }
    if (fits(h.from, to) && fits(h.to, from)) {
      return reversed(h);
    }
  }
  return undefined;
}
