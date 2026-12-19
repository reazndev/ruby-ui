import type { RubySkeletonFrom } from './auto-skeleton';
import type { Rect } from './measure';

/** How far along the reveal a box starts, 0 to 1: its nearest edge's distance from where the reveal starts. */
export function revealAt(box: Rect, from: RubySkeletonFrom, width: number, height: number): number {
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  switch (from) {
    case 'bottom':
      return clamp((height - box.bottom) / height);
    case 'left':
      return clamp(box.left / width);
    case 'right':
      return clamp((width - box.right) / width);
    case 'center': {
      const cx = width / 2;
      const cy = height / 2;
      const dx = Math.max(box.left - cx, 0, cx - box.right);
      const dy = Math.max(box.top - cy, 0, cy - box.bottom);
      return clamp(Math.hypot(dx, dy) / Math.hypot(cx, cy));
    }
    case 'top':
      return clamp(box.top / height);
  }
}

/**
 * The mask that clears the bones: a linear front from a side, or a growing hole from the middle.
 * Its leading edge travels the region in `spread`, and each bone is gone `fade` after it reaches it.
 */
export function sweepFront(
  layer: HTMLElement,
  from: RubySkeletonFrom,
  width: number,
  height: number,
  spread: number,
  fade: number,
): Animation {
  const timing = { duration: spread + fade, easing: 'linear', fill: 'forwards' as const };
  if (from === 'center') {
    const reach = Math.hypot(width, height) / 2;
    const band = spread !== 0 ? (reach * fade) / spread : reach;
    // The hole is a disc excluded from a solid layer; its soft rim is the band.
    const end = 2 * (reach + band);
    Object.assign(layer.style, {
      maskImage: `linear-gradient(#000 0 0), radial-gradient(closest-side, #000 calc(100% - ${band}px), transparent)`,
      maskComposite: 'exclude',
      maskRepeat: 'no-repeat',
      maskPosition: 'center',
    });
    return layer.animate(
      [{ maskSize: '100% 100%, 0px 0px' }, { maskSize: `100% 100%, ${end}px ${end}px` }],
      timing,
    );
  }
  const vertical = from === 'top' || from === 'bottom';
  const length = vertical ? height : width;
  const band = spread !== 0 ? (length * fade) / spread : length;
  const toward = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }[from];
  // Clear for `length`, then the soft band, then solid for `length`; it slides from solid to clear.
  const travel = length + band;
  const [start, end] = from === 'top' || from === 'left' ? [-travel, 0] : [0, -travel];
  const at = (p: number) => (vertical ? `0 ${p}px` : `${p}px 0`);
  Object.assign(layer.style, {
    maskImage: `linear-gradient(to ${toward}, transparent ${length}px, #000 ${travel}px)`,
    maskSize: vertical ? `100% ${2 * length + band}px` : `${2 * length + band}px 100%`,
    maskRepeat: 'no-repeat',
  });
  return layer.animate([{ maskPosition: at(start) }, { maskPosition: at(end) }], timing);
}
