import {
  afterNextRender,
  afterRenderEffect,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

import { lastModality, trackModality } from '../../foundations/interactions/modality';
import { type RubyMeasure, rubySizes } from '../../foundations/layout/sizes';
import { tween } from '../../foundations/motion/drag';
import { easeIo, easeOut } from '../../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';

/** One link as the rail sees it: its box in the list and its depth. */
export interface TocRailStop {
  readonly top: number;
  readonly bottom: number;
  readonly level: 1 | 2;
}

/** The rail's x for each level: subsections sit one indent in. Whole values keep a 2px stroke on whole pixels, and the first leaves room for the dot. */
const RAIL_X = { 1: 4, 2: 14 } as const;
/** How far into a link's padding the straight run stops, so a jog fits between two links. */
const JOG = 5;

/**
 * The rail's path through the links, and the length along it at each link's vertical centre, where
 * the fill stops so the dot sits beside the label. A change of level bends the path into an S
 * between the two links.
 */
export function tocRailPath(stops: readonly TocRailStop[]): { d: string; ends: number[] } {
  let d = '';
  let length = 0;
  let at: [number, number] | null = null;
  const ends: number[] = [];
  for (const stop of stops) {
    const x = RAIL_X[stop.level];
    const top = stop.top + JOG;
    const bottom = Math.max(top, stop.bottom - JOG);
    if (!at) {
      d = `M${x} ${top}`;
    } else if (at[0] === x) {
      d += ` L${x} ${top}`;
      length += top - at[1];
    } else {
      const mid = (at[1] + top) / 2;
      d += ` C${at[0]} ${mid} ${x} ${mid} ${x} ${top}`;
      length += sCurveLength(at, [x, top]);
    }
    d += ` L${x} ${bottom}`;
    const centre = Math.min(bottom, Math.max(top, (stop.top + stop.bottom) / 2));
    ends.push(length + centre - top);
    length += bottom - top;
    at = [x, bottom];
  }
  return { d, ends };
}

/** The length of the S the path draws between two runs, summed over short chords. */
function sCurveLength([x0, y0]: [number, number], [x1, y1]: [number, number]): number {
  const mid = (y0 + y1) / 2;
  const point = (t: number): [number, number] => {
    const u = 1 - t;
    return [
      u * u * u * x0 + 3 * u * u * t * x0 + 3 * u * t * t * x1 + t * t * t * x1,
      u * u * u * y0 + 3 * u * u * t * mid + 3 * u * t * t * mid + t * t * t * y1,
    ];
  };
  let length = 0;
  let prev = point(0);
  for (let i = 1; i <= 24; i++) {
    const next = point(i / 24);
    length += Math.hypot(next[0] - prev[0], next[1] - prev[1]);
    prev = next;
  }
  return length;
}

/**
 * The progress rail of `ruby-toc`: a muted track through every link, a ruby fill from the top to
 * the centre of the current link, and a dot at the end of the fill. The fill eases between links;
 * it snaps on first layout, on resize and when the keyboard moved it.
 */
@Directive({
  selector: 'svg[rubyTocRail]',
  host: { class: 'ruby-toc-rail', 'aria-hidden': 'true' },
})
export class RubyTocRail {
  /** The links, in order, with their levels. */
  readonly links = input.required<ReadonlyArray<{ el: HTMLElement; level: 1 | 2 }>>({
    alias: 'rubyTocRail',
  });
  /** Index of the current link; the fill ends beside its label. */
  readonly current = input(-1);

  private readonly svg: SVGSVGElement = inject<ElementRef<SVGSVGElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  private ends: number[] = [];
  /** The fill length on screen, or null before the first layout. */
  private shown: number | null = null;
  /** Stops the fill's move; unset while it rests. */
  private stop?: () => void;

  constructor() {
    trackModality();
    const destroyRef = inject(DestroyRef);
    let list: Element | null = null;
    // The first drawing comes from the shared observer's first delivery, after the browser's own
    // layout, where reading the links costs nothing.
    const resized: RubyMeasure = () => this.draw(false);
    afterNextRender({
      write: () => {
        list = this.svg.parentElement;
        if (list) {
          rubySizes.observe(list, resized);
        }
      },
    });
    afterRenderEffect({
      earlyRead: () => {
        this.links();
        this.current();
        return this.shown === null ? null : this.draw(lastModality() !== 'keyboard');
      },
      write: (draw) => draw()?.(),
    });
    destroyRef.onDestroy(() => {
      if (list) {
        rubySizes.unobserve(list, resized);
      }
      this.stop?.();
    });
  }

  /** Reads where the links are; the returned call draws the rail and moves the fill. */
  private draw(animate: boolean): () => void {
    const links = this.links();
    const boxes = links.map(({ el, level }) => ({
      top: el.offsetTop,
      bottom: el.offsetTop + el.offsetHeight,
      level,
    }));
    return () => {
      const { d, ends } = tocRailPath(boxes);
      this.ends = ends;
      const height = boxes.length > 0 ? Math.max(...boxes.map((b) => b.bottom)) : 0;
      this.svg.setAttribute('height', String(height));
      this.svg.querySelectorAll('path').forEach((path) => path.setAttribute('d', d));
      const target = this.ends[this.current()] ?? 0;
      // Easing in again at every section of a fast scroll would hold the fill almost still.
      const ease = this.stop ? easeOut : easeIo;
      this.stop?.();
      this.stop = undefined;
      const from = this.shown ?? target;
      if (!animate || from === target || this.motion.instant()) {
        this.paint(target);
        return;
      }
      this.stop = tween(
        this.motion.ms(RUBY_DURATION.move),
        ease,
        (p) => this.paint(from + (target - from) * p),
        () => (this.stop = undefined),
      );
    };
  }

  private paint(length: number): void {
    this.shown = length;
    const fill = this.svg.querySelector<SVGPathElement>('.ruby-toc-fill');
    const dot = this.svg.querySelector<SVGCircleElement>('.ruby-toc-dot');
    if (!fill || !dot) {
      return;
    }
    // A dash as long as the fill, then a gap past the end of the path.
    fill.style.strokeDasharray = `${length} ${(this.ends.at(-1) ?? 0) + 1}`;
    const end = fill.getTotalLength() !== 0 ? fill.getPointAtLength(length) : { x: 0, y: 0 };
    dot.setAttribute('cx', String(end.x));
    dot.setAttribute('cy', String(end.y));
    dot.toggleAttribute('data-empty', this.ends.length === 0);
  }
}
