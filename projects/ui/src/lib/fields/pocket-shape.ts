import { ShapeKind, rectShape } from '../foundations/shape';

/**
 * A field whose end is a socket around a control (the target): a concave cut with an even gap
 * around the control's leading end, and two short lips with round tips that reach over it. The
 * control's trailing end stands free past the lips. Used by the number field for its step buttons.
 * CSS: `--pocket-gap` (3px) between the control and the socket.
 */
export const pocketShape: ShapeKind = (ctx) => {
  const { height: H, radii, target } = ctx;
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
  // The lips end a lip's thickness past the socket's arc, so their tips are round, not cut.
  const lipTop = y0 / 2;
  const lipBottom = (H - y1) / 2;
  const tip = x0 + pocket + Math.max(y0, H - y1);
  return {
    points: [
      [0, 0],
      [tip, 0],
      [tip, y0],
      [x0, y0],
      [x0, y1],
      [tip, y1],
      [tip, H],
      [0, H],
    ],
    radii: [tl, lipTop, lipTop, pocket, pocket, lipBottom, lipBottom, bl],
  };
};
