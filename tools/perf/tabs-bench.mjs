import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { chromium } from 'playwright-core';

const root = resolve(process.argv[2] ?? 'dist/showcase/browser');
const speed = Number(process.env.SPEED ?? 2);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e));
  await page.addInitScript((speed) => localStorage.setItem('ru-speed', String(speed)), speed);
  // Expose the development build's own cache and geometry to this page only.
  await page.route('http://localhost/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    const file = join(root, path === '/tabs' ? 'index.html' : path);
    if (!path.endsWith('.js')) {
      return route.fulfill({ path: file }).catch(() => route.abort());
    }
    const body = readFileSync(file, 'utf8').replace(
      'var drawings = lru(256);',
      `
      var drawings = lru(256);
      window.engine = {
        drawingKey, shapePath, offsetGeometry, insetPath, easeOut, layoutSize, number: (...args) => cssNumber(...args),
        intercept(fn) { const cache = drawings; drawings = (key, build) => fn(cache, key, build); }
      };
    `,
    );
    await route.fulfill({ body, contentType: 'text/javascript' });
  });
  await page.goto('http://localhost/tabs');
  const frame = page
    .locator('sc-nav-tabs-page ruby-tabs[aria-label="Project"] .ruby-tabs-frame')
    .first();
  await frame.waitFor({ timeout: 12000 });
  await page.evaluate(() => document.fonts.ready);
  const buttons = frame.locator('button.ruby-tab');
  await buttons.last().hover();
  await page.waitForTimeout(500);
  // oxlint-disable-next-line max-lines-per-function -- The frame callback must carry the preparation logic and trial state together.
  await frame.evaluate((el) => {
    if (!window.engine || !window.ng) {
      throw Error('Build the showcase with --configuration development.');
    }
    const seen = [];

    const {
      drawingKey,
      shapePath,
      offsetGeometry,
      insetPath,
      easeOut,
      layoutSize,
      number,
      intercept,
    } = window.engine;
    const shape = window.ng.getDirectives(el).find((d) => d.measure);
    const thumb = el.querySelector('.ruby-tabs-thumb');
    const prepared = new Map();
    let current,
      measuring = false;
    const measure = shape.measure.bind(shape);
    shape.measure = () => {
      if (!current) {
        return measure();
      }
      measuring = true;
      const start = performance.now();
      const paint = measure();
      current.work += performance.now() - start;
      measuring = false;
      if (!paint) {
        return null;
      }
      return () => {
        const start = performance.now();
        paint();
        current.work += performance.now() - start;
      };
    };
    intercept((cache, key, build) => {
      if (!measuring) {
        return cache(key, build);
      }
      current.lookups++;
      let missed = false;
      const actual = cache(key, () => {
        current.misses++;
        missed = true;
        const drawing = prepared.get(key);
        if (!drawing) {
          return build();
        }
        current.hits++;
        return drawing;
      });
      seen.push({ actual, build, missed });
      return actual;
    });

    // Sample the same easing as the indicator. A match requires the full live
    // drawing key, including both dimensions, the focus offset and every radius.
    function prepare(button) {
      const cs = getComputedStyle(el);
      const [w, h] = layoutSize(el, cs);
      const smooth = number(cs, '--smooth', 0);
      const offset = number(cs, '--focus-offset', 1) + number(cs, '--focus-width', 2) / 2;
      const ctx = shape.context(w, h, cs, smooth);
      const start = ctx.target;
      const end = shape.measurer(w)(button);
      const duration = parseFloat(getComputedStyle(thumb).transitionDuration) * 1000;
      if (!start || !end || !duration) {
        return;
      }
      const kind = shape.resolveKind();
      const step = 1000 / 60;
      const count = Math.min(32, Math.ceil(duration / step));
      for (let i = 1; i <= count; i++) {
        const t = easeOut(Math.min(1, (i * step) / duration));
        const x = start.x + (end.x - start.x) * t;
        const width = start.width + (end.width - start.width) * t;
        const target = { ...start, x, width };
        const g = kind({ ...ctx, target });
        const key = drawingKey([g], smooth, offset);
        const ds = [shapePath(g, smooth)];
        const ring = shapePath(offsetGeometry(g, offset), smooth);
        const inset = insetPath([g], ds);
        prepared.set(key, { ds, ring, inset });
      }
      current.entries = prepared.size;
    }
    el.addEventListener(
      'click',
      (event) => {
        if (!current) {
          return;
        }
        current.started = performance.now();
        if (current.predict) {
          prepare(event.target.closest('button.ruby-tab'));
        }
        current.prep = performance.now() - current.started;
      },
      true,
    );

    window.trial = (predict) => {
      prepared.clear();
      current = {
        predict,
        prep: 0,
        work: 0,
        entries: 0,
        hits: 0,
        lookups: 0,
        misses: 0,
        equal: 0,
        intervals: [],
      };
      const sample = current;
      let last;
      const tick = (time) => {
        if (current !== sample) {
          return;
        }
        if (sample.started && last !== undefined) {
          sample.intervals.push(time - last);
        }
        last = time;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    window.finish = () => {
      const sample = current;
      current = null;
      // Validate after timing, including hits in the existing drawing cache.
      const predictions = new Set([...prepared.values()].map((d) => JSON.stringify(d)));
      for (const { actual, build, missed } of seen) {
        const expected = JSON.stringify(build());
        if (expected !== JSON.stringify(actual)) {
          throw Error('Tab drawing differs from live geometry');
        }
        if (missed && predictions.has(expected)) {
          sample.equal++;
        }
      }
      seen.length = 0;
      sample.chars = [...prepared].reduce(
        (n, [key, d]) => n + key.length + d.ds[0].length + d.ring.length + d.inset.length,
        0,
      );
      prepared.clear();
      return sample;
    };
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable', { timeDomain: 'threadTicks' });
  const wait = await frame.evaluate(
    (el) =>
      150 +
      1000 * parseFloat(getComputedStyle(el.querySelector('.ruby-tabs-thumb')).transitionDuration),
  );
  const cpu = async () =>
    (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration').value;
  const results = [];
  for (let i = 0; i < 20; i++) {
    const predict = [true, false, false, true][i % 4];
    const button = buttons.nth(i % 2 ? 0 : 2);
    await button.hover();
    await page.waitForTimeout(170);
    await page.evaluate((predict) => window.trial(predict), predict);
    const start = await cpu();
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForTimeout(wait);
    const elapsed = ((await cpu()) - start) * 1000;
    const result = await page.evaluate(() => window.finish());
    if (
      !result.started ||
      !result.lookups ||
      !result.intervals.length ||
      (result.predict && speed && !result.entries)
    ) {
      throw Error(JSON.stringify(result));
    }
    if (i >= 4) {
      results.push({ ...result, elapsed });
    }
  }
  if (errors.length) {
    throw errors[0];
  }
  console.log(browser.version(), { speed, wait });
  for (const predict of [false, true]) {
    const runs = results.filter((r) => r.predict === predict);
    const sum = (key) => runs.reduce((n, r) => n + r[key], 0);
    const times = runs.flatMap((r) => r.intervals).sort((a, b) => a - b);
    console.log({
      predict,
      runs: runs.length,
      lookups: sum('lookups'),
      misses: sum('misses'),
      hits: sum('hits'),
      sameSVG: sum('equal'),
      entries: sum('entries'),
      maxChars: Math.max(...runs.map((r) => r.chars)),
      prep: sum('prep') / runs.length,
      work: sum('work') / runs.length,
      combined: (sum('prep') + sum('work')) / runs.length,
      taskMs: sum('elapsed') / runs.length,
      frames: times.length,
      p95: times[Math.ceil(0.95 * times.length) - 1],
      slow: times.filter((t) => t > 25).length,
    });
  }
} finally {
  await browser.close();
}
