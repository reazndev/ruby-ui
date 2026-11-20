/*
 * SVG paths for chart marks. Framework-free.
 */
import { shapePath } from '../foundations/shape/geometry';

export type ChartPoint = readonly [x: number, y: number];

/**
 * - `smooth`: monotone cubic, so the line never overshoots a value it passes through.
 * - `linear`: straight segments.
 * - `step`: flat runs centred on each point, with the steps half-way between points.
 */
export type ChartCurve = 'smooth' | 'linear' | 'step';

const f = (n: number) => Math.round(n * 100) / 100;

/** Tangents for a monotone cubic through the points (Fritsch–Carlson, as in d3's curveMonotoneX). */
function monotoneTangents(p: readonly ChartPoint[]): number[] {
  const n = p.length;
  const d = p.slice(1).map(([x, y], i) => (y - p[i][1]) / (x - p[i][0] || 1));
  return p.map((_, i) => {
    if (i === 0) return d[0];
    if (i === n - 1) return d[n - 2];
    const a = d[i - 1];
    const b = d[i];
    if (a * b <= 0) return 0;
    const h0 = p[i][0] - p[i - 1][0];
    const h1 = p[i + 1][0] - p[i][0];
    return (3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b);
  });
}

/** The segments after the first point (no leading move), so lines and areas share them. */
function segments(p: readonly ChartPoint[], curve: ChartCurve): string {
  if (p.length < 2) return '';
  if (curve === 'linear') return p.slice(1).map(([x, y]) => `L${f(x)},${f(y)}`).join('');
  if (curve === 'step') {
    return p
      .slice(1)
      .map(([x, y], i) => {
        const mid = (p[i][0] + x) / 2;
        return `H${f(mid)}V${f(y)}H${f(x)}`;
      })
      .join('');
  }
  const m = monotoneTangents(p);
  return p
    .slice(1)
    .map(([x, y], i) => {
      const [x0, y0] = p[i];
      const h = (x - x0) / 3;
      return `C${f(x0 + h)},${f(y0 + m[i] * h)} ${f(x - h)},${f(y - m[i + 1] * h)} ${f(x)},${f(y)}`;
    })
    .join('');
}

export function linePath(p: readonly ChartPoint[], curve: ChartCurve): string {
  if (!p.length) return '';
  return `M${f(p[0][0])},${f(p[0][1])}${segments(p, curve)}`;
}

/** A band between two lines over the same x positions (the lower one is often the baseline). */
export function areaPath(top: readonly ChartPoint[], bottom: readonly ChartPoint[], curve: ChartCurve): string {
  if (top.length < 2) return '';
  const back = [...bottom].reverse();
  return `${linePath(top, curve)}L${f(back[0][0])},${f(back[0][1])}${segments(back, curve)}Z`;
}

/** Which edge of a bar holds the data value; that edge gets the rounded corners. */
export type BarEnd = 'top' | 'bottom' | 'right' | 'left' | 'both' | 'none';

/**
 * A bar with G2-rounded corners on its data end and square corners at the baseline, drawn by the
 * shape engine's path function. A bar too short for its radius gets a smaller one.
 */
export function barPath(x: number, y: number, w: number, h: number, end: BarEnd, r: number, smooth: number): string {
  if (w <= 0.1 || h <= 0.1) return '';
  const on = (edge: boolean) => (edge ? r : 0);
  const top = end === 'top' || end === 'both';
  const bottom = end === 'bottom' || end === 'both';
  const right = end === 'right' || end === 'both';
  const left = end === 'left' || end === 'both';
  return shapePath(
    {
      points: [
        [x, y],
        [x + w, y],
        [x + w, y + h],
        [x, y + h],
      ],
      radii: [on(top || left), on(top || right), on(bottom || right), on(bottom || left)],
    },
    smooth,
  );
}

/** A circular arc along the centre line of a ring, clockwise from angle a0 to a1 (radians, 0 = 12 o'clock). */
export function arcPath(cx: number, cy: number, r: number, a0: number, a1: number): string {
  if (a1 - a0 <= 1e-4) return '';
  const span = Math.min(a1 - a0, Math.PI * 2 - 1e-4);
  const at = (a: number) => `${f(cx + r * Math.sin(a))},${f(cy - r * Math.cos(a))}`;
  return `M${at(a0)}A${f(r)},${f(r)} 0 ${span > Math.PI ? 1 : 0} 1 ${at(a0 + span)}`;
}
