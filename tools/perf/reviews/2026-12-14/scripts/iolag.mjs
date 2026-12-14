import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.cwd() + '/node_modules/playwright-core');
const [base, n] = process.argv.slice(2);
const browser = await chromium.launch(); const out = [];
for (let i = 0; i < Number(n); i++) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(base + '/installation'); await page.waitForSelector('#sc-main h1'); await page.waitForTimeout(2000);
  const link = page.locator('a[rubySidebarItem][href="/table"]').first();
  await link.scrollIntoViewIfNeeded(); await link.hover(); await page.waitForTimeout(250);
  const r = page.evaluate(() => new Promise((ok) => addEventListener('click', (e) => { const c = e.timeStamp; const o = {};
    const io = new IntersectionObserver((es) => { for (const x of es) if (x.isIntersecting && o.ioComputed === undefined) { o.ioComputed = x.time - c; o.ioCallback = performance.now() - c;
      requestAnimationFrame(() => { o.nextFrame = performance.now() - c; io.disconnect(); ok(o); }); } });
    const tick = () => { const row = document.querySelector('#sc-main router-outlet + * ruby-table tbody tr'); if (row && !row.closest('[inert]')) { o.inDom = performance.now() - c; io.observe(row);
      requestAnimationFrame(() => { o.domPlus1 = performance.now() - c; }); } else requestAnimationFrame(tick); };
    requestAnimationFrame(tick); }, { once: true, capture: true })));
  await page.mouse.down(); await page.mouse.up(); out.push(await r); await page.close();
}
await browser.close();
const med = (k) => { const v = out.map((o) => o[k]).sort((a, b) => a - b); return Math.round(v[(v.length - 1) >> 1]); };
console.log(JSON.stringify(Object.fromEntries(['inDom', 'domPlus1', 'ioComputed', 'ioCallback', 'nextFrame'].map((k) => [k, med(k)]))));
