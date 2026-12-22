#!/usr/bin/env node
// Visual regression check for the showcase examples.
//
//   node tools/visual/check.mjs            compare every example with its baseline
//   node tools/visual/check.mjs --update   write new baselines
//   node tools/visual/check.mjs --base button tabs   compare the separate Base baselines
//   node tools/visual/check.mjs button tabs   only these routes
//
// Needs a built showcase (`bun run ng build showcase`). The examples come from
// projects/showcase/public/component-docs.json, which the docs check writes. Each one is shot in
// light and dark at Instant speed. Failed comparisons leave the new shot and a diff image in
// dist/visual.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { startShowcase } from '../perf/serve.mjs';

const require = createRequire(import.meta.url);
const { launch, newPage } = require('../playwright.cjs');

const root = fileURLToPath(new URL('../../', import.meta.url));
const site = path.join(root, 'dist/showcase/browser');
const appearance = process.argv.includes('--base') ? 'base' : 'ruby';
const baselines = path.join(root, 'tools/visual/baselines', appearance === 'base' ? 'base' : '');
const output = path.join(root, 'dist/visual', crypto.randomUUID());
const THEMES = ['light', 'dark'];
const WORKERS = 4;
/** A pixel counts as changed when a channel moves more than this (0–255), which absorbs antialiasing noise. */
const CHANNEL_TOLERANCE = 16;
/** A shot fails when more than this share of its pixels changed. */
const MAX_CHANGED = 0.0001;

const args = process.argv.slice(2);
const update = args.includes('--update');
const only = new Set(args.filter((arg) => !arg.startsWith('--')));

if (!fs.existsSync(path.join(site, 'index.html'))) {
  console.error('Build the showcase first: bun run ng build showcase');
  process.exit(2);
}

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
/** File name part for an example key from component-docs.json. */
const exampleName = (key) =>
  ({ '': 'intro', '*': 'each', '@versions': 'versions' })[key] ?? slug(key);

const docs = JSON.parse(
  fs.readFileSync(path.join(root, 'projects/showcase/public/component-docs.json'), 'utf8'),
);
const routes = Object.entries(docs)
  .filter(([route]) => !only.size || only.has(route))
  .map(([route, { examples }]) => ({ route, keys: Object.keys(examples ?? {}) }))
  .filter(({ keys }) => keys.length);

if (!routes.length) {
  throw new Error('No matching visual checks');
}
const { origin, stop: stopServer } = await startShowcase(site);
process.on('exit', stopServer);

// Chromium uses system fonts for generic monospace text and missing currency glyphs.
// Keep the fallback order the same on developer machines and GitHub runners.
if (process.platform === 'linux') {
  process.env.FONTCONFIG_FILE = path.join(root, 'tools/visual/fonts.conf');
}
const browser = await launch();
const results = [];

/**
 * Pages run on a paused fake clock, so demos that stream text or fake an upload on timers reach the
 * same state in every run. Time moves only when the script advances it.
 */
const CLOCK_START = new Date('2026-06-01T10:00:00Z');
/** Logical time the page gets to load and render before the first shot. */
const BOOT_MS = 3000;
/** Logical time each example gets after it scrolls into view, long enough for demo streams to finish. */
const SETTLE_MS = 4000;
/** Routes whose demo streams for longer than SETTLE_MS. */
const LONG_SETTLE_MS = { chat: 12_000 };
/** Canvas and video frames depend on the GPU and real playback, so the shots cover them with this color. */
const MASK = '#ff00ff';

// The clock controls demo timers, but lazy imports and scheduler.postTask use real time.
// Give the browser time to finish those tasks while Angular advances through its frames.
const RENDER_TIMEOUT_MS = 30_000;
async function waitForRender(page, ready) {
  const deadline = Date.now() + RENDER_TIMEOUT_MS;
  while (!(await ready())) {
    if (Date.now() >= deadline) {
      return false;
    }
    await page.clock.runFor(50);
    await page.waitForTimeout(50);
  }
  return true;
}

/** Scrolls one example into view and marks it. Returns false when the page has no such example. */
async function revealExample(page, key, keys) {
  // A route can show its first section before the requested section has mounted.
  const findHost = () =>
    page.evaluate(
      ([key, keys]) => {
        const topLevel = (el) => !el.parentElement?.closest('sc-section, sc-versions');
        const sections = [...document.querySelectorAll('sc-section')];
        const titleOf = (s) => s.querySelector(':scope > header h2')?.textContent.trim();
        const untitled = sections.filter((s) => !titleOf(s));
        // '*' is a section with a bound title, usually inside a loop: shoot its first copy.
        const bound = sections.find((s) => titleOf(s) && !keys.includes(titleOf(s)));
        function findSection() {
          if (key === '@versions') {
            return [...document.querySelectorAll('sc-versions')].find(topLevel);
          }
          if (key === '') {
            return untitled[0];
          }
          if (key === '*') {
            return bound ?? untitled.at(-1);
          }
          return sections.find((s) => titleOf(s) === key);
        }
        const host = findSection();
        if (!host) {
          return false;
        }
        host.scrollIntoView({ block: 'start' });
        host.setAttribute('data-visual-host', '');
        return true;
      },
      [key, keys],
    );
  if (!(await waitForRender(page, findHost))) {
    return false;
  }
  // Sections render lazily once they are near the viewport.
  const preview = page.locator('[data-visual-host] sc-doc-example .preview').first();
  if (await waitForRender(page, () => preview.count())) {
    return true;
  }
  await page.locator('[data-visual-host]').evaluateAll((hosts) => {
    for (const host of hosts) {
      host.removeAttribute('data-visual-host');
    }
  });
  return false;
}

/** Share of changed pixels between two PNGs, and a diff image with the changes in red. */
async function compare(page, expected, actual) {
  return page.evaluate(
    async ([a, b, tolerance]) => {
      const load = (data) =>
        new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = 'data:image/png;base64,' + data;
        });
      const [ia, ib] = await Promise.all([load(a), load(b)]);
      if (ia.width !== ib.width || ia.height !== ib.height) {
        return {
          changed: 1,
          reason: `size ${ia.width}x${ia.height} → ${ib.width}x${ib.height}`,
          diff: b,
        };
      }
      const pixels = (img) => {
        const canvas = new OffscreenCanvas(img.width, img.height);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        return ctx.getImageData(0, 0, img.width, img.height);
      };
      const pa = pixels(ia);
      const pb = pixels(ib);
      const out = new ImageData(ia.width, ia.height);
      let count = 0;
      for (let i = 0; i < pa.data.length; i += 4) {
        const moved = [0, 1, 2, 3].some(
          (c) => Math.abs(pa.data[i + c] - pb.data[i + c]) > tolerance,
        );
        if (moved) {
          count++;
        }
        const grey = (pb.data[i] + pb.data[i + 1] + pb.data[i + 2]) / 3;
        out.data.set(moved ? [230, 30, 40, 255] : [grey, grey, grey, 70], i);
      }
      const canvas = new OffscreenCanvas(ia.width, ia.height);
      canvas.getContext('2d').putImageData(out, 0, 0);
      const blob = await canvas.convertToBlob({ type: 'image/png' });
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let binary = '';
      for (let i = 0; i < bytes.length; i += 0x8000) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      }
      return { changed: count / (pa.data.length / 4), diff: btoa(binary) };
    },
    [expected.toString('base64'), actual.toString('base64'), CHANNEL_TOLERANCE],
  );
}

/** Images load over the network in real time while the page clock stands still. */
async function imagesLoaded(page, preview) {
  for (let i = 0; i < 50; i++) {
    const pending = await preview.evaluate((el) =>
      [...el.querySelectorAll('img')].some((img) => !img.complete),
    );
    if (!pending) {
      break;
    }
    await page.waitForTimeout(100);
  }
  // A loaded image can still be decoding and paint in bands.
  // Lazy images outside the view never decode, so the wait is capped in real time (the page clock is fake).
  const decoded = preview.evaluate((el) =>
    Promise.all(
      [...el.querySelectorAll('img')]
        .filter((img) => img.complete && img.naturalWidth)
        .map((img) => img.decode().catch(() => {})),
    ),
  );
  await Promise.race([decoded, new Promise((resolve) => setTimeout(resolve, 3000))]);
  // Shapes that measure text (a select's inner label, a composer's field) redraw when fonts finish
  // loading. That event fires in real time, often before the page has those shapes or between clock
  // steps, so its redraw can be lost. Send it again; the run below delivers the queued redraw.
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.fonts.dispatchEvent(new Event('loadingdone'));
  });
  // Resize observers report only when the browser draws a frame, which a busy machine can put off
  // until the clock has stopped. Wait for one, so the run below renders what they changed.
  await page.evaluate(
    () => new Promise((resolve) => new ResizeObserver(resolve).observe(document.documentElement)),
  );
  // Let fade-ins that start on load finish.
  await page.clock.runFor(600);
}

async function shootRoute({ route, keys }, theme) {
  const page = await newPage(browser, { mode: theme, speed: 0, appearance });
  try {
    await prepareRoute(page, route);
    if ((await page.locator('html').getAttribute('data-ruby-appearance')) !== appearance) {
      throw Error(`Expected the ${appearance} appearance on /${route}`);
    }
    await shootExamples(page, route, keys, theme);
  } finally {
    await page.close();
  }
}

async function prepareRoute(page, route) {
  // The clock runs until pauseAt, which throws once the time has passed. Start early to leave room.
  await page.clock.install({ time: CLOCK_START.getTime() - 60_000 });
  // Demos that scatter dots or glyphs at random draw the same ones every run.
  await page.addInitScript(() => {
    let seed = 0x9e3779b9;
    Math.random = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  });
  await page.clock.pauseAt(CLOCK_START);
  await page.goto(`${origin}/${route}`, { waitUntil: 'networkidle' });
  await page.clock.runFor(BOOT_MS);
  const sections = page.locator('sc-section, sc-versions');
  if (!(await waitForRender(page, () => sections.count()))) {
    throw Error(
      `The route did not render any example sections within ${RENDER_TIMEOUT_MS / 1000} seconds.`,
    );
  }
  // Load the code font before lazy examples measure overflow and set their edge fades.
  await page.evaluate(async () => {
    await document.fonts.load('14px "Paper Mono"');
    await document.fonts.ready;
  });
}

async function shootExamples(page, route, keys, theme) {
  for (const key of keys) {
    const name = `${route}--${exampleName(key)}.png`;
    const record = { theme, route, key, name };
    results.push(record);
    if (!(await revealExample(page, key, keys))) {
      record.status = 'missing';
      continue;
    }
    await page.clock.runFor(LONG_SETTLE_MS[route] ?? SETTLE_MS);
    const host = page.locator('[data-visual-host]');
    // The router's scroll to the top can land after revealExample scrolled here. The edge fade depends
    // on the scroll position, so scroll again; imagesLoaded gives the fade time to update.
    await host.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    const preview = host.locator('sc-doc-example .preview').first();
    // Versions have no heading to keep the preview clear of the scroll area's edge fade.
    if (key === '@versions') {
      await preview.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    }
    await imagesLoaded(page, preview);
    const shot = await preview.screenshot({
      animations: 'disabled',
      caret: 'hide',
      mask: [preview.locator('canvas, video')],
      maskColor: MASK,
    });
    await host.evaluate((el) => el.removeAttribute('data-visual-host'));
    const baseline = path.join(baselines, theme, name);
    if (update) {
      fs.mkdirSync(path.dirname(baseline), { recursive: true });
      fs.writeFileSync(baseline, shot);
      record.status = 'updated';
      continue;
    }
    if (!fs.existsSync(baseline)) {
      record.status = 'new';
      record.reason = `no baseline: run bun run visual:update ${appearance === 'base' ? '--base ' : ''}${route}`;
      fs.mkdirSync(path.join(output, 'actual', theme), { recursive: true });
      fs.writeFileSync(path.join(output, 'actual', theme, name), shot);
      continue;
    }
    const { changed, reason, diff } = await compare(page, fs.readFileSync(baseline), shot);
    record.changed = changed;
    if (changed <= MAX_CHANGED) {
      record.status = 'same';
      continue;
    }
    record.status = 'changed';
    record.reason = reason ?? `${(changed * 100).toFixed(2)}% of pixels`;
    for (const [dir, data] of [
      ['actual', shot],
      ['diff', Buffer.from(diff, 'base64')],
      ['expected', fs.readFileSync(baseline)],
    ]) {
      fs.mkdirSync(path.join(output, dir, theme), { recursive: true });
      fs.writeFileSync(path.join(output, dir, theme, name), data);
    }
  }
}

const jobs = THEMES.flatMap((theme) => routes.map((route) => ({ route, theme })));
await Promise.all(
  Array.from({ length: WORKERS }, async () => {
    for (let job; (job = jobs.shift());) {
      try {
        await shootRoute(job.route, job.theme);
      } catch (error) {
        results.push({
          theme: job.theme,
          route: job.route.route,
          key: '',
          name: job.route.route,
          status: 'error',
          reason: error.message.split('\n')[0],
        });
      }
    }
  }),
);
await browser.close();
stopServer();

const count = (status) => results.filter((r) => r.status === status).length;
const failed = results.filter((r) => ['changed', 'new', 'missing', 'error'].includes(r.status));
for (const r of failed) {
  console.log(
    `${r.status.padEnd(8)} ${r.theme.padEnd(5)} ${r.name}${r.reason ? '  ' + r.reason : ''}`,
  );
}
console.log(
  `${results.length} shots: ${count('same')} same, ${count('changed')} changed, ${count('updated')} written, ${count('new')} without a baseline, ${count('missing')} missing, ${count('error')} errors`,
);
if (count('changed')) {
  console.log(`New shots and diff images: ${path.relative(root, output)}`);
}
process.exit(failed.length ? 1 : 0);
