/** Easing curves as functions of progress, built from the same CSS strings as the motion tokens. */
export type Easing = (t: number) => number;

/** A CSS `cubic-bezier(x1, y1, x2, y2)` string as a function, solved by bisection on x. */
export function cubicBezierEasing(css: string): Easing {
  const [x1, y1, x2, y2] = (css.match(/-?[\d.]+/g) ?? []).map(Number);
  const curve = (a: number, b: number, t: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x) => {
    if (x <= 0 || x >= 1) return x <= 0 ? 0 : 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (curve(x1, x2, mid) < x) lo = mid;
      else hi = mid;
    }
    return curve(y1, y2, (lo + hi) / 2);
  };
}

/** A CSS `linear(v0, v1, …)` string with evenly spaced stops (as RuMotion.spring is) as a function. */
export function linearEasing(css: string): Easing {
  const stops = (css.match(/-?[\d.]+/g) ?? []).map(Number);
  const last = stops.length - 1;
  return (t) => {
    if (t <= 0 || t >= 1) return t <= 0 ? stops[0] : stops[last];
    const at = t * last;
    const i = Math.floor(at);
    return stops[i] + (stops[i + 1] - stops[i]) * (at - i);
  };
}
