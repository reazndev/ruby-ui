#!/usr/bin/env node
/**
 * Navigation benchmark: clicks sidebar links in a served showcase and times click → first frame
 * that paints the new page. Run against a production build:
 *
 *   npx ng build showcase && node tools/perf/serve.mjs dist/showcase/browser 4290 &
 *   node tools/perf/nav-bench.mjs --base http://127.0.0.1:4290 [--pages a,b] [--all] [--runs 3]
 *        [--speed 0] [--cpu 4] [--json out.json]
 *
 * --cpu throttles the CPU (4 ≈ a mid-range laptop on battery). The click is a real pointer click
 * on a hovered link, so intent prefetching runs as it would for a person.
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.cwd() + '/node_modules/playwright-core');

const arg = (name, fallback) => {
  const i = process.argv.indexOf('--' + name);
  return i < 0 ? fallback : (process.argv[i + 1] ?? true);
};
const BASE = arg('base', 'http://127.0.0.1:4290');
const RUNS = Number(arg('runs', 3));
const CPU = Number(arg('cpu', 1));
const SPEED = arg('speed', null);
export const SAMPLE = [
  'button', 'tabs', 'accordion', 'carousel', 'input', 'select', 'table', 'menu', 'dialog',
  'switch', 'card', 'toast', 'sidebar', 'date-picker', 'slider', 'tree',
  'line-chart', 'toggle-group', 'stepper', 'code-block',
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
if (SPEED !== null) await page.addInitScript((s) => localStorage.setItem('ru-speed', s), String(SPEED));
await page.goto(BASE + '/installation');
await page.waitForSelector('a[rubySidebarItem]');
await page.waitForTimeout(2000);
const known = await page.evaluate(() => [...document.querySelectorAll('a[rubySidebarItem]')].map((a) => new URL(a.href).pathname.slice(1)));
let pages = arg('all', false) ? known : String(arg('pages', SAMPLE.join(','))).split(',');
pages = pages.filter((p) => known.includes(p));
if (CPU > 1) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
}

/** Clicks the sidebar link to `path` and resolves with timings in ms from the click. */
async function visit(path) {
  const link = page.locator(`a[rubySidebarItem][href="/${path}"]`).first();
  await link.scrollIntoViewIfNeeded({ timeout: 5000 });
  await link.hover({ timeout: 5000 });
  await page.waitForTimeout(250);
  const armed = page.evaluate((path) => new Promise((done) => {
    const old = document.querySelector('#sc-main h1');
    let t0 = 0;
    const r = {};
    addEventListener('pointerdown', () => { t0 = performance.now(); }, { once: true, capture: true });
    const tick = () => {
      if (t0) {
        const now = performance.now();
        const fresh = document.querySelector('#sc-main h1');
        if (r.dom === undefined && fresh && fresh !== old && location.pathname === '/' + path) r.dom = now - t0;
        else if (r.dom !== undefined && r.paint === undefined) {
          // This frame starts after the one that drew the new page.
          r.paint = now - t0;
          return setTimeout(() => done(r), 0);
        }
        if (now - t0 > 5000) return done(r);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), path);
  await page.mouse.down({ button: 'left' });
  await page.mouse.up({ button: 'left' });
  const r = await Promise.race([armed, new Promise((done) => setTimeout(() => done({}), 8000))]);
  await page.waitForTimeout(500);
  return r;
}

const results = {};
for (let run = 0; run < RUNS; run++) {
  for (const p of pages) {
    // Bounce through a neutral page so every target is a fresh build, as on a first visit.
    await visit(p === 'installation' ? 'button' : 'installation').catch(() => {});
    const r = await visit(p).catch((e) => ({ error: String(e).split('\n')[0] }));
    if (process.env.VERBOSE) console.error(run, p, JSON.stringify(r));
    (results[p] ??= []).push(r);
  }
}
await browser.close();

const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
// Runs that never saw the page (a missed click) are left out and counted.
const rows = Object.entries(results).map(([p, rs]) => {
  const ok = rs.filter((r) => r.paint !== undefined);
  return { page: p, dom: ok.length ? median(ok.map((r) => r.dom)) : 9999, paint: ok.length ? median(ok.map((r) => r.paint)) : 9999, missed: rs.length - ok.length };
});
rows.sort((a, b) => b.paint - a.paint);
for (const r of rows) console.log(r.page.padEnd(22), 'dom', String(Math.round(r.dom)).padStart(5), 'paint', String(Math.round(r.paint)).padStart(5), r.missed ? `(${r.missed} missed)` : '');
const all = rows.map((r) => r.paint).sort((a, b) => a - b);
const summary = { pages: rows.length, median: Math.round(median(all)), p90: Math.round(all[Math.floor(all.length * 0.9)] ?? 0), max: Math.round(all.at(-1) ?? 0), under100: rows.filter((r) => r.paint < 100).length };
console.log(JSON.stringify(summary));
const out = arg('json', null);
if (out) writeFileSync(out, JSON.stringify({ summary, rows }, null, 2));
