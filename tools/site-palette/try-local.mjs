// Runs the extraction against real pages with the local Playwright Chromium: bun run try <url>...
// playwright-core comes from the repo root, which the showcase already installs.
import { globSync } from 'node:fs';

import { chromium } from 'playwright-core';

import { extractPalette } from './src/extract.js';

const exe =
  process.env.CHROME ??
  globSync(
    `${process.env.HOME}/.cache/ms-playwright/chromium-*/chrome-linux64/chrome`,
  )[0];
const browser = await chromium.launch({ executablePath: exe });
for (const url of process.argv.slice(2)) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 }).catch(() => {});
    console.log(url, JSON.stringify(await page.evaluate(extractPalette)));
  } catch (e) {
    console.log(url, 'ERROR', e.message.split('\n')[0]);
  }
  await page.close();
}
await browser.close();
