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

/**
 * Two sides trade their values. Every part marked `data-cross="name"` in side `a` flies to the
 * part with the same name in side `b`, and back. Snapshots travel in `layer` (positioned) while
 * the real parts, already holding their new content, stay hidden until the snapshots land.
 * Unmarked elements (a Max button, a note) never move.
 *
 * `apply` swaps the content and must render it synchronously, because the flights end on the
 * parts' final boxes: they are measured after `apply`, with font-size transitions skipped, so
 * nothing jumps when a snapshot hands over to the real part. `sides` is read before and after.
 */
export function crossSwap(layer: HTMLElement, sides: () => readonly [HTMLElement | null, HTMLElement | null], apply: () => void, motion: CrossMotion): void {
  const [a, b] = sides();
  if (!motion.duration || !a || !b) {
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

  const flying = ([[a, b], [b, a]] as const).flatMap(([side, other]) => {
    const theirs = [...parts(other).keys()];
    return [...parts(side)].filter(([name]) => theirs.includes(name)).map(([name, el]) => ({ name, to: other, ...ghost(el, box(el)) }));
  });

  apply();

  // The new state is rendered: hide the real parts at their final size and measure where they end.
  const [na, nb] = sides();
  const hidden: HTMLElement[] = [];
  const flights = flying.map(({ name, to, copy, from }) => {
    const side = to === a ? na : nb;
    const target = side ? parts(side).get(name) : undefined;
    if (!target) return copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: motion.duration / 2, easing: motion.easing, fill: 'forwards' });
    target.style.transition = 'none';
    target.style.visibility = 'hidden';
    hidden.push(target);
    const end = box(target);
    const scale = end.size / from.size;
    const dx = end.x - from.x;
    const dy = end.y + end.h / 2 - (from.h * scale) / 2 - from.y;
    // The text takes on its destination's look on the way, so the hand-over at the end is invisible.
    const look = getComputedStyle(target);
    const start = getComputedStyle(copy);
    motionBlur(copy, motion.duration, 1.4, 'y');
    return copy.animate(
      [
        { transform: 'none', color: start.color, fontWeight: start.fontWeight, letterSpacing: `${parseFloat(start.letterSpacing) || 0}px` },
        {
          transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
          color: look.color,
          fontWeight: look.fontWeight,
          letterSpacing: `${(parseFloat(look.letterSpacing) || 0) / scale}px`,
        },
      ],
      {
        duration: motion.duration,
        easing: motion.easing,
        fill: 'forwards',
      },
    );
  });
  const land = () => {
    flying.forEach(({ copy }) => copy.remove());
    hidden.forEach((el) => {
      el.style.visibility = '';
      el.style.transition = '';
    });
  };
  Promise.all(flights.map((f) => f.finished)).then(land, land);
}
