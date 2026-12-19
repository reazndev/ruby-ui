/*
 * What Living ASCII reads from the picture. Framework-free.
 *
 * Ported from living-ascii by Yusen (MIT, https://github.com/yusen-dev/living-ascii).
 *   R   ridge height: heavily blurred luminance (the big hills)
 *   G   clump height: lightly blurred luminance (tufts that sway more)
 *   BA  strand direction as a doubled-angle vector, whose length says how clearly the texture
 *       runs one way (structure tensor)
 * The analysis runs on a copy MAP_WIDTH wide, so blur sizes mean the same for any source and a
 * large photo costs a few milliseconds, not a stalled page.
 */
import { type PixelSource, sourceSize } from './source';

const MAP_WIDTH = 320;

export interface LivingMaps {
  /** RGBA bytes, rows bottom-up (GL order). */
  readonly bytes: Uint8Array;
  readonly width: number;
  readonly height: number;
  /** The texture's main direction in radians, y up, pointing right: the default wind. */
  readonly dominant: number;
  /** The picture's mean linear color, scaled to a top channel of 1. Tints the gust sheen. */
  readonly tint: readonly [number, number, number];
}

function blur(src: Float32Array, w: number, h: number, sigma: number): Float32Array {
  const r = Math.ceil(sigma * 3);
  const k = Float32Array.from({ length: 2 * r + 1 }, (_, i) =>
    Math.exp(-((i - r) ** 2) / (2 * sigma * sigma)),
  );
  const sum = k.reduce((a, b) => a + b, 0);
  k.forEach((v, i) => (k[i] = v / sum));
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let i = -r; i <= r; i++) {
        s += src[y * w + Math.min(w - 1, Math.max(0, x + i))] * k[i + r];
      }
      tmp[y * w + x] = s;
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let i = -r; i <= r; i++) {
        s += tmp[Math.min(h - 1, Math.max(0, y + i)) * w + x] * k[i + r];
      }
      out[y * w + x] = s;
    }
  }
  return out;
}

/** Stretches values so the lowest and highest 1% reach 0 and 1. */
function normalise(a: Float32Array): Float32Array {
  const sorted = Float32Array.from(a).sort();
  const lo = sorted[Math.floor(a.length * 0.01)];
  const hi = sorted[Math.floor(a.length * 0.99)];
  return a.map((v) => Math.min(1, Math.max(0, (v - lo) / Math.max(hi - lo, 1e-6))));
}

/** Reads the source's pixels, or null when the browser will not hand them over (a cross-origin image). */
function readPixels(src: PixelSource, w: number, h: number): Uint8ClampedArray | null {
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width: w, height: h });
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(src, 0, 0, w, h);
  try {
    return ctx.getImageData(0, 0, w, h).data;
  } catch (error) {
    if (!(error instanceof DOMException && error.name === 'SecurityError')) {
      reportError(error);
    }
    return null;
  }
}

export function deriveMaps(src: PixelSource): LivingMaps {
  const [sw, sh] = sourceSize(src);
  const w = MAP_WIDTH;
  const h = Math.max(2, Math.round((MAP_WIDTH * sh) / sw));
  const px = readPixels(src, w, h);
  if (!px) {
    return {
      bytes: new Uint8Array(w * h * 4).fill(128),
      width: w,
      height: h,
      dominant: Math.PI / 2,
      tint: [1, 1, 1],
    };
  }

  const L = new Float32Array(w * h);
  const tint = [0, 0, 0];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      L[(h - 1 - y) * w + x] = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;
      for (let c = 0; c < 3; c++) {
        tint[c] += (px[i + c] / 255) ** 2.2;
      }
    }
  }
  const ridge = normalise(blur(L, w, h, 7));
  const clump = normalise(blur(L, w, h, 1.75));
  const fine = blur(L, w, h, 0.5);
  const gxx = new Float32Array(w * h);
  const gyy = new Float32Array(w * h);
  const gxy = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = (fine[i + 1] - fine[i - 1]) * 0.5;
      const gy = (fine[i + w] - fine[i - w]) * 0.5;
      gxx[i] = gx * gx;
      gyy[i] = gy * gy;
      gxy[i] = gx * gy;
    }
  }
  const Jxx = blur(gxx, w, h, 2);
  const Jyy = blur(gyy, w, h, 2);
  const Jxy = blur(gxy, w, h, 2);

  const bytes = new Uint8Array(w * h * 4);
  let sx = 0;
  let sy = 0;
  for (let i = 0; i < w * h; i++) {
    const tr = Jxx[i] + Jyy[i] + 1e-9;
    // Strands run across the luminance gradient: negate its doubled angle.
    const vx = -(Jxx[i] - Jyy[i]) / tr;
    const vy = -(2 * Jxy[i]) / tr;
    sx += vx;
    sy += vy;
    bytes.set(
      [ridge[i] * 255, clump[i] * 255, (0.5 + 0.5 * vx) * 255, (0.5 + 0.5 * vy) * 255],
      i * 4,
    );
  }
  // Halving a doubled angle lands in (-π/2, π/2], which already points right. Near vertical blows up.
  const half = 0.5 * Math.atan2(sy, sx);
  const tmax = Math.max(...tint, 1e-6);
  return {
    bytes,
    width: w,
    height: h,
    dominant: Math.abs(Math.cos(half)) < 0.2 ? Math.PI / 2 : half,
    tint: [tint[0] / tmax, tint[1] / tmax, tint[2] / tmax],
  };
}
