import { motionBlur } from '../../foundations/motion/effects';

export interface CrossMotion {
  duration: number;
  easing: string;
}

/** A part's text box in the layer's pixels, and its font size. */
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  size: number;
}

let copies = 0;

/**
 * Gives a copy's SVG ids (a shape's gradient, filter and clip) new names and points its `url(#…)`
 * references at them. Otherwise the copy paints with the original's defs, which change on swap.
 */
function unshareIds(copy: HTMLElement): void {
  const suffix = `-x${++copies}`;
  const ids = [...copy.querySelectorAll('[id]')].map((el) => {
    const id = el.id;
    el.id = id + suffix;
    return id;
  });
  if (!ids.length) return;
  copy.querySelectorAll('*').forEach((el) =>
    [...el.attributes]
      .filter((a) => a.value.includes('url(#'))
      .forEach((a) => el.setAttribute(a.name, a.value.replace(/url\(#([^)]+)\)/g, (m, id) => (ids.includes(id) ? `url(#${id}${suffix})` : m)))),
  );
}

/** Font longhands a ghost copies, since it leaves the cascade that styled the original. */
const FONT = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'fontVariantNumeric', 'fontFeatureSettings', 'lineHeight', 'color'] as const;

type Side = 0 | 1;

/** A snapshot on its way to the part with the same name in side `to`. */
interface Flight {
  name: string;
  to: Side;
  copy: HTMLElement;
  /** The snapshot's untransformed box; every flight's transform is relative to it. */
  from: Box;
  anim?: Animation;
}

/** The swap in flight on a layer, so a second swap can turn it around. */
interface Run {
  flights: Flight[];
  hidden: HTMLElement[];
  fades: Animation[];
}

const running = new WeakMap<HTMLElement, Run>();

/**
 * Two sides trade their values. Every part marked `data-cross="name"` in one side flies to the
 * part with the same name in the other. Snapshots travel in `layer` (positioned) while the real
 * parts, already holding their new content, stay hidden until the snapshots land. A part with
 * nowhere to land fades out; a new part nothing flies to fades in (a side can be missing, e.g.
 * while a message replaces it). Unmarked elements (a Max button, a note) never move.
 *
 * Swapping again mid-flight turns the snapshots around from where they are.
 *
 * `apply` swaps the content and must render it synchronously, because the flights end on the
 * parts' final boxes: they are measured after `apply`, with font-size transitions skipped, so
 * nothing jumps when a snapshot hands over to the real part. `sides` is read before and after.
 */
export function crossSwap(layer: HTMLElement, sides: () => readonly [HTMLElement | null, HTMLElement | null], apply: () => void, motion: CrossMotion): void {
  const before = sides();
  const previous = running.get(layer);
  running.delete(layer);
  if (!motion.duration || (!previous && !before[0] && !before[1])) {
    if (previous) settle(previous);
    apply();
    return;
  }
  const base = layer.getBoundingClientRect();
  const k = base.width / layer.offsetWidth || 1;
  const box = (el: HTMLElement): Box => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize);
    if (!(el instanceof HTMLInputElement)) return { x: (r.left - base.left) / k, y: (r.top - base.top) / k, w: r.width / k, h: r.height / k, size };
    // An input's box is wider and taller than its text: use the text's own box.
    const h = size * 1.2;
    const x = (r.left - base.left) / k + el.clientLeft + parseFloat(cs.paddingLeft) - el.scrollLeft;
    return { x, y: (r.top - base.top) / k + r.height / k / 2 - h / 2, w: 0, h, size };
  };
  const parts = (side: HTMLElement) => new Map([...side.querySelectorAll<HTMLElement>('[data-cross]')].map((el) => [el.dataset['cross']!, el]));

  const ghost = (el: HTMLElement, from: Box) => {
    let copy: HTMLElement;
    if (el instanceof HTMLInputElement) {
      copy = layer.ownerDocument.createElement('span');
      copy.textContent = el.value;
      copy.style.whiteSpace = 'pre';
    } else {
      copy = el.cloneNode(true) as HTMLElement;
      // Overlays that only make sense live (a drawn caret) carry data-transient and stay behind.
      copy.querySelectorAll('[data-transient]').forEach((n) => n.remove());
      copy.removeAttribute('id');
      unshareIds(copy);
      copy.style.width = `${from.w}px`;
      copy.style.height = `${from.h}px`;
    }
    const cs = getComputedStyle(el);
    FONT.forEach((p) => (copy.style[p] = cs[p]));
    copy.setAttribute('aria-hidden', 'true');
    Object.assign(copy.style, { position: 'absolute', left: `${from.x}px`, top: '0', margin: '0', zIndex: '1', pointerEvents: 'none', transformOrigin: '0 0', transition: 'none' });
    layer.append(copy);
    // Centre the snapshot on the part's text, whatever its own line box is.
    const h = copy.getBoundingClientRect().height / k;
    copy.style.top = `${from.y + from.h / 2 - h / 2}px`;
    return { copy, from: { ...from, y: from.y + from.h / 2 - h / 2, h } };
  };

  // A swap in flight turns around: its snapshots stay where they are and head back.
  const flights: Flight[] = previous
    ? previous.flights.map((f) => {
        f.anim?.commitStyles();
        f.anim?.cancel();
        return { ...f, to: (1 - f.to) as Side };
      })
    : ([0, 1] as const).flatMap((side) => {
        const el = before[side];
        return el ? [...parts(el)].map(([name, part]) => ({ name, to: (1 - side) as Side, ...ghost(part, box(part)) })) : [];
      });
  if (previous) settle(previous, false);

  apply();

  // The new state is rendered: hide the real parts at their final size and measure where they end.
  const after = sides();
  const run: Run = { flights, hidden: [], fades: [] };
  const fade = (el: HTMLElement, from: number, to: number, duration = motion.duration) =>
    el.animate([{ opacity: from }, { opacity: to }], { duration, easing: motion.easing, fill: 'forwards' });
  flights.forEach((flight) => {
    const { copy, from } = flight;
    const side = after[flight.to];
    const target = side ? parts(side).get(flight.name) : undefined;
    const now = getComputedStyle(copy);
    if (!target) {
      flight.anim = fade(copy, parseFloat(now.opacity), 0, motion.duration / 2);
      return;
    }
    target.style.transition = 'none';
    target.style.visibility = 'hidden';
    run.hidden.push(target);
    const end = box(target);
    const scale = end.size / from.size;
    const dx = end.x - from.x;
    const dy = end.y + end.h / 2 - (from.h * scale) / 2 - from.y;
    // The text takes on its destination's look on the way, so the hand-over at the end is invisible.
    const look = getComputedStyle(target);
    motionBlur(copy, motion.duration, 1.4, 'y');
    flight.anim = copy.animate(
      [
        { transform: copy.style.transform || 'none', opacity: now.opacity, color: now.color, fontWeight: now.fontWeight, letterSpacing: now.letterSpacing },
        {
          transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
          opacity: 1,
          color: look.color,
          fontWeight: look.fontWeight,
          letterSpacing: `${(parseFloat(look.letterSpacing) || 0) / scale}px`,
        },
      ],
      { duration: motion.duration, easing: motion.easing, fill: 'forwards' },
    );
  });
  // New parts that no snapshot lands on appear in place.
  after.forEach((side) => side && [...parts(side).values()].filter((el) => !run.hidden.includes(el)).forEach((el) => run.fades.push(fade(el, 0, 1))));

  running.set(layer, run);
  const land = () => {
    if (running.get(layer) !== run) return;
    running.delete(layer);
    settle(run);
  };
  Promise.all([...flights.map((f) => f.anim!.finished), ...run.fades.map((a) => a.finished)]).then(land, land);
}

/** Shows the real parts again; `drop` also removes the snapshots and ends the fades. */
function settle(run: Run, drop = true): void {
  run.hidden.forEach((el) => {
    el.style.visibility = '';
    el.style.transition = '';
  });
  run.fades.forEach((a) => a.cancel());
  if (drop) run.flights.forEach(({ copy }) => copy.remove());
}
