import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const [base = 'http://127.0.0.1:4951', out = 'dist/plain-checks'] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const mode of ['light', 'dark']) {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: mode });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on('pageerror', (err) => errors.push(err.message));
    p.on('response', (r) => {
      if (!r.ok()) errors.push(r.url() + ':' + r.status());
    });
    const capture = async (route, sel) => {
      const el = p.locator(sel).first();
      await el.waitFor();
      await p.evaluate(() => document.fonts.ready.then(() => {}));
      await p.waitForTimeout(800);
      const content = await el.evaluate((n) => ({
        text: n.textContent.slice(0, 45),
        d: n.getAttribute('d')?.slice(0, 52),
        rect: n.getBoundingClientRect().toJSON(),
        bg: getComputedStyle(document.body).backgroundColor,
      }));
      assert.ok(content.rect.width > 0 && content.rect.height > 0 && content.rect.top < 900);
      console.log(mode, route, JSON.stringify(content));
      await p.screenshot({ path: out + '/' + mode + '-' + route + '.png' });
    };
    await p.goto(base + '/installation');
    await capture('installation', 'ruby-code-block code > :first-child');
    const handler = p.getByRole('tab', { name: 'Handler' }),
      payload = p.getByRole('tab', { name: 'Payload' });
    await handler.focus();
    await p.keyboard.press('ArrowRight');
    await p.keyboard.press('Enter');
    await p.waitForFunction(
      () =>
        document.querySelector('[role="tab"][aria-selected="true"]')?.textContent?.trim() ===
        'Payload',
    );
    await p.getByText('"evt_0187"', { exact: false }).first().waitFor();
    await p.locator('nav a[href="/table"]').click();
    await capture('table', 'ruby-table tbody tr');
    assert.equal(await p.locator('ruby-table tbody tr').count(), 8);
    const col = p.getByRole('button', { name: 'Endpoint', exact: true });
    await col.focus();
    await p.keyboard.press('Enter');
    await p.waitForFunction(() =>
      document.querySelector('tbody tr')?.textContent.includes('/accounts'),
    );
    await p.locator('th[aria-sort="ascending"]').waitFor();
    const box = p.getByRole('checkbox').nth(1);
    await box.focus();
    await p.keyboard.press('Space');
    await p.getByText('1 of 8 endpoints selected').waitFor();
    await p.locator('nav a[href="/chart"]').click();
    await capture('chart', 'ruby-line-chart .ruby-chart-line[d]');
    assert.equal(await p.locator('ruby-line-chart .ruby-chart-line[d]').count(), 2);
    const plot = p.locator('.ruby-chart-body');
    await plot.focus();
    await p.keyboard.press('ArrowRight');
    await p.locator('.ruby-chart-tip-title').filter({ hasText: 'Tue' }).waitFor();
    const legend = p.locator('.ruby-chart-legend button').first();
    await legend.focus();
    await p.keyboard.press('Enter');
    await p.locator('.ruby-chart-legend button[aria-pressed="false"]').waitFor();
    assert.deepEqual(errors, []);
    console.log('PASS', mode);
    await p.close();
  }
} finally {
  await browser.close();
}
