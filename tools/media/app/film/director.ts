import { signal } from '@angular/core';

/** The page is laid out at this size and recorded at three times it, so one CSS px is three video px. */
export const FRAME = { width: 640, height: 360 };

export interface Camera {
  /** The point of the world at the centre of the frame, in CSS px. */
  x: number;
  y: number;
  scale: number;
}

interface CameraMove {
  at: number;
  for: number;
  to: Camera;
  /** How far the camera backs off mid-move, as a share of its scale. */
  lift?: number;
}

interface CursorMove {
  at: number;
  for: number;
  /** A CSS selector to travel to, or a point in the frame. */
  to: string | readonly [number, number];
  /** Presses on arrival and lets go after this many seconds. */
  press?: number;
}

export interface Script {
  duration: number;
  start: Camera;
  camera?: readonly CameraMove[];
  cursor?: readonly CursorMove[];
  /** The cursor is on screen between these two times. */
  cursorShown?: readonly [number, number];
  /** State changes, by the second they happen at. */
  cues?: ReadonlyArray<readonly [number, () => void]>;
}

/** What the recorder reads from the page. */
interface Film {
  duration: number;
  play: () => void;
  pointer: () => { x: number; y: number; down: boolean } | null;
  /** Whether the camera or the cursor travels, so the frame needs motion blur. */
  moving: () => boolean;
}

declare global {
  interface Window {
    film?: Film;
  }
}

const TRAVEL = { x: FRAME.width + 30, y: FRAME.height + 40 };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** Sine in and out: the slowest top speed for a given time, which keeps long pans calm. */
const glide = (p: number) => (1 - Math.cos(Math.PI * clamp(p))) / 2;
/** Cubic in and out, for the cursor. */
const reach = (p: number) => {
  const t = clamp(p);
  return t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
};
const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** Plays a script: moves the camera and the cursor, and runs the cues. */
export class Director {
  readonly time = signal(0);
  readonly camera = signal<Camera>({ x: 0, y: 0, scale: 1 });
  readonly cursor = signal({ x: TRAVEL.x, y: TRAVEL.y, down: false, shown: 0 });
  private origin = { x: TRAVEL.x, y: TRAVEL.y };
  private leg = -1;
  /** Where the current move is headed. */
  private target?: { x: number; y: number };

  constructor(private readonly script: Script) {
    this.camera.set(script.start);
    window.film = {
      duration: script.duration,
      play: () => this.play(),
      pointer: () => (this.cursor().shown > 0 ? this.cursor() : null),
      moving: () =>
        [...(script.camera ?? []), ...(script.cursor ?? [])].some(
          (move) => this.time() >= move.at - 0.02 && this.time() < move.at + move.for,
        ),
    };
  }

  private play(): void {
    const start = performance.now();
    const cues = [...(this.script.cues ?? [])].sort(([a], [b]) => a - b);
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      this.time.set(t);
      while (cues.length > 0 && cues[0][0] <= t) {
        cues.shift()?.[1]();
      }
      this.camera.set(this.cameraAt(t));
      this.cursor.set(this.cursorAt(t));
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  private cameraAt(t: number): Camera {
    return (this.script.camera ?? [])
      .filter((move) => move.at <= t)
      .reduce((from, move) => {
        const p = glide((t - move.at) / move.for);
        const lift = 1 - (move.lift ?? 0) * Math.sin(Math.PI * p) ** 2;
        // Scale by ratio, so a long zoom keeps an even speed.
        const scale = from.scale * (move.to.scale / from.scale) ** p;
        // Pan in step with the zoom, so the target stays on a straight line in the frame.
        const pan =
          move.to.scale === from.scale
            ? p
            : (1 / from.scale - 1 / scale) / (1 / from.scale - 1 / move.to.scale);
        return {
          x: mix(from.x, move.to.x, pan),
          y: mix(from.y, move.to.y, pan),
          scale: scale * lift,
        };
      }, this.script.start);
  }

  private cursorAt(t: number): { x: number; y: number; down: boolean; shown: number } {
    const moves = this.script.cursor ?? [];
    const [from, to] = this.script.cursorShown ?? [0, 0];
    const shown = clamp((t - from) / 0.2) * clamp((to - t) / 0.4);
    const leg = moves.filter((move) => move.at <= t).length - 1;
    if (leg < 0) {
      return { ...this.origin, down: false, shown: 0 };
    }
    const move = moves[leg];
    if (leg !== this.leg) {
      this.origin = { x: this.cursor().x, y: this.cursor().y };
      this.leg = leg;
      this.target = undefined;
    }
    // A menu item is gone once it is picked; the cursor stays where it was.
    const target = this.locate(move.to) ?? this.target;
    if (!target) {
      throw new Error(`The cursor has nowhere to go: ${String(move.to)}`);
    }
    this.target = target;
    const p = reach((t - move.at) / move.for);
    const arrived = move.at + move.for + 0.08;
    // A hand travels in a shallow arc, not on a ruler.
    const bow = Math.sin(Math.PI * p) * 0.06;
    const dx = target.x - this.origin.x;
    const dy = target.y - this.origin.y;
    return {
      x: this.origin.x + dx * p + dy * bow,
      y: this.origin.y + dy * p - dx * bow,
      down: move.press !== undefined && t >= arrived && t < arrived + move.press,
      shown,
    };
  }

  private locate(to: CursorMove['to']): { x: number; y: number } | undefined {
    if (typeof to !== 'string') {
      return { x: to[0], y: to[1] };
    }
    const box = document.querySelector(to)?.getBoundingClientRect();
    // Below and right of the middle, so the arrow leaves the label readable.
    return (
      box && {
        x: box.x + box.width / 2 + Math.min(box.width * 0.2, 16),
        y: box.y + box.height / 2 + Math.min(box.height * 0.16, 8),
      }
    );
  }
}
