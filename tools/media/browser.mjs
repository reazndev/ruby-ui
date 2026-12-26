// Serves the built media app and opens its scenes with the recorder's clock in place.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright-core');

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '../../dist/media-app/browser');
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webm': 'video/webm',
};

/** Serves the build on a free local port. */
export async function serve() {
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    const file = path.join(root, pathname === '/' ? 'index.html' : path.normalize(pathname));
    readFile(file)
      .then((body) => {
        response.setHeader('Content-Type', TYPES[path.extname(file)] ?? 'application/octet-stream');
        response.end(body);
      })
      .catch(() => {
        response.statusCode = 404;
        response.end();
      });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { url: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}

const COLOUR = '--force-color-profile=srgb';

export const launch = () => chromium.launch({ args: [COLOUR] });

/**
 * A browser that is itself one frame large at the film's scale. Chromium then hands out frames at
 * full size. With an emulated scale, it draws the whole page again for every one.
 */
export const launchFilm = ({ width, height, scale }) =>
  chromium.launch({
    args: [COLOUR, `--force-device-scale-factor=${scale}`, `--window-size=${width},${height}`],
  });

/** Opens a scene and lets fonts, images and first layouts settle. Without a size, it fills the browser. */
export async function openScene(browser, url, { scene, theme, width, height, scale }) {
  const page = await browser.newPage({
    colorScheme: theme,
    ...(width ? { viewport: { width, height }, deviceScaleFactor: scale } : { viewport: null }),
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await page.addInitScript({ path: path.join(here, 'clock.js') });
  await page.goto(`${url}?${new URLSearchParams({ scene, theme })}`);
  await page.evaluate(async () => {
    for (let i = 0; i < 40; i++) {
      await window.rubyClock.step(16);
    }
    await document.fonts.ready;
    await Promise.all([...document.images].map((image) => image.decode().catch(() => undefined)));
    for (let i = 0; i < 40; i++) {
      await window.rubyClock.step(16);
    }
  });
  if (errors.length > 0) {
    throw new Error(`${scene} (${theme}): ${errors.join(' | ')}`);
  }
  return { page, errors };
}
