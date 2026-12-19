// Screenshot a built page. Usage:
//   node tools/shoot.js <page.html|http url> <light|dark> <width> <out.png> [css selector] [setup js]
// SPEED=0..3 sets the motion speed (showcase reads localStorage ru-speed).
// Prints console errors and horizontal overflow. "setup js" runs in the page before the capture.
const path = require('path');

const { launch, newPage } = require('./playwright.cjs');
async function capture(p, sel, out, errs) {
  const target = sel ? await p.$(sel) : null;
  if (sel && !target) {
    errs.push(`selector not found: ${sel}`);
  }
  if (target) {
    await target.screenshot({ path: out });
  } else {
    await p.screenshot({ path: out, fullPage: true });
  }
}

(async () => {
  const [page, mode = 'light', width = '1280', out = 'shot.png', sel, setup] =
    process.argv.slice(2);
  const browser = await launch();
  const p = await newPage(browser, {
    mode,
    width,
    speed: process.env.SPEED || '',
    dpr: process.env.DPR || 1,
  });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(/^https?:/.test(page) ? page : `file://${path.resolve(page)}`);
  await p.waitForTimeout(1500);
  if (setup) {
    await p.evaluate(setup);
    await p.waitForTimeout(900);
  }
  await capture(p, sel, out, errs);
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  console.log(
    `${out} overflow=${overflow} ${errs.length ? 'ERRORS: ' + errs.join(' | ') : 'no errors'}`,
  );
  await browser.close();
})();
