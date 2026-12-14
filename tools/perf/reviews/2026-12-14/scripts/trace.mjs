import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.cwd() + '/node_modules/playwright-core');
const [base, mode] = process.argv.slice(2);
const browser = await chromium.launch();
const tot = {}; let wall = 0; const N = 3;
for (let i = 0; i < N; i++) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const cdp = await page.context().newCDPSession(page);
  await page.goto(base + '/installation'); await page.waitForSelector('#sc-main h1'); await page.waitForTimeout(2000);
  const link = (p) => page.locator(`a[rubySidebarItem][href="/${p}"]`).first();
  if (mode === 'revisit') { await link('table').click(); await page.waitForSelector('ruby-table tbody tr'); await page.waitForTimeout(1500); await link('installation').click(); await page.waitForTimeout(1500); }
  await link('table').scrollIntoViewIfNeeded(); await link('table').hover(); await page.waitForTimeout(250);
  const events = []; cdp.on('Tracing.dataCollected', ({ value }) => events.push(...value));
  await cdp.send('Tracing.start', { categories: 'devtools.timeline,blink.user_timing,v8.execute' });
  const t = page.evaluate(() => new Promise((ok) => addEventListener('click', () => { performance.mark('c0'); const t0 = performance.now();
    const tick = () => { const r = document.querySelector('#sc-main router-outlet + * ruby-table tbody tr'); if (r && !r.closest('[inert]')) { requestAnimationFrame(() => requestAnimationFrame(() => { performance.mark('c1'); ok(performance.now() - t0); })); } else requestAnimationFrame(tick); };
    requestAnimationFrame(tick); }, { once: true, capture: true })));
  await page.mouse.down(); await page.mouse.up(); wall += await t;
  const done = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done;
  const c0 = events.find((e) => e.name === 'c0'), c1 = events.find((e) => e.name === 'c1');
  const main = events.filter((e) => e.pid === c0.pid && e.tid === c0.tid && e.ph === 'X' && e.ts >= c0.ts && e.ts <= c1.ts);
  for (const e of main) { const k = { FunctionCall: 'script', EvaluateScript: 'script', TimerFire: 'script', FireAnimationFrame: 'script', EventDispatch: 'script', RunMicrotasks: 'script', v8_compile: 'compile', 'v8.compile': 'compile',
      UpdateLayoutTree: 'style', Layout: 'layout', PrePaint: 'paint', Paint: 'paint', Layerize: 'paint', Commit: 'paint', ParseHTML: 'parse' }[e.name]; if (k) tot[k] = (tot[k] ?? 0) + e.dur / 1000; }
  await page.close();
}
console.log(mode, 'wall(click→row+2rAF) avg', Math.round(wall / N), Object.fromEntries(Object.entries(tot).map(([k, v]) => [k, Math.round(v / N)])), '(script includes nested style/layout when forced)');
await browser.close();
