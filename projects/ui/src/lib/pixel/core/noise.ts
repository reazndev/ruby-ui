/*
 * Threshold matrices and noise. Framework-free.
 */

/** A square, tileable threshold map with values in (0, 1). */
export interface ThresholdMap {
  readonly size: number;
  readonly data: Float32Array;
}

/** Reads a threshold map at any integer cell, tiling it. */
export const thresholdAt = (map: ThresholdMap, x: number, y: number): number =>
  map.data[(y % map.size) * map.size + (x % map.size)];

const bayerCache = new Map<number, ThresholdMap>();

/** The ordered-dither Bayer matrix of size 2, 4 or 8, built recursively. */
export function bayer(size: 2 | 4 | 8): ThresholdMap {
  const cached = bayerCache.get(size);
  if (cached) {
    return cached;
  }
  let m = [0];
  for (let n = 1; n < size; n *= 2) {
    const next = new Array<number>(4 * n * n);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const v = 4 * m[y * n + x];
        next[y * 2 * n + x] = v;
        next[y * 2 * n + x + n] = v + 2;
        next[(y + n) * 2 * n + x] = v + 3;
        next[(y + n) * 2 * n + x + n] = v + 1;
      }
    }
    m = next;
  }
  const map = { size, data: Float32Array.from(m, (v) => (v + 0.5) / (size * size)) };
  bayerCache.set(size, map);
  return map;
}

let blue: ThresholdMap | null = null;

/**
 * A 64×64 blue-noise threshold map, made once with Ulichney's void-and-cluster method
 * (toroidal Gaussian energy, sigma 1.9). Takes ~50 ms the first time it is used.
 */
export function blueNoise(): ThresholdMap {
  if (blue) {
    return blue;
  }
  const N = 64;
  const S = N * N;
  const sigma = 1.9;
  const lut = new Float32Array(S);
  for (let dy = 0; dy < N; dy++) {
    for (let dx = 0; dx < N; dx++) {
      const wx = Math.min(dx, N - dx);
      const wy = Math.min(dy, N - dy);
      lut[dy * N + dx] = Math.exp(-(wx * wx + wy * wy) / (2 * sigma * sigma));
    }
  }
  const bits = new Uint8Array(S);
  const energy = new Float32Array(S);
  const splat = (i: number, sign: number) => {
    const x = i % N;
    const y = (i / N) | 0;
    for (let yy = 0; yy < N; yy++) {
      const row = ((yy - y + N) % N) * N;
      const base = yy * N;
      for (let xx = 0; xx < N; xx++) {
        energy[base + xx] += sign * lut[row + ((xx - x + N) % N)];
      }
    }
  };
  /** Tightest cluster among set bits, or largest void among empty ones. */
  const extreme = (want: 0 | 1) => {
    let best = -1;
    let bestE = want !== 0 ? -Infinity : Infinity;
    for (let i = 0; i < S; i++) {
      if (bits[i] !== want) {
        continue;
      }
      const e = energy[i];
      if (want !== 0 ? e > bestE : e < bestE) {
        bestE = e;
        best = i;
      }
    }
    return best;
  };

  const random = mulberry32(7);
  const ones = S / 10;
  for (let placed = 0; placed < ones;) {
    const i = (random() * S) | 0;
    if (bits[i] !== 0) {
      continue;
    }
    bits[i] = 1;
    splat(i, 1);
    placed++;
  }
  for (let swap = 0; swap < S; swap++) {
    const cluster = extreme(1);
    bits[cluster] = 0;
    splat(cluster, -1);
    const hole = extreme(0);
    bits[hole] = 1;
    splat(hole, 1);
    if (hole === cluster) {
      break;
    }
  }

  const rank = new Float32Array(S);
  const protoBits = bits.slice();
  const protoEnergy = energy.slice();
  for (let r = ones - 1; r >= 0; r--) {
    const cluster = extreme(1);
    bits[cluster] = 0;
    splat(cluster, -1);
    rank[cluster] = r;
  }
  bits.set(protoBits);
  energy.set(protoEnergy);
  // Past half-full the empty cells are the minority; their tightest cluster is the set's largest
  // void, because the Gaussian sums of set and empty cells add up to a constant.
  for (let r = ones; r < S; r++) {
    const hole = extreme(0);
    bits[hole] = 1;
    splat(hole, 1);
    rank[hole] = r;
  }
  blue = { size: N, data: rank.map((r) => (r + 0.5) / S) };
  return blue;
}

/** Small seeded PRNG. */
export function mulberry32(initialSeed: number): () => number {
  let seed = initialSeed;
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer hash of a cell and a step, in [0, 1). */
export function hash3(x: number, y: number, z: number): number {
  let h =
    Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(z | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const fade = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Smooth 3D value noise in [0, 1]. */
export function valueNoise(x: number, y: number, z: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const u = fade(x - xi);
  const v = fade(y - yi);
  const w = fade(z - zi);
  const c = (dx: number, dy: number, dz: number) => hash3(xi + dx, yi + dy, zi + dz);
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v),
    w,
  );
}
