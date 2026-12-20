// Shared Playwright setup for tools/shoot.js and tools/visual.
const path = require('path');
const { chromium } = require(path.join(__dirname, '../node_modules/playwright-core'));

/** Playwright finds the browser build that matches its version (`bun run playwright-core install chromium`). CHROME overrides it with a path to any Chrome or Chromium binary. */
function launch() {
  return chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
}

/** A page in the given color scheme. `speed` (0..3) is the motion speed the showcase reads from localStorage `ru-speed`; empty keeps the default. */
async function newPage(
  browser,
  { mode = 'light', width = 1280, height = 900, speed = '', appearance, dpr = 1 } = {},
) {
  const page = await browser.newPage({
    viewport: { width: +width, height: +height },
    colorScheme: mode,
    deviceScaleFactor: +dpr,
  });
  await page.addInitScript(
    ({ value, preset }) => {
      try {
        localStorage.clear();
        if (preset) {
          localStorage.setItem('sc-appearance', preset);
        }
        if (value !== '') {
          localStorage.setItem('ru-speed', value);
        }
      } catch (error) {
        console.debug('Storage unavailable for screenshot preferences', error);
      }
    },
    { value: String(speed), preset: appearance },
  );
  return page;
}

module.exports = { launch, newPage };
