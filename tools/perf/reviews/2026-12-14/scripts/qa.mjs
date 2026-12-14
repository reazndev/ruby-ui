// Keyboard, motion, keep-alive and docs checks plus light/dark screenshots for one build.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.cwd() + '/node_modules/playwright-core');
const [base, name, shotDir] = process.argv.slice(2);
const browser = await chromium.launch();
const out = { build: name };
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
let docFetches = 0;
page.on('request', (r) => { if (r.url().includes('component-docs.json')) docFetches++; });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
await page.goto(base + '/table');
await page.waitForSelector('ruby-table tbody tr.ruby-table-row');
await page.waitForTimeout(2500);
const T = 'ruby-table >> nth=0';
const state = () => page.evaluate(() => {
  const t = document.querySelector('ruby-table');
  const rows = [...t.querySelectorAll('tbody tr.ruby-table-row')];
  return {
    sort: [...t.querySelectorAll('th[aria-sort]')].map((th) => th.textContent.trim().split(/\s/)[0] + ':' + th.getAttribute('aria-sort')).filter((s) => !s.endsWith(':none')).join(','),
    first: rows[0]?.textContent.trim().replace(/\s+/g, ' ').slice(0, 30),
    selected: rows.map((r, i) => r.hasAttribute('data-selected') ? i : -1).filter((i) => i >= 0),
    active: document.activeElement?.closest('th, td')?.className + '|' + (document.activeElement?.className || document.activeElement?.tagName),
  };
});
const tabTo = async (pred, max = 120) => {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    if (await page.evaluate(pred)) return i + 1;
  }
  return -1;
};
const steps = [];
const log = async (label) => steps.push({ label, ...(await state()) });
await page.locator('#sc-main h1').click();
await log('start');
const headerBox = await tabTo(() => !!document.activeElement?.closest('ruby-table thead') && !!document.activeElement.closest('ruby-checkbox, [role=checkbox]'));
steps.push({ label: 'tabs to header checkbox', n: headerBox });
await page.keyboard.press('Space'); await page.waitForTimeout(400); await log('space on select-all');
await page.keyboard.press('Space'); await page.waitForTimeout(400); await log('space again (clear)');
const sortBtn = await tabTo(() => document.activeElement?.matches('ruby-table .ruby-table-sort'));
steps.push({ label: 'tabs to first sort button', n: sortBtn });
await page.keyboard.press('Enter'); await page.waitForTimeout(500); await log('enter on sort');
await page.keyboard.press('Space'); await page.waitForTimeout(500); await log('space on sort');
await page.keyboard.press('Enter'); await page.waitForTimeout(500); await log('enter on sort (3rd)');
const rowBox = await tabTo(() => !!document.activeElement?.closest('ruby-table tbody') && !!document.activeElement.closest('ruby-checkbox, [role=checkbox]'));
steps.push({ label: 'tabs to first row checkbox', n: rowBox });
await page.keyboard.press('Space'); await page.waitForTimeout(400); await log('space on row checkbox');
out.keyboard = steps;
const focusRing = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle + '/' + getComputedStyle(document.activeElement.closest('ruby-checkbox') ?? document.activeElement).outlineStyle);
out.focusOutline = focusRing;
// Keep-alive: leave via a landing page and come back by sidebar click.
const before = await state();
await page.locator('a[rubySidebarItem][href="/installation"]').first().click();
await page.waitForTimeout(1200);
await page.locator('a[rubySidebarItem][href="/table"]').first().click();
await page.waitForSelector('ruby-table tbody tr.ruby-table-row');
await page.waitForTimeout(1200);
const after = await state();
out.keepAlive = { before: before.selected.join(',') + ' ' + before.sort, after: after.selected.join(',') + ' ' + after.sort, kept: JSON.stringify(before.selected) === JSON.stringify(after.selected) && before.sort === after.sort };
out.codeAfterReturn = await page.evaluate(() => document.querySelectorAll('#sc-main ruby-code-block, #sc-main [class*=code]').length);
out.docFetches = docFetches;
// Collapsible motion at default speed: markers clear after open and close.
await page.goto(base + '/accordion');
await page.waitForSelector('ruby-collapsible-content, [rubyCollapsibleContent]', { state: 'attached' });
await page.waitForTimeout(1500);
const content = page.locator('#sc-main ruby-collapsible-content, #sc-main [rubyCollapsibleContent]').first();
const attrs = () => content.evaluate((el) => [...el.attributes].map((a) => a.name).filter((n) => n.startsWith('data-')).join(' '));
const trigger = page.locator('#sc-main [ngpCollapsibleTrigger], #sc-main ruby-accordion-trigger button, #sc-main button[aria-expanded]').first();
const m = { initial: await attrs() };
await trigger.click(); await page.waitForTimeout(1500); m.afterToggle1 = await attrs();
await trigger.click(); await page.waitForTimeout(1500); m.afterToggle2 = await attrs();
out.collapsible = m;
// Screenshots, light and dark, settled.
for (const theme of ['light', 'dark']) {
  const p = await ctx.newPage();
  await p.addInitScript((t) => localStorage.setItem('ru-theme', t), theme);
  await p.goto(base + '/table');
  await p.waitForSelector('ruby-table tbody tr.ruby-table-row');
  await p.waitForTimeout(3000);
  await p.screenshot({ path: `${shotDir}/${name}-table-${theme}.png` });
  await p.screenshot({ path: `${shotDir}/${name}-table-${theme}-full.png`, fullPage: true });
  await p.close();
}
out.pageErrors = errors;
await browser.close();
console.log(JSON.stringify(out, null, 1));
