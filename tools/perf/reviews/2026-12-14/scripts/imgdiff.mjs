import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.cwd() + '/node_modules/playwright-core');
const dir = process.argv[2];
const b = await chromium.launch(); const p = await b.newPage();
for (const theme of ['light', 'dark']) for (const [x, y] of [['08cfd213', '48dfa141'], ['48dfa141', '894ffe7'], ['08cfd213', '894ffe7']]) {
  const A = readFileSync(`${dir}/${x}-table-${theme}.png`).toString('base64'), B = readFileSync(`${dir}/${y}-table-${theme}.png`).toString('base64');
  const r = await p.evaluate(async ([A, B]) => {
    const load = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + s; });
    const [a, b] = await Promise.all([load(A), load(B)]);
    const px = (i) => { const c = new OffscreenCanvas(i.width, i.height); const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
    const da = px(a), db = px(b); let n = 0, max = 0, minY = 1e9, maxY = -1, minX = 1e9, maxX = -1;
    for (let k = 0; k < da.length; k += 4) { const d = Math.max(Math.abs(da[k] - db[k]), Math.abs(da[k + 1] - db[k + 1]), Math.abs(da[k + 2] - db[k + 2]));
      if (d > 0) { n++; max = Math.max(max, d); const q = k / 4, yy = Math.floor(q / a.width), xx = q % a.width; minY = Math.min(minY, yy); maxY = Math.max(maxY, yy); minX = Math.min(minX, xx); maxX = Math.max(maxX, xx); } }
    return { size: a.width + 'x' + a.height, diffPx: n, maxDelta: max, box: n ? `${minX},${minY}-${maxX},${maxY}` : null };
  }, [A, B]);
  console.log(theme, x, 'vs', y, JSON.stringify(r));
}
await b.close();
