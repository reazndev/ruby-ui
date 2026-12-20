import assert from 'node:assert/strict';

import { launch, newPage } from '../playwright.cjs';
import { startShowcase } from './serve.mjs';

const browser = await launch();
try {
  const site = await startShowcase(process.argv[2] ?? 'dist/showcase/browser');
  try {
    const page = await newPage(browser, { width: 1440, height: 1050, speed: 0 });
    await page.goto(site.origin);
    const card = page.locator('sc-browse-card:has(a[href="/date-picker"])');
    await card.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    const trigger = card.locator('ruby-date-picker button').first();
    await trigger.click();
    await page.locator('ruby-popover[data-ruby-in]').waitFor();
    await card.hover({ position: { x: 1, y: 1 } });
    await page.evaluate(() => document.fonts.ready.then(() => {}));

    // The compositor can scroll before the main thread runs. Compare the painted
    // field and the first row of the panel while no scroll handler can catch up.
    const client = await page.context().newCDPSession(page);
    const field = await trigger.boundingBox();
    assert.ok(field);
    const capture = async (y) => {
      const { data } = await client.send('Page.captureScreenshot', {
        clip: { ...field, y, height: field.height * 3, scale: 1 },
      });
      return data;
    };
    await client.send('Emulation.setScriptExecutionDisabled', { value: true });
    const before = await capture(field.y);
    const distance = 160;
    await page.mouse.wheel(0, -distance);
    await page.waitForTimeout(300);
    const after = await capture(field.y + distance);
    assert.ok(
      before === after,
      'The popover must scroll with its field while JavaScript is paused.',
    );
  } finally {
    await site.stop();
  }
} finally {
  await browser.close();
}
