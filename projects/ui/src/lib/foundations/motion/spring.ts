import { easeOut } from './easing';

/** A retargetable transition. Each move starts where the previous one was drawn. All moves stop at the target. */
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

  /** Moves the target without restarting the move: it still lands when it was going to. */
  aim(target: number): void {
    this.goal = target;
  }

  at(now: number): number {
    if (this.settled(now)) {
      return this.goal;
    }
    const progress = easeOut((now - this.start) / this.duration);
    return this.origin + (this.goal - this.origin) * progress;
  }

  settled(now: number): boolean {
    return this.duration <= 0 || now - this.start >= this.duration;
  }
}
