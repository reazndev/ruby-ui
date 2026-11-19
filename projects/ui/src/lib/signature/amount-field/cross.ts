import { motionBlur } from '../../foundations/motion/effects';

export interface CrossMotion {
  duration: number;
  easing: string;
}

/**
 * Two values trade places: snapshots of `a` and `b` travel to each other's box (moving, and scaling
 * by height when the boxes differ in size) while the real elements, already holding their new
 * content, stay hidden until the snapshots land. The snapshots fly in `layer` (positioned), so they
 * pass over any surface between the two boxes. `apply` swaps the content; call it synchronously.
 */
export function crossSwap(layer: HTMLElement, a: HTMLElement, b: HTMLElement, apply: () => void, motion: CrossMotion): void {
  if (!motion.duration) {
    apply();
    return;
  }
  const base = layer.getBoundingClientRect();
  const k = base.width / layer.offsetWidth || 1;
  const box = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return { x: (r.left - base.left) / k, y: (r.top - base.top) / k, w: r.width / k, h: r.height / k };
  };
  const [ra, rb] = [box(a), box(b)];
  const ghost = (el: HTMLElement, r: typeof ra) => {
    const clone = el.cloneNode(true) as HTMLElement;
    // Clones lose live input values; copy them so the snapshot shows what is on screen.
    const inputs = el.querySelectorAll('input');
    clone.querySelectorAll('input').forEach((input, i) => (input.value = inputs[i].value));
    if (el instanceof HTMLInputElement) (clone as HTMLInputElement).value = el.value;
    // Overlays that only make sense live (a drawn caret) carry data-transient and stay behind.
    clone.querySelectorAll('[data-transient]').forEach((el) => el.remove());
    clone.setAttribute('aria-hidden', 'true');
    clone.removeAttribute('id');
    Object.assign(clone.style, {
      position: 'absolute',
      left: `${r.x}px`,
      top: `${r.y}px`,
      width: `${r.w}px`,
      height: `${r.h}px`,
      margin: '0',
      zIndex: '1',
      pointerEvents: 'none',
      transformOrigin: '0 0',
    });
    layer.append(clone);
    return clone;
  };
  const ga = ghost(a, ra);
  const gb = ghost(b, rb);
  a.style.visibility = 'hidden';
  b.style.visibility = 'hidden';
  apply();

  const fly = (g: HTMLElement, from: typeof ra, to: typeof ra) =>
    g.animate([{ transform: 'none' }, { transform: `translate(${to.x - from.x}px, ${to.y - from.y}px) scale(${to.h / from.h})` }], {
      duration: motion.duration,
      easing: motion.easing,
      fill: 'forwards',
    });
  const flights = [fly(ga, ra, rb), fly(gb, rb, ra)];
  motionBlur(ga, motion.duration, 1.4, 'y');
  motionBlur(gb, motion.duration, 1.4, 'y');
  const land = () => {
    ga.remove();
    gb.remove();
    a.style.visibility = '';
    b.style.visibility = '';
  };
  Promise.all(flights.map((f) => f.finished)).then(land, land);
}
