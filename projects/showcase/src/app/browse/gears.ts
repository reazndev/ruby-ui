const TAU = 2 * Math.PI;

interface Gear {
  path: Path2D;
  radius: number;
}

// The pitch radius equals the tooth count. Six rounded teeth give the logo its silhouette.
function profile(teeth: number): Gear {
  const path = new Path2D();
  const step = TAU / teeth;
  const root = teeth - 1.85;
  const halfWidth = 1.18;
  const flank = Math.asin(halfWidth / root);
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    path.arc(teeth * Math.cos(a), teeth * Math.sin(a), halfWidth, a - Math.PI / 2, a + Math.PI / 2);
    path.arc(0, 0, root, a + flank, a + step - flank);
  }
  path.closePath();
  const bore = teeth * 0.3;
  path.moveTo(bore, 0);
  path.arc(0, 0, bore, 0, TAU);
  return { path, radius: teeth + halfWidth };
}

export function gearRenderer(ctx: CanvasRenderingContext2D): (time: number) => void {
  const { width, height } = ctx.canvas;
  const compact = width < 736;
  const unit = compact ? Math.min(height / 31, width / 68) : Math.min(height / 23, width / 86);
  const inset = width * (compact ? 0.1 : 0.115);
  const directions = compact ? [1.73] : [2.58, 0.48];
  const mark = profile(6);
  const wheel = profile(9);

  function gear({ path, radius }: Gear, angle: number): void {
    ctx.save();
    ctx.rotate(angle);
    // The matrix's second row gives screen-down in the rotated, mirrored gear's axes.
    const { b, d } = ctx.getTransform();
    const x = (radius * b) / unit;
    const y = (radius * d) / unit;
    const light = ctx.createLinearGradient(-x, -y, x, y);
    light.addColorStop(0, '#fff');
    light.addColorStop(0.55, '#aaa');
    light.addColorStop(1, '#555');
    Object.assign(ctx, { fillStyle: light });
    ctx.fill(path, 'evenodd');
    ctx.stroke(path);
    ctx.restore();
  }

  function train(angle: number): void {
    Object.assign(ctx, { strokeStyle: 'white', lineJoin: 'round', lineWidth: 0.32 });
    gear(mark, angle);
    for (const direction of directions) {
      ctx.save();
      ctx.translate(15.4 * Math.cos(direction), 15.4 * Math.sin(direction));
      Object.assign(ctx, { globalAlpha: 0.62 });
      // A tooth meets a gap on the other wheel. Both turn at the same rim speed.
      gear(wheel, direction + Math.PI + (Math.PI - 6 * (angle - direction)) / 9);
      ctx.restore();
    }
  }

  return (time) => {
    if (unit === 0) {
      return;
    }
    Object.assign(ctx, { fillStyle: 'black' });
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.translate(inset, height * (compact ? 0.25 : 0.4));
    ctx.scale(unit, unit);
    train(Math.PI / 6 + time * 0.19);
    ctx.restore();
    ctx.save();
    ctx.translate(width - inset, height * (compact ? 0.25 : 0.6));
    ctx.scale(-unit, compact ? unit : -unit);
    train(0.16 - time * 0.19);
    ctx.restore();
  };
}
