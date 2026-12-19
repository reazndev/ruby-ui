import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import { chromium } from 'playwright-core';

import { startShowcase } from '../perf/serve.mjs';

let browser;
let site;
before(async () => {
  site = await startShowcase('dist/showcase/browser');
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
});
after(() => {
  site?.stop();
  return browser?.close();
});

async function checkResize(route, exercise) {
  const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
  try {
    await page.addInitScript(() => {
      localStorage.setItem('ru-speed', '3');
      window.resizeErrors = [];
      window.addEventListener('error', (event) => {
        if (event.message.includes('ResizeObserver')) {
          window.resizeErrors.push(event.message);
        }
      });
    });
    await page.goto(site.origin + '/' + route);
    await exercise(page);
    await page.waitForTimeout(700);
    assert.deepEqual(await page.evaluate(() => [...new Set(window.resizeErrors)]), []);
  } finally {
    await page.close();
  }
}

test('switch account modes before the name field finishes expanding', async () => {
  await checkResize('auth', async (page) => {
    const form = page.locator('app-auth-form').first();
    await form.getByText('Sign up', { exact: true }).waitFor();
    for (let i = 0; i < 5; i++) {
      for (const label of ['Sign up', 'Sign in']) {
        // Waiting for the controls to settle would miss the interrupted transition.
        await form.getByText(label, { exact: true }).click({ force: true });
        await page.waitForTimeout(100);
        assert.equal(
          await form.locator('input[autocomplete=name]:not([inert] *)').count(),
          Number(label === 'Sign up'),
        );
      }
    }
  });
});

test('remove files while other rows are still folding', async () => {
  await checkResize('file-upload', async (page) => {
    const list = page.locator('ruby-file-list').first();
    for (const name of ['hero-shot@2x.png', 'brand-guidelines.pdf', 'recording.mov']) {
      await list.getByLabel('Remove ' + name, { exact: true }).click();
      await page.waitForTimeout(180);
    }
    await list.locator('ruby-file-item').first().waitFor({ state: 'detached' });
  });
});
