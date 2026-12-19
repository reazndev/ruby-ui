// Geometry for the icon build: Lucide SVG elements -> subpaths of cubic bezier segments,
// arc-length helpers, and resampling to a fixed segment count.
// A point is [x, y]. A segment is [p0, c1, c2, p3]. A subpath is { closed, segs }.

import { pathReader } from './path-reader.mjs';

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export const line = (a, b) => [a, lerp(a, b, 1 / 3), lerp(a, b, 2 / 3), b];

/** Converts one SVG arc (endpoint form) to cubic segments of at most 90° each. */
function arcToCubics(p0, radiusX, radiusY, phiDeg, largeArc, sweep, p1) {
  let rx = Math.abs(radiusX);
  let ry = Math.abs(radiusY);
  if (dist(p0, p1) < 1e-9) {
    return [];
  }
  if (!rx || !ry) {
    return [line(p0, p1)];
  }
  const phi = (phiDeg * Math.PI) / 180;
  const cos = Math.cos(phi);
  const sin = Math.sin(phi);
  const dx = (p0[0] - p1[0]) / 2;
  const dy = (p0[1] - p1[1]) / 2;
  const x1 = cos * dx + sin * dy;
  const y1 = -sin * dx + cos * dy;
  const lambda = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
  if (lambda > 1) {
    rx *= Math.sqrt(lambda);
    ry *= Math.sqrt(lambda);
  }
  const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
  const den = rx * rx * y1 * y1 + ry * ry * x1 * x1;
  const k = (largeArc === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / den));
  const cx1 = (k * rx * y1) / ry;
  const cy1 = (-k * ry * x1) / rx;
  const cx = cos * cx1 - sin * cy1 + (p0[0] + p1[0]) / 2;
  const cy = sin * cx1 + cos * cy1 + (p0[1] + p1[1]) / 2;
  const angle = (ux, uy, vx, vy) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    return a;
  };
  const t1 = angle(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
  let dt = angle((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
  if (!sweep && dt > 0) {
    dt -= 2 * Math.PI;
  }
  if (sweep && dt < 0) {
    dt += 2 * Math.PI;
  }
  const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-6));
  const step = dt / n;
  const kappa = (4 / 3) * Math.tan(step / 4);
  const at = (t) => [
    cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin,
    cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos,
  ];
  const deriv = (t) => [
    -rx * Math.sin(t) * cos - ry * Math.cos(t) * sin,
    -rx * Math.sin(t) * sin + ry * Math.cos(t) * cos,
  ];
  return Array.from({ length: n }, (_, i) => {
    const a = t1 + i * step;
    const b = a + step;
    const pa = i === 0 ? p0 : at(a);
    const pb = i === n - 1 ? p1 : at(b);
    const da = deriv(a);
    const db = deriv(b);
    return [
      pa,
      [pa[0] + kappa * da[0], pa[1] + kappa * da[1]],
      [pb[0] - kappa * db[0], pb[1] - kappa * db[1]],
      pb,
    ];
  });
}

function drawingCommands({ num, flag, begin, push, current, close }) {
  let lastCtrl = null;
  let lastQuad = null;
  return {
    M(pt) {
      begin(pt());
      lastCtrl = lastQuad = null;
    },
    L(pt) {
      const pos = current();
      push(line(pos, pt()));
      lastCtrl = lastQuad = null;
    },
    H(_, rel) {
      const pos = current();
      const x = num();
      push(line(pos, [rel ? pos[0] + x : x, pos[1]]));
      lastCtrl = lastQuad = null;
    },
    V(_, rel) {
      const pos = current();
      const y = num();
      push(line(pos, [pos[0], rel ? pos[1] + y : y]));
      lastCtrl = lastQuad = null;
    },
    C(pt) {
      const pos = current();
      const c1 = pt();
      const c2 = pt();
      const p = pt();
      push([pos, c1, c2, p]);
      lastCtrl = c2;
      lastQuad = null;
    },
    S(pt) {
      const pos = current();
      const c1 = lastCtrl ? [2 * pos[0] - lastCtrl[0], 2 * pos[1] - lastCtrl[1]] : pos;
      const c2 = pt();
      const p = pt();
      push([pos, c1, c2, p]);
      lastCtrl = c2;
      lastQuad = null;
    },
    Q(pt) {
      const pos = current();
      const q = pt();
      const p = pt();
      push([pos, lerp(pos, q, 2 / 3), lerp(p, q, 2 / 3), p]);
      lastQuad = q;
      lastCtrl = null;
    },
    T(pt) {
      const pos = current();
      const q = lastQuad ? [2 * pos[0] - lastQuad[0], 2 * pos[1] - lastQuad[1]] : pos;
      const p = pt();
      push([pos, lerp(pos, q, 2 / 3), lerp(p, q, 2 / 3), p]);
      lastQuad = q;
      lastCtrl = null;
    },
    A(pt) {
      const pos = current();
      const rx = num();
      const ry = num();
      const rot = num();
      const large = flag();
      const sweep = flag();
      const p = pt();
      arcToCubics(pos, rx, ry, rot, large, sweep, p).forEach(push);
      lastCtrl = lastQuad = null;
    },
    Z() {
      close();
      lastCtrl = lastQuad = null;
    },
  };
}

/** Parses SVG path data into subpaths of cubics. */
export function parsePath(d) {
  const subpaths = [];
  let cur = null;
  let pos = [0, 0];
  let start = [0, 0];
  let cmd = '';
  const { num, flag, more, command } = pathReader(d);
  const begin = (p) => {
    cur = { closed: false, segs: [] };
    subpaths.push(cur);
    pos = p;
    start = p;
  };
  const push = (seg) => {
    if (!cur) {
      begin(pos);
    }
    cur.segs.push(seg);
    pos = seg[3];
  };
  const close = () => {
    if (cur) {
      if (dist(pos, start) > 1e-6) {
        push(line(pos, start));
      }
      cur.closed = true;
    }
    pos = start;
    cur = null;
  };
  const commands = drawingCommands({ num, flag, begin, push, current: () => pos, close });
  while (more()) {
    cmd = command(cmd);
    const rel = cmd === cmd.toLowerCase();
    const o = rel ? pos : [0, 0];
    const pt = () => {
      const x = num();
      const y = num();
      return [o[0] + x, o[1] + y];
    };
    const draw = commands[cmd.toUpperCase()];
    if (!draw) {
      throw new Error(`Unknown path command ${cmd} in ${d}`);
    }
    draw(pt, rel);
    if (cmd === 'M') {
      cmd = 'L';
    }
    if (cmd === 'm') {
      cmd = 'l';
    }
  }
  return subpaths.filter((s) => s.segs.length);
}

/** Converts Lucide's SVG markup to subpaths. Supports path, circle, ellipse, line, rect, polyline, polygon. */
export function svgToSubpaths(svg) {
  const attrs = (s) =>
    Object.fromEntries([...s.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
  const out = [];
  for (const [, tag, body] of svg.matchAll(
    /<(path|circle|ellipse|line|rect|polyline|polygon)\b([^>]*)\/?>/g,
  )) {
    const a = attrs(body);
    const n = (k, d = 0) => (a[k] === undefined ? d : +a[k]);
    switch (tag) {
      case 'path':
        out.push(...parsePath(a.d));
        break;
      case 'circle':
      case 'ellipse': {
        const rx = tag === 'circle' ? n('r') : n('rx');
        const ry = tag === 'circle' ? n('r') : n('ry');
        const cx = n('cx');
        const cy = n('cy');
        out.push(
          ...parsePath(
            `M${cx} ${cy - ry}A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}A${rx} ${ry} 0 0 1 ${cx} ${cy + ry}A${rx} ${ry} 0 0 1 ${cx - rx} ${cy}A${rx} ${ry} 0 0 1 ${cx} ${cy - ry}Z`,
          ),
        );
        break;
      }
      case 'line':
        out.push({ closed: false, segs: [line([n('x1'), n('y1')], [n('x2'), n('y2')])] });
        break;
      case 'rect': {
        const x = n('x');
        const y = n('y');
        const w = n('width');
        const h = n('height');
        const rx = Math.min(n('rx', n('ry')), w / 2);
        const ry = Math.min(n('ry', n('rx')), h / 2);
        const d = rx
          ? `M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`
          : `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
        out.push(...parsePath(d));
        break;
      }
      case 'polyline':
      case 'polygon':
        out.push(...parsePath(`M${a.points}${tag === 'polygon' ? 'Z' : ''}`));
        break;
    }
  }
  // Drop zero-length segments inside longer strokes; keep dots (a stroke that is only zero-length).
  return out.map((s) => {
    const segs = s.segs.filter((g) => segLength(g) > 1e-4);
    return { closed: s.closed, segs: segs.length ? segs : s.segs.slice(0, 1) };
  });
}

export function pointAt([p0, c1, c2, p3], t) {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1],
  ];
}

/** Arc length table of one segment: cumulative length at N+1 evenly spaced t values. */
function lengthTable(seg, n = 64) {
  const table = [0];
  let prev = seg[0];
  for (let i = 1; i <= n; i++) {
    const p = pointAt(seg, i / n);
    table.push(table[i - 1] + dist(prev, p));
    prev = p;
  }
  return table;
}

export const segLength = (seg) => lengthTable(seg, 32).at(-1);

/** The t at which a segment reaches a fraction of its arc length. */
function tAtFraction(table, f) {
  const target = f * table.at(-1);
  const n = table.length - 1;
  for (let i = 1; i <= n; i++) {
    if (table[i] >= target) {
      const span = table[i] - table[i - 1] || 1;
      return (i - 1 + (target - table[i - 1]) / span) / n;
    }
  }
  return 1;
}

/** Splits a segment at t (de Casteljau), exact. */
export function split([p0, c1, c2, p3], t) {
  const a = lerp(p0, c1, t);
  const b = lerp(c1, c2, t);
  const c = lerp(c2, p3, t);
  const d = lerp(a, b, t);
  const e = lerp(b, c, t);
  const m = lerp(d, e, t);
  return [
    [p0, a, d, m],
    [m, e, c, p3],
  ];
}

/** Splits a segment into k pieces of equal arc length. */
function splitEven(seg, k) {
  const table = lengthTable(seg);
  const ts = Array.from({ length: k - 1 }, (_, i) => tAtFraction(table, (i + 1) / k));
  const pieces = [];
  let rest = seg;
  let done = 0;
  for (const t of ts) {
    const local = (t - done) / (1 - done);
    const [a, b] = split(rest, local);
    pieces.push(a);
    rest = b;
    done = t;
  }
  pieces.push(rest);
  return pieces;
}

/** Tangent angle change in degrees at the joint between two segments. */
export function jointAngle(a, b) {
  const dir = (p, q, r) => {
    const v = dist(p, q) > 1e-6 ? [q[0] - p[0], q[1] - p[1]] : [r[0] - p[0], r[1] - p[1]];
    return Math.atan2(v[1], v[0]);
  };
  const out = dir(a[2], a[3], a[1]);
  const inn = dir(b[0], b[1], b[2]);
  let d = Math.abs(out - inn) * (180 / Math.PI);
  if (d > 180) {
    d = 360 - d;
  }
  return d;
}

/**
 * Least-squares fit of one cubic to a run of segments that join smoothly, keeping the end
 * tangents. Used only when a stroke has more native segments than the format allows.
 */
function fitRun(run) {
  const samples = [];
  const lens = run.map(segLength);
  const total = lens.reduce((a, b) => a + b, 0);
  let acc = 0;
  run.forEach((seg, i) => {
    for (let j = i === 0 ? 0 : 1; j <= 16; j++) {
      samples.push({ p: pointAt(seg, j / 16), u: (acc + (lens[i] * j) / 16) / total });
    }
    acc += lens[i];
  });
  const p0 = run[0][0];
  const p3 = run.at(-1)[3];
  const unit = (v) => {
    const l = Math.hypot(v[0], v[1]) || 1;
    return [v[0] / l, v[1] / l];
  };
  const t0 = unit([run[0][1][0] - p0[0], run[0][1][1] - p0[1]]);
  const last = run.at(-1);
  const t1 = unit([last[2][0] - p3[0], last[2][1] - p3[1]]);
  // Solve for the two tangent magnitudes (Schneider's method).
  let c00 = 0,
    c01 = 0,
    c11 = 0,
    x0 = 0,
    x1 = 0;
  for (const { p, u } of samples) {
    const b0 = (1 - u) ** 3,
      b1 = 3 * u * (1 - u) ** 2,
      b2 = 3 * u * u * (1 - u),
      b3 = u ** 3;
    const a1 = [t0[0] * b1, t0[1] * b1];
    const a2 = [t1[0] * b2, t1[1] * b2];
    c00 += a1[0] * a1[0] + a1[1] * a1[1];
    c01 += a1[0] * a2[0] + a1[1] * a2[1];
    c11 += a2[0] * a2[0] + a2[1] * a2[1];
    const r = [
      p[0] - (b0 + b1) * p0[0] - (b2 + b3) * p3[0],
      p[1] - (b0 + b1) * p0[1] - (b2 + b3) * p3[1],
    ];
    x0 += a1[0] * r[0] + a1[1] * r[1];
    x1 += a2[0] * r[0] + a2[1] * r[1];
  }
  const det = c00 * c11 - c01 * c01;
  let al = det ? (x0 * c11 - x1 * c01) / det : total / 3;
  let ar = det ? (c00 * x1 - c01 * x0) / det : total / 3;
  if (!(al > 0) || !(ar > 0)) {
    al = ar = total / 3;
  }
  return [
    p0,
    [p0[0] + t0[0] * al, p0[1] + t0[1] * al],
    [p3[0] + t1[0] * ar, p3[1] + t1[1] * ar],
    p3,
  ];
}

/** Largest distance from the source run to its fitted cubic, sampled. */
function fitError(fit, src) {
  const fitPts = Array.from({ length: 65 }, (_, i) => pointAt(fit, i / 64));
  return Math.max(
    ...src
      .flatMap((seg) => Array.from({ length: 9 }, (_, i) => pointAt(seg, i / 8)))
      .map((p) => Math.min(...fitPts.map((q) => dist(p, q)))),
  );
}

/** Merges the adjacent pair whose fitted cubic deviates least, until at most `max` segments remain. */
function reduce(segs, max) {
  const runs = segs.map((s) => ({ seg: s, src: [s] }));
  while (runs.length > max) {
    const candidates = runs.slice(0, -1).map((run, i) => {
      const src = [...run.src, ...runs[i + 1].src];
      const seg = fitRun(src);
      // A sharp joint inside the merged run would be lost, so it costs extra.
      const corner = jointAngle(run.seg, runs[i + 1].seg) > 30 ? 1 : 0;
      return { i, src, seg, score: fitError(seg, src) + corner };
    });
    const best = candidates.reduce((a, b) => (b.score < a.score ? b : a));
    runs.splice(best.i, 2, { seg: best.seg, src: best.src });
  }
  return runs.map((r) => r.seg);
}

/**
 * Resamples a subpath to exactly `count` segments. Native anchors are kept (so sharp corners stay
 * sharp); extra anchors are spread by arc length. Strokes with too many native segments are first
 * reduced by fitting smooth runs.
 */
export function resample(input, count) {
  const segs = input.length > count ? reduce(input, count) : input;
  const lens = segs.map(segLength);
  const total = lens.reduce((a, b) => a + b, 0);
  if (total < 1e-6) {
    return Array.from({ length: count }, () => segs[0].slice());
  }
  // Each native segment gets at least one piece; the rest go by largest remainder of arc length.
  const extra = count - segs.length;
  const ideal = lens.map((l) => (l / total) * extra);
  const alloc = ideal.map(Math.floor);
  const left = extra - alloc.reduce((a, b) => a + b, 0);
  ideal
    .map((v, i) => ({ i, r: v - Math.floor(v) + lens[i] * 1e-9 }))
    .sort((a, b) => b.r - a.r)
    .slice(0, left)
    .forEach(({ i }) => alloc[i]++);
  return segs.flatMap((s, i) => splitEven(s, alloc[i] + 1));
}

export const subpathLength = (segs) => segs.reduce((a, s) => a + segLength(s), 0);
