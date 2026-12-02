// Builds the showcase favicon from the library's own shape engine: a ruby G2 card with its
// top-right corner notched around a round corner button, the notch card in miniature.
// Usage: node sketch/tools/favicon.cjs
// Writes projects/showcase/public/{favicon.svg, favicon.ico, apple-touch-icon.png}.
const fs = require('fs'), path = require('path');
const repo = path.join(__dirname, '../..');
const ts = require(path.join(repo, 'node_modules/typescript'));

// Load the framework-free shape files straight from the library source.
const shapeDir = path.join(repo, 'projects/ui/src/lib/foundations/shape');
const cache = {};
function load(name) {
  if (cache[name]) return cache[name];
  const src = fs.readFileSync(path.join(shapeDir, name + '.ts'), 'utf8');
  const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', js)((p) => load(p.replace('./', '')), mod, mod.exports);
  return (cache[name] = mod.exports);
}
const { shapePath } = load('geometry');
const { notchShape } = load('kinds');

// Tokens: --smooth 0.6, ruby-700 #a50f18, the primary pillow cap (--pri-top/--pri-bot/--pri-ring).
const SMOOTH = 0.6;
const RUBY = '#a50f18', TOP = '#b9393d', RING = '#6e0a10';

const S = 64, PAD = 2, W = S - 2 * PAD, R = 17;
const DOT = 22, GAP = 5;
const ctx = {
  width: W, height: W, radii: [R, R, R, R], targets: [], smooth: SMOOTH,
  target: { x: W - DOT, y: 0, width: DOT, height: DOT, radius: DOT / 2 },
  length: (name, fallback) => ({ '--notch-gap': GAP, '--notch-shoulder': 9 })[name] ?? fallback,
};
const card = shapePath(notchShape(ctx), SMOOTH);
const cx = PAD + W - DOT / 2, cy = PAD + DOT / 2;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}">
  <defs>
    <linearGradient id="cap" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${TOP}"/>
      <stop offset="1" stop-color="${RUBY}"/>
    </linearGradient>
    <linearGradient id="hi" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".45"/>
      <stop offset=".25" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <path id="card" transform="translate(${PAD} ${PAD})" d="${card}"/>
    <clipPath id="cardClip"><use href="#card"/></clipPath>
    <clipPath id="dotClip"><circle cx="${cx}" cy="${cy}" r="${DOT / 2}"/></clipPath>
  </defs>
  <use href="#card" fill="url(#cap)"/>
  <use href="#card" fill="none" stroke="url(#hi)" stroke-width="3" clip-path="url(#cardClip)"/>
  <use href="#card" fill="none" stroke="${RING}" stroke-opacity=".55" stroke-width="2" clip-path="url(#cardClip)"/>
  <circle cx="${cx}" cy="${cy}" r="${DOT / 2}" fill="url(#cap)"/>
  <circle cx="${cx}" cy="${cy}" r="${DOT / 2}" fill="none" stroke="url(#hi)" stroke-width="3" clip-path="url(#dotClip)"/>
  <circle cx="${cx}" cy="${cy}" r="${DOT / 2}" fill="none" stroke="${RING}" stroke-opacity=".55" stroke-width="2" clip-path="url(#dotClip)"/>
</svg>
`;

const out = path.join(repo, 'projects/showcase/public');
fs.writeFileSync(path.join(out, 'favicon.svg'), svg);

// Raster versions: PNGs packed into an .ico (PNG entries), plus the 180px Apple touch icon.
(async () => {
  const { chromium } = require(path.join(repo, 'node_modules/playwright-core'));
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const png = async (size, inset = 0, bg = 'transparent') => {
    await page.setViewportSize({ width: size, height: size });
    const inner = svg.replace('<svg ', `<svg width="${size - 2 * inset}" height="${size - 2 * inset}" `);
    await page.setContent(`<style>html,body{margin:0;background:${bg}}svg{display:block;margin:${inset}px}</style>${inner}`);
    return page.screenshot({ omitBackground: bg === 'transparent', clip: { x: 0, y: 0, width: size, height: size } });
  };
  const sizes = [16, 32, 48];
  const pngs = [];
  for (const s of sizes) pngs.push(await png(s));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  sizes.forEach((s, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(s, e); head.writeUInt8(s, e + 1); head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(pngs[i].length, e + 8); head.writeUInt32LE(offset, e + 12);
    offset += pngs[i].length;
  });
  fs.writeFileSync(path.join(out, 'favicon.ico'), Buffer.concat([head, ...pngs]));
  // iOS draws its own rounded mask, so the touch icon sits on the light ground with room around it.
  fs.writeFileSync(path.join(out, 'apple-touch-icon.png'), await png(180, 22, '#fafafb'));
  await browser.close();
  console.log('favicon.svg, favicon.ico (16/32/48), apple-touch-icon.png');
})();
