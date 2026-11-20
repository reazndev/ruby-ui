/*
 * The damped spring behind every spring curve in the library: CSS `linear()` easings, sampled
 * curves for per-frame JS, and spring values that can be retargeted mid-flight. One formula, so a
 * CSS transition and a JS-driven shape on the same bounce move together. Framework-free.
 */

/** Spring bounce presets: `calm` is `--ease-spring` (0.3% overshoot), `bouncy` is `--ease-bounce` (~10%). */
export const RU_BOUNCE = { calm: 0.12, bouncy: 0.42 } as const;

/**
 * Damping ratio and angular frequency for a bounce, in units of the animation's duration: the
 * spring settles to within 0.2% by t = 1. Bounce 0.42 overshoots 10.7% at 34% of the duration.
 */
function springParams(bounce: number) {
  const z = Math.max(0.08, 1 - bounce);
  const w = z < 1 ? 6.6 / z : 9;
  return { z, w, wd: w * Math.sqrt(Math.max(0, 1 - z * z)) };
}

/**
 * Offset from the target and velocity at time t (in durations), starting from offset x0 with
 * velocity v0 (offset per duration). The closed-form damped oscillator, so frames never drift.
 */
function springState(bounce: number, x0: number, v0: number, t: number): [x: number, v: number] {
  const { z, w, wd } = springParams(bounce);
  if (z >= 1) {
    const b = v0 + w * x0;
    const e = Math.exp(-w * t);
    return [(x0 + b * t) * e, (b - w * (x0 + b * t)) * e];
  }
  const a = x0;
  const b = (v0 + z * w * x0) / wd;
  const e = Math.exp(-z * w * t);
  const cos = Math.cos(wd * t);
  const sin = Math.sin(wd * t);
  return [e * (a * cos + b * sin), e * ((b * wd - z * w * a) * cos - (a * wd + z * w * b) * sin)];
}

/** The spring as an easing function of progress (0 → 1, overshooting past 1 when it bounces). */
export function springCurve(bounce: number = RU_BOUNCE.calm): (t: number) => number {
  return (t) => (t >= 1 ? 1 : t <= 0 ? 0 : 1 + springState(bounce, -1, 0, t)[0]);
}

/** The spring sampled into CSS `linear()`, so CSS and the Web Animations API share one curve. */
export function springEasing(bounce: number = RU_BOUNCE.calm): string {
  const curve = springCurve(bounce);
  const points = Array.from({ length: 49 }, (_, i) => curve(i / 48));
  return `linear(${points.map((p) => +p.toFixed(4)).join(', ')})`;
}

/**
 * A value that springs to its target and keeps its velocity when the target changes mid-flight,
 * so interrupted motion reverses smoothly instead of stopping dead. Read it once per frame.
 *
 *   const open = new RuSpring(0, RU_BOUNCE.bouncy);
 *   open.to(1, motion.ms(RU_DURATION.morph), performance.now());
 *   const p = open.at(now);                // overshoots ~10%, settles at 1
 */
export class RuSpring {
  private origin = 0;
  private velocity = 0;
  private start = 0;
  private duration = 0;
  private goal: number;

  constructor(
    value: number,
    private readonly bounce: number = RU_BOUNCE.bouncy,
  ) {
    this.goal = value;
  }

  get target(): number {
    return this.goal;
  }

  /** Springs to `target` over `duration` ms (already scaled by the motion speed; 0 jumps there). */
  to(target: number, duration: number, now: number): void {
    const [value, velocity] = this.state(now);
    this.goal = target;
    this.duration = duration;
    this.start = now;
    this.origin = value - target;
    // Velocity is kept per millisecond so a new duration doesn't change the speed of travel.
    this.velocity = duration > 0 ? velocity * duration : 0;
    if (duration <= 0) this.origin = 0;
  }

  /** The value at `now`. */
  at(now: number): number {
    return this.state(now)[0];
  }

  /** Whether the spring has come to rest at its target. */
  settled(now: number): boolean {
    return this.duration <= 0 || now - this.start >= this.duration;
  }

  /** Value and velocity (per ms) at `now`. */
  private state(now: number): [number, number] {
    if (this.settled(now)) return [this.goal, 0];
    const t = (now - this.start) / this.duration;
    const [x, v] = springState(this.bounce, this.origin, this.velocity, t);
    return [this.goal + x, v / this.duration];
  }
}
