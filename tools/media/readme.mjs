// Renders the README's images from real components into .github/readme, one light and one dark
// file each. Build the media app first. Usage:
//   node tools/media/readme.mjs [images|banner]
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { launch, openScene, serve } from './browser.mjs';
import { ffmpeg } from './ffmpeg.mjs';

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../.github/readme');
const THEMES = ['light', 'dark'];
/** GitHub's page colours, for the banner's corners. Real transparency doubles the file size. */
const PAGE = { light: '#ffffff', dark: '#0d1117' };
const only = process.argv[2];

/** Buttons, headings and cards, on a transparent background. */
async function images(browser, url, theme, work) {
  const { page } = await openScene(browser, url, {
    scene: 'readme',
    theme,
    width: 1360,
    height: 900,
    scale: 2,
  });
  await page.evaluate(() => (document.documentElement.dataset.transparent = ''));
  const toggle = page.getByRole('button', { name: 'Open the menu' });
  await toggle.click({ noWaitAfter: true });
  await page.mouse.move(1355, 895);
  await page.evaluate(async () => {
    for (let i = 0; i < 90; i++) {
      await window.rubyClock.step(16);
    }
  });
  for (const shot of await page.locator('[data-shot]').all()) {
    const name = `${await shot.getAttribute('data-shot')}-${theme}`;
    const png = path.join(work, `${name}.png`);
    await writeFile(png, await shot.screenshot({ omitBackground: true }));
    await ffmpeg([
      ...`-i ${png} -c:v libwebp -lossless 0 -quality 92 -compression_level 6`.split(' '),
      path.join(out, `${name}.webp`),
    ]);
  }
}

/** The turning gears, as a looping WebP. */
async function banner(browser, url, theme, work) {
  const fps = 8;
  const { page } = await openScene(browser, url, {
    scene: 'banner',
    theme,
    width: 1280,
    height: 400,
    scale: 1.25,
  });
  await page.evaluate((colour) => (document.body.style.background = colour), PAGE[theme]);
  const frames = await page.evaluate((rate) => {
    window.film.play();
    return window.film.duration * rate;
  }, fps);
  for (let i = 0; i < frames; i++) {
    await page.evaluate((ms) => window.rubyClock.step(ms), 1000 / fps);
    await page.screenshot({ path: path.join(work, `${theme}-${String(i).padStart(3, '0')}.png`) });
  }
  await ffmpeg([
    ...`-framerate ${fps} -i ${work}/${theme}-%03d.png -c:v libwebp_anim`.split(' '),
    ...'-pix_fmt yuv420p -loop 0 -quality 48 -compression_level 4'.split(' '),
    path.join(out, `banner-${theme}.webp`),
  ]);
}

const work = await mkdtemp(path.join(tmpdir(), 'ruby-readme-'));
const [server, browser] = await Promise.all([serve(), launch(), mkdir(out, { recursive: true })]);
try {
  const jobs = { images, banner };
  const picked = only ? [jobs[only]] : Object.values(jobs);
  await Promise.all(
    picked.flatMap((job) => THEMES.map((theme) => job(browser, server.url, theme, work))),
  );
} finally {
  await browser.close();
  server.close();
  await rm(work, { recursive: true });
}
