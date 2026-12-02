// Screenshot a built page. Usage:
//   node tools/shoot.js <page.html|http url> <light|dark> <width> <out.png> [css selector] [setup js]
// SPEED=0..5 sets the motion speed (showcase reads localStorage ru-speed).
// Prints console errors and horizontal overflow. "setup js" runs in the page before the capture.
const path = require('path');
const { chromium } = require(path.join(__dirname, '../../node_modules/playwright-core'));
(async () => {
  const [page, mode = 'light', width = '1280', out = 'shot.png', sel, setup] = process.argv.slice(2);
  // Playwright finds the browser build that matches its version (`npx playwright-core install chromium`).
  // CHROME overrides it with a path to any Chrome or Chromium binary.
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const p = await browser.newPage({ viewport: { width: +width, height: 900 }, colorScheme: mode, deviceScaleFactor: +(process.env.DPR || 1) });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.addInitScript((speed) => { try { localStorage.clear(); if (speed) localStorage.setItem('ru-speed', speed); } catch {} }, process.env.SPEED || '');
  await p.goto(/^https?:/.test(page) ? page : `file://${path.resolve(page)}`);
  await p.waitForTimeout(1500);
  if (setup) { await p.evaluate(setup); await p.waitForTimeout(900); }
  const target = sel ? await p.$(sel) : null;
  if (sel && !target) errs.push(`selector not found: ${sel}`);
  await (target || p).screenshot({ path: out, ...(target ? {} : { fullPage: true }) });
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  console.log(`${out} overflow=${overflow} ${errs.length ? 'ERRORS: ' + errs.join(' | ') : 'no errors'}`);
  await browser.close();
})();
