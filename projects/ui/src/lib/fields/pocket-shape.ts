import { ShapeKind, rectShape } from '../foundations/shape';

/**
 * A field whose end is carved into a pocket around a control (the target): the pocket's inner
 * corners are concave with an even gap around the control, and thin lips above and below hold
 * it in place. Used by the number field for its step buttons.
 * CSS: `--pocket-gap` (3px) between the control and the pocket.
 */
export const pocketShape: ShapeKind = (ctx) => {
  const { width: W, height: H, radii, target } = ctx;
  if (!target) return rectShape(ctx);
  const gap = ctx.length('--pocket-gap', 3);
  const [tl, , , bl] = radii;
  const x0 = target.x - gap;
  const y0 = target.y - gap;
  const y1 = target.y + target.height + gap;
  const pocket = target.radius + gap;
  // No room for lips: the field simply ends before the control.
  if (y0 < 1 || H - y1 < 1) {
    return {
      points: [
        [0, 0],
        [x0, 0],
        [x0, H],
        [0, H],
      ],
      radii: [tl, H / 2, H / 2, bl],
    };
  }
  const lipTop = y0 / 2;
  const lipBottom = (H - y1) / 2;
  return {
    points: [
      [0, 0],
      [W, 0],
      [W, y0],
      [x0, y0],
      [x0, y1],
      [W, y1],
      [W, H],
      [0, H],
    ],
    radii: [tl, lipTop, lipTop, pocket, pocket, lipBottom, lipBottom, bl],
  };
};
