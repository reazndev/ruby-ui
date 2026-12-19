import type { Bone } from './measure';
import type { Point, ShapeGeometry } from '../../foundations/shape/geometry';

const TAU = Math.PI * 2;

export interface BlockEntry {
  bone: Bone;
  el: Element;
  cs: CSSStyleDeclaration;
}

/** Points along a circle from angle a0 to a1 (radians, either direction), about every 2px. */
function arc(cx: number, cy: number, r: number, a0: number, a1: number): Point[] {
  const steps = Math.max(8, Math.ceil((Math.abs(a1 - a0) * r) / 2));
  return Array.from({ length: steps + 1 }, (_, i): Point => {
    const a = a0 + ((a1 - a0) * i) / steps;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

interface Circle {
  cx: number;
  cy: number;
  r: number;
}

/** Circle A with a concentric ring bitten out around Circle B (mirrors `ringBiteShape`). */
function ringBiteGeometry(a: Circle, b: Circle, gap: number): ShapeGeometry | null {
  const r0 = a.r;
  const r1 = b.r + gap;
  const d = Math.hypot(b.cx - a.cx, b.cy - a.cy);
  if (d >= r0 + r1 || d + r0 <= r1 || d + r1 <= r0) {
    return null;
  }
  const phi = Math.atan2(b.cy - a.cy, b.cx - a.cx);
  const alpha = Math.acos((r0 * r0 - r1 * r1 + d * d) / (2 * d * r0));
  const outer = arc(a.cx, a.cy, r0, phi + alpha, phi + TAU - alpha);
  const [ex, ey] = outer[outer.length - 1];
  const [sx, sy] = outer[0];
  let b0 = Math.atan2(ey - b.cy, ex - b.cx);
  let b1 = Math.atan2(sy - b.cy, sx - b.cx);
  const mid = phi + Math.PI;
  while (b0 < mid) {
    b0 += TAU;
  }
  while (b0 - mid > Math.PI) {
    b0 -= TAU;
  }
  while (b1 > mid) {
    b1 -= TAU;
  }
  while (mid - b1 > Math.PI) {
    b1 += TAU;
  }
  const inner = arc(b.cx, b.cy, r1, b0, b1).slice(1, -1);
  const points = [...outer, ...inner];
  const radii = points.map((_, i) => (i === 0 || i === outer.length - 1 ? 1.5 : 0));
  return { points, radii };
}

function asCircle(b: Bone): Circle | null {
  if (Math.abs(b.width - b.height) > 1.5 || b.width < 6) {
    return null;
  }
  const r = Math.min(b.width, b.height) / 2;
  if (b.radii.some((v) => v < r - 1)) {
    return null;
  }
  return { cx: b.x + b.width / 2, cy: b.y + b.height / 2, r };
}

function notchGapOf(cs: CSSStyleDeclaration, size: number): number {
  const raw = cs.getPropertyValue('--notch-gap').trim();
  if (/^[\d.]+px$/.test(raw)) {
    return parseFloat(raw);
  }
  return Math.max(2, size * 0.06);
}

/** Cuts overlapping circular bones (avatar stacks, status dots) around the circle in front of them. */
export function applyRingBites(entries: BlockEntry[]): Bone[] {
  const circles = entries.map((e) => asCircle(e.bone));
  // A much smaller circle beside a larger one in the same parent is a badge on it (an avatar's status dot).
  const badgeOn = (small: number, large: number) => {
    const s = circles[small];
    const l = circles[large];
    return (
      !!s &&
      !!l &&
      s.r < l.r * 0.65 &&
      entries[small].el.parentElement === entries[large].el.parentElement
    );
  };
  const findCutter = (i: number, a: Circle, gap: number): Circle | null => {
    // 1. A badge on this circle cuts it.
    let cutter: Circle | null = null;
    for (let j = i + 1; j < entries.length; j++) {
      const b = circles[j];
      if (!b || !badgeOn(j, i)) {
        continue;
      }
      if (Math.hypot(b.cx - a.cx, b.cy - a.cy) < a.r + b.r + gap) {
        cutter = b;
        break;
      }
    }
    // 2. Otherwise an overlapping earlier circle (e.g. previous avatar in an avatar group) cuts this
    // one, unless this one is a badge sitting in front of it.
    if (!cutter) {
      let bestDist = Infinity;
      for (let j = i - 1; j >= 0; j--) {
        const b = circles[j];
        if (!b || badgeOn(i, j)) {
          continue;
        }
        const d = Math.hypot(b.cx - a.cx, b.cy - a.cy);
        if (d < a.r + b.r + gap && d < bestDist) {
          bestDist = d;
          cutter = b;
        }
      }
    }
    return cutter;
  };
  return entries.map((entry, i) => {
    const a = circles[i];
    if (!a) {
      return entry.bone;
    }
    const gap = notchGapOf(entry.cs, entry.bone.width);
    const cutter = findCutter(i, a, gap);
    if (!cutter) {
      return entry.bone;
    }
    const geometry = ringBiteGeometry(a, cutter, gap);
    return geometry ? { ...entry.bone, geometry } : entry.bone;
  });
}
