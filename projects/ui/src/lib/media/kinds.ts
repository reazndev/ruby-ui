/*
 * Shape kinds for media frames. Framework-free; pass them to `[ruShape]`.
 */
import { ShapeGeometry, shapePath } from '../foundations/shape/geometry';
import { SingleShapeKind, rectShape } from '../foundations/shape/kinds';

/**
 * A rectangle with a cut-out in the middle of its top edge: a phone screen's notch, a laptop
 * lid's camera notch, the thumb scoop on a laptop base. With a target (the camera, the speaker)
 * the cut hugs it with an even `--notch-gap` (5px); without one it is `--cut-w` by `--cut-h`
 * (40% by 12px). The cut meets the edge in convex `--notch-shoulder` (6px) corners and its own
 * corners are concave, so it reads as one piece with the bezel around it.
 */
export const topCutShape: SingleShapeKind = (ctx) => {
  const { width: W, height: H, radii, target } = ctx;
  const [tl, tr, br, bl] = radii;
  const gap = ctx.length('--notch-gap', 5);
  const cut = target
    ? { x0: target.x - gap, x1: target.x + target.width + gap, y: target.y + target.height + gap, r: target.radius + gap }
    : (() => {
        const w = ctx.length('--cut-w', W * 0.4);
        const h = ctx.length('--cut-h', 12);
        return { x0: (W - w) / 2, x1: (W + w) / 2, y: h, r: h };
      })();
  if (cut.y < 0.5 || cut.x0 <= tl || cut.x1 >= W - tr) return rectShape(ctx);
  const shoulder = Math.min(ctx.length('--notch-shoulder', 6), cut.y / 2);
  return {
    points: [
      [0, 0],
      [cut.x0, 0],
      [cut.x0, cut.y],
      [cut.x1, cut.y],
      [cut.x1, 0],
      [W, 0],
      [W, H],
      [0, H],
    ],
    radii: [tl, shoulder, cut.r, cut.r, shoulder, tr, br, bl],
  };
};

/** A G2 rounded rectangle as a CSS `path()` for clip-path, for media that animates its own box. */
export function roundedClip(width: number, height: number, radius: number, smooth: number): string {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const g: ShapeGeometry = {
    points: [
      [0, 0],
      [width, 0],
      [width, height],
      [0, height],
    ],
    radii: [r, r, r, r],
  };
  return `path('${shapePath(g, smooth)}')`;
}
