import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.cwd() + '/node_modules/playwright-core');
const [base, name, dir] = process.argv.slice(2);
const b = await chromium.launch();
for (const theme of ['light', 'dark']) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.addInitScript((t) => { localStorage.setItem('ru-theme', t); localStorage.setItem('ru-speed', '0'); }, theme);
  await p.goto(base + '/table'); await p.waitForSelector('ruby-table tbody tr.ruby-table-row'); await p.waitForTimeout(4000);
  await p.screenshot({ path: `${dir}/${name}-table-${theme}.png` }); await p.close();
}
await b.close();
