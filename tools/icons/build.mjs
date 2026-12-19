// Builds the ruby-ui icon set from Lucide and Hugeicons into projects/ui/src/lib/icons/set/.
//
//   mkdir -p /tmp/icons && cd /tmp/icons
//   npm pack lucide-static @hugeicons/core-free-icons
//   mkdir lucide hugeicons
//   tar xzf lucide-static-*.tgz -C lucide && tar xzf hugeicons-core-free-icons-*.tgz -C hugeicons
//   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON tools/icons/build.mjs /tmp/icons/lucide/package /tmp/icons/hugeicons/package
//
// Every icon is a concept (`rubyHouse`) with up to one drawing per source: Lucide and Hugeicons,
// paired by name (docs/icons.md). Each drawing is exactly RUBY_ICON_STROKES strokes of
// RUBY_ICON_SEGMENTS cubics, so any drawing morphs into any other.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resample, svgToSubpaths } from './geometry.mjs';
import {
  decodeStrokes,
  encodeStrokes,
  RUBY_ICON_SEGMENTS,
  RUBY_ICON_STROKES,
} from '../../projects/ui/src/lib/icons/format.ts';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const [lucideDir, hugeDir] = process.argv.slice(2);
if (
  !lucideDir ||
  !hugeDir ||
  !fs.existsSync(path.join(lucideDir, 'icons')) ||
  !fs.existsSync(path.join(hugeDir, 'dist/esm'))
) {
  console.error(
    'Usage: node tools/icons/build.mjs <unpacked lucide-static dir> <unpacked @hugeicons/core-free-icons dir>',
  );
  process.exit(1);
}
const version = (dir) =>
  JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')).version;
const versions = { lucide: version(lucideDir), hugeicons: version(hugeDir) };

// ---------------------------------------------------------------------------------------------
// Geometry: SVG markup to RUBY_ICON_STROKES strokes of RUBY_ICON_SEGMENTS cubics.

const anchors = (segs) => [segs[0][0], ...segs.map((s) => s[3])];
const centroid = (pts) => [
  pts.reduce((a, p) => a + p[0], 0) / pts.length,
  pts.reduce((a, p) => a + p[1], 0) / pts.length,
];
const reverse = (segs) => segs.map((s) => [...s].reverse()).reverse();
const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-3;

/** Screen-clockwise strokes give a positive shoelace area in y-down coordinates. */
const signedArea = (pts) =>
  pts.reduce(
    (a, p, i) => a + p[0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * p[1],
    0,
  );

/**
 * Canonical orientation so morphs between icons start from comparable points:
 * closed strokes run clockwise from the anchor nearest 12 o'clock; open strokes start at the
 * end nearest the top-left.
 */
function orient(input, closed) {
  let segs = input;
  if (!closed) {
    const key = (p) => p[0] + p[1] + p[1] * 1e-3;
    return key(segs.at(-1)[3]) < key(segs[0][0]) ? reverse(segs) : segs;
  }
  if (signedArea(anchors(segs)) < 0) {
    segs = reverse(segs);
  }
  const c = centroid(anchors(segs).slice(1));
  const fromTop = (p) => {
    const a = Math.atan2(p[1] - c[1], p[0] - c[0]) + Math.PI / 2;
    return Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
  };
  const starts = segs.map((s) => fromTop(s[0]));
  const k = starts.indexOf(Math.min(...starts));
  return [...segs.slice(k), ...segs.slice(0, k)];
}

/** Reading order: top band first, then left to right. */
function order(strokes) {
  return strokes
    .map((segs) => ({ segs, c: centroid(anchors(segs)) }))
    .sort((a, b) => Math.round(a.c[1] * 2) - Math.round(b.c[1] * 2) || a.c[0] - b.c[0])
    .map((s) => s.segs);
}

const flatten = (segs) =>
  [segs[0][0], ...segs.flatMap((s) => [s[1], s[2], s[3]])].flatMap((p) => [
    +p[0].toFixed(2),
    +p[1].toFixed(2),
  ]);

const bounds = (segs) => {
  const pts = segs.flat();
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

/**
 * Hugeicons fills its dots with a short line inside a small ring (`M5 4.5V5` inside a circle of
 * radius 1). At our stroke width the ring alone reads as the dot, so the line is dropped; it
 * would otherwise take a stroke of its own.
 */
function dropDotFills(subpaths) {
  const rings = subpaths.filter((s) => {
    const [x0, y0, x1, y1] = bounds(s.segs);
    return s.closed && x1 - x0 <= 3 && y1 - y0 <= 3;
  });
  return subpaths.filter((s) => {
    if (s.closed) {
      return true;
    }
    const [x0, y0, x1, y1] = bounds(s.segs);
    return !rings.some((r) => {
      const [a0, b0, a1, b1] = bounds(r.segs);
      return x0 >= a0 && y0 >= b0 && x1 <= a1 && y1 <= b1;
    });
  });
}

/** Packed stroke data for an SVG, or the reason it does not fit the format. */
function draw(svg) {
  const subpaths = dropDotFills(svgToSubpaths(svg));
  if (subpaths.length > RUBY_ICON_STROKES) {
    return { skip: `${subpaths.length} strokes` };
  }
  const strokes = order(
    subpaths.map((s) => {
      const segs = resample(s.segs, RUBY_ICON_SEGMENTS);
      return orient(segs, s.closed || near(segs[0][0], segs.at(-1)[3]));
    }),
  );
  return { data: encodeStrokes(strokes.map(flatten)) };
}

// ---------------------------------------------------------------------------------------------
// Sources.

const skipped = { lucide: [], hugeicons: [] };

/** Lucide: canonical names come from tags.json; other SVG files with the same body are aliases. */
function readLucide() {
  const names = Object.keys(JSON.parse(fs.readFileSync(path.join(lucideDir, 'tags.json'), 'utf8')));
  const svg = (n) => fs.readFileSync(path.join(lucideDir, 'icons', `${n}.svg`), 'utf8');
  const body = (n) => svg(n).replace(/<!--.*?-->|class="[^"]*"/gs, '');
  const canonical = new Map(names.map((n) => [body(n), n]));
  const aliases = new Map(names.map((n) => [n, []]));
  for (const file of fs.readdirSync(path.join(lucideDir, 'icons'))) {
    const n = file.slice(0, -4);
    const c = !aliases.has(n) && canonical.get(body(n));
    if (c) {
      aliases.get(c).push(n);
    }
  }
  const icons = new Map();
  for (const name of names) {
    const d = draw(svg(name));
    if (d.skip) {
      skipped.lucide.push(`${name} (${d.skip})`);
    } else {
      icons.set(name, { ref: name, data: d.data, aliases: aliases.get(name) });
    }
  }
  return icons;
}

const kebab = (s) =>
  s
    .replace(/([a-z])([A-Z0-9])/g, '$1-$2')
    .replace(/([0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();
/** Hugeicons numbers its style variants (home-01 … home-13); the base name is the concept. */
const variantOf = (name) => {
  const m = name.match(/^(.*?)-?(\d+)$/);
  return m && m[1] ? { base: m[1], n: +m[2] } : { base: name, n: 0 };
};

/**
 * Hugeicons: the free stroke-rounded set ships each icon as a JS array of [tag, attrs]. Icons
 * with filled shapes are skipped (the format only strokes). Returns each concept (base name)
 * with its numbered variants; `pick` chooses one of them.
 */
function readHugeicons() {
  const dir = path.join(hugeDir, 'dist/esm');
  const byBase = new Map();
  for (const file of fs.readdirSync(dir).filter((f) => /Icon\.js$/.test(f))) {
    const src = fs.readFileSync(path.join(dir, file), 'utf8').match(/= (\[[\s\S]*\]);\n/);
    if (!src) {
      continue;
    }
    const name = kebab(file.replace(/Icon\.js$/, ''));
    const nodes = Function(`return ${src[1]}`)();
    if (nodes.some(([, a]) => a.fill && a.fill !== 'none')) {
      skipped.hugeicons.push(`${name} (filled)`);
      continue;
    }
    const attr = (k, v) => `${kebab(k)}="${v}"`;
    const svg = nodes
      .map(
        ([tag, a]) =>
          `<${tag} ${Object.entries(a)
            .filter(([k]) => k !== 'key')
            .map(([k, v]) => attr(k, v))
            .join(' ')}/>`,
      )
      .join('');
    const d = draw(svg);
    if (d.skip) {
      skipped.hugeicons.push(`${name} (${d.skip})`);
      continue;
    }
    const { base, n } = variantOf(name);
    if (!byBase.has(base)) {
      byBase.set(base, []);
    }
    byBase.get(base).push({ base, ref: name, data: d.data, n });
  }
  for (const variants of byBase.values()) {
    variants.sort((a, b) => a.n - b.n);
  }
  return byBase;
}

/** Anchor points of a drawing: the start of each stroke and the end of each segment. */
const anchorCloud = (data) =>
  decodeStrokes(data).flatMap((pts) =>
    Array.from({ length: RUBY_ICON_SEGMENTS + 1 }, (_, k) => [pts[k * 6], pts[k * 6 + 1]]),
  );
/** Symmetric mean distance between two drawings' anchors: 0 for the same shape. */
function distance(a, b) {
  const one = (p, q) =>
    p.reduce((sum, [x, y]) => sum + Math.min(...q.map(([u, v]) => Math.hypot(x - u, y - v))), 0) /
    p.length;
  const [p, q] = [anchorCloud(a), anchorCloud(b)];
  return one(p, q) + one(q, p);
}

/**
 * One drawing per concept: for a pair, the Hugeicons variant closest in shape to the Lucide
 * drawing, so the sets look alike and switching morphs little; otherwise variant 01 (Hugeicons'
 * main drawing), then the unnumbered one, then the lowest number.
 */
function pick(variants, lucideData) {
  if (lucideData) {
    return variants
      .map((v) => ({ v, d: distance(v.data, lucideData) }))
      .sort((a, b) => a.d - b.d)[0].v;
  }
  return variants.find((v) => v.n === 1) ?? variants[0];
}

// ---------------------------------------------------------------------------------------------
// Pairing.

/** Hand-made pairs, `lucide-name hugeicons-name`, for concepts whose names differ. */
function readPairs() {
  return new Map(
    fs
      .readFileSync(path.join(here, 'pairs.txt'), 'utf8')
      .split('\n')
      .map((l) => l.replace(/#.*/, '').trim())
      .filter(Boolean)
      .map((l) => l.split(/\s+/)),
  );
}

const lucide = readLucide();
const huge = readHugeicons();
const pairs = readPairs();
const hugeByRef = new Map([...huge.values()].flat().map((h) => [h.ref, h]));
// Names compare without dashes: Hugeicons' grid-2x-2-check is Lucide's grid-2x2-check.
const compact = (name) => name.replace(/-/g, '');
const hugeByCompact = new Map([...huge].map(([base, variants]) => [compact(base), variants]));

/**
 * The Hugeicons variants that could pair with a Lucide icon: a hand-made pair first (a base name
 * or an exact variant), then the same name (or one of its aliases), then the name without
 * Lucide's number (trash-2 to trash).
 */
function candidates(name, icon) {
  const manual = pairs.get(name);
  if (manual === '-') {
    return undefined;
  }
  if (manual) {
    const exact = hugeByRef.get(manual);
    const found = exact ? [exact] : huge.get(manual);
    if (!found) {
      throw new Error(`pairs.txt: Hugeicons has no usable icon ${manual} (for ${name})`);
    }
    return found;
  }
  for (const n of [name, ...icon.aliases]) {
    const found = hugeByCompact.get(compact(n));
    if (found) {
      return found;
    }
  }
  for (const n of [name, ...icon.aliases]) {
    const { base, n: num } = variantOf(n);
    const found = num && hugeByCompact.get(compact(base));
    if (found) {
      return found;
    }
  }
  return undefined;
}

const concepts = new Map();
/** Hugeicons concepts (base names) already drawn as part of a Lucide concept. */
const used = new Set();
for (const [name, icon] of lucide) {
  const found = candidates(name, icon);
  const h = found && pick(found, icon.data);
  if (h) {
    used.add(h.base);
  }
  concepts.set(name, { name, lucide: icon, hugeicons: h });
}
// Lucide's names and aliases (ellipsis is also more-horizontal) belong to Lucide's concepts.
const lucideNames = new Set([...lucide].flatMap(([n, i]) => [n, ...i.aliases]).map(compact));
for (const [base, variants] of huge) {
  // A Hugeicons icon named like a Lucide one or its alias is another drawing of that concept,
  // which already has its Hugeicons drawing: one per set.
  if (used.has(base) || lucideNames.has(compact(base))) {
    continue;
  }
  // A Hugeicons-only concept takes its base name, unless Lucide already uses it for another icon.
  const name = concepts.has(base) ? `${base}-hugeicons` : base;
  concepts.set(name, { name, hugeicons: pick(variants) });
}

for (const [l] of pairs) {
  if (!lucide.has(l)) {
    throw new Error(`pairs.txt: Lucide has no usable icon ${l}`);
  }
}

// ---------------------------------------------------------------------------------------------
// Output: one file per icon (with its aliases). Bundlers split chunks by file, so this keeps an
// icon used on one lazy page out of the main bundle, and RUBY_ICONS lives in a file of its own.

const exportName = (name) => 'ruby' + name.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
const drawing = (source, d) => `{ source: '${source}', ref: '${d.ref}', data: '${d.data}' }`;
/** Lucide's other names for an icon (more-horizontal for ellipsis), unless a concept has the name. */
const taken = new Set([...concepts.keys()].map((n) => exportName(n)));
const aliasLines = (c) =>
  (c.lucide?.aliases ?? [])
    .filter((a) => !taken.has(exportName(a)) && taken.add(exportName(a)))
    .map((a) => `export const ${exportName(a)}: RubyIconData = ${exportName(c.name)};`);

const header = `// Generated by tools/icons/build.mjs from lucide-static ${versions.lucide} (ISC) and @hugeicons/core-free-icons ${versions.hugeicons} (MIT), see ../LICENSE. Do not edit by hand.`;
const sorted = [...concepts.values()].sort((a, b) => (a.name < b.name ? -1 : 1));

const lib = path.join(root, 'projects/ui/src/lib/icons');
const setDir = path.join(lib, 'set');
fs.rmSync(setDir, { recursive: true, force: true });
fs.mkdirSync(setDir);
for (const c of sorted) {
  const parts = [`name: '${c.name}'`];
  if (c.lucide) {
    parts.push(`lucide: ${drawing('lucide', c.lucide)}`);
  }
  if (c.hugeicons) {
    parts.push(`hugeicons: ${drawing('hugeicons', c.hugeicons)}`);
  }
  fs.writeFileSync(
    path.join(setDir, `${c.name}.ts`),
    [
      `import type { RubyIconData } from '../format';`,
      '',
      `export const ${exportName(c.name)}: RubyIconData = { ${parts.join(', ')} };`,
      ...aliasLines(c),
      '',
    ].join('\n'),
  );
}

const both = sorted.filter((c) => c.lucide && c.hugeicons).length;
const onlyLucide = sorted.filter((c) => !c.hugeicons).length;
const onlyHuge = sorted.filter((c) => !c.lucide).length;
const summary = [
  header.replace('../LICENSE', 'LICENSE'),
  `// ${sorted.length} icons: ${both} in both sets, ${onlyLucide} Lucide only, ${onlyHuge} Hugeicons only.`,
  `// Each drawing is ${RUBY_ICON_STROKES} strokes × ${RUBY_ICON_SEGMENTS} cubic segments (docs/icons.md).`,
];
fs.writeFileSync(
  path.join(lib, 'icons.ts'),
  [
    ...summary,
    ...sorted.map((c) => `export * from './set/${c.name}';`),
    `export { RUBY_ICONS } from './all';`,
    '',
  ].join('\n'),
);
const ids = sorted.map((c) => exportName(c.name));
fs.writeFileSync(
  path.join(lib, 'all.ts'),
  [
    ...summary,
    `import type { RubyIconData } from './format';`,
    ...sorted.map((c) => `import { ${exportName(c.name)} } from './set/${c.name}';`),
    '',
    '/** Every icon, once (no aliases). Importing it pulls in the whole set (several MB). */',
    `export const RUBY_ICONS: readonly RubyIconData[] = [`,
    ...ids.map((id) => `  ${id},`),
    '];',
    '',
  ].join('\n'),
);

// The showcase's Icons page fetches the whole set as data. Importing RUBY_ICONS there would put
// every icon in the main bundle: bundlers place a file in the main chunk when the main entry can
// reach it, and every icon file is reachable through the library's barrel.
const json = sorted.map((c) => ({
  name: c.name,
  ...(c.lucide && { lucide: { source: 'lucide', ref: c.lucide.ref, data: c.lucide.data } }),
  ...(c.hugeicons && {
    hugeicons: { source: 'hugeicons', ref: c.hugeicons.ref, data: c.hugeicons.data },
  }),
}));
fs.writeFileSync(path.join(root, 'projects/showcase/public/icons.json'), JSON.stringify(json));

const size = fs.readdirSync(setDir).reduce((a, f) => a + fs.statSync(path.join(setDir, f)).size, 0);
console.log(
  `${sorted.length} icons (${both} paired, ${onlyLucide} Lucide only, ${onlyHuge} Hugeicons only) -> ${path.relative(root, setDir)}/ (${(size / 1024 / 1024).toFixed(1)} MB)`,
);
console.log(`Skipped Lucide (${skipped.lucide.length}): ${skipped.lucide.join(', ')}`);
console.log(`Skipped Hugeicons (${skipped.hugeicons.length}): ${skipped.hugeicons.join(', ')}`);
