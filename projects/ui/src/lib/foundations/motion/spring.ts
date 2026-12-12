import { RUBY_EASE, easeOut } from './easing';

/** Legacy names and arguments stay available to existing callers. All moves stop at the target. */
export const RUBY_BOUNCE = { calm: 0, bouncy: 0 } as const;

export function springCurve(_bounce?: number): (t: number) => number {
  return easeOut;
}

export function springEasing(_bounce?: number): string {
  return RUBY_EASE.out;
}

/** A retargetable transition. Each move starts where the previous one was drawn. */
export class RubySpring {
  private origin: number;
  private start = 0;
  private duration = 0;
  private goal: number;

  constructor(value: number, _bounce?: number) {
    this.origin = this.goal = value;
  }

  get target(): number {
    return this.goal;
  }

  to(target: number, duration: number, now: number): void {
    this.origin = this.at(now);
    this.goal = target;
    this.duration = duration;
    this.start = now;
  }

  at(now: number): number {
    if (this.settled(now)) return this.goal;
    const progress = easeOut((now - this.start) / this.duration);
    return this.origin + (this.goal - this.origin) * progress;
  }

  settled(now: number): boolean {
    return this.duration <= 0 || now - this.start >= this.duration;
  }
}
