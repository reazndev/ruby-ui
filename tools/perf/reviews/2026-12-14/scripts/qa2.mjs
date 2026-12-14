import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.cwd() + '/node_modules/playwright-core');
const [base, name] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const out = { build: name };
await page.goto(base + '/table');
await page.waitForSelector('ruby-table tbody tr.ruby-table-row');
await page.waitForTimeout(1500);
// Keep-alive: same host element after leaving and returning, by sidebar clicks, for 3 routes.
const reuse = [];
for (const [path, away] of [['table', 'installation'], ['button', 'switch'], ['accordion', 'card']]) {
  await page.locator(`a[rubySidebarItem][href="/${path}"]`).first().click().catch(() => {});
  await page.waitForTimeout(1200);
  await page.evaluate(() => { document.querySelector('#sc-main router-outlet + *').__mark = 1; });
  await page.locator(`a[rubySidebarItem][href="/${away}"]`).first().click();
  await page.waitForTimeout(1200);
  await page.locator(`a[rubySidebarItem][href="/${path}"]`).first().click();
  await page.waitForTimeout(1200);
  reuse.push(path + ':' + (await page.evaluate(() => document.querySelector('#sc-main router-outlet + *').__mark === 1)));
}
out.keepAliveSameHost = reuse;
// Collapsible: click the trigger that controls the first content and watch its markers.
await page.goto(base + '/collapsible');
await page.waitForTimeout(2000);
const res = await page.evaluate(async () => {
  const c = document.querySelector('#sc-main ruby-collapsible-content');
  const id = c.id; const t = id && document.querySelector(`[aria-controls="${id}"]`);
  if (!t) return 'no trigger for ' + id;
  const a = () => [...c.attributes].map((x) => x.name).filter((n) => /^data-(open|closed|enter|exit)/.test(n)).join(' ');
  const log = [a()];
  t.click(); await new Promise((r) => setTimeout(r, 60)); log.push('opening:' + a());
  await new Promise((r) => setTimeout(r, 1500)); log.push('open:' + a());
  t.click(); await new Promise((r) => setTimeout(r, 60)); log.push('closing:' + a());
  await new Promise((r) => setTimeout(r, 1500)); log.push('closed:' + a());
  return log.join(' | ');
});
out.collapsible = res;
await browser.close();
console.log(JSON.stringify(out));
