#!/usr/bin/env node
/**
 * Run against a production showcase, e.g. node tools/perf/serve.mjs dist/showcase/browser 4290
 *   node tools/perf/nav-bench.mjs --base http://127.0.0.1:4290 [--pages table,button | --all]
 *     [--runs 3] [--speed 0] [--cpu 4] [--mode hover|first-hover|cold|revisit] [--trace] [--json out.json]
 *     [--ready-selector "ruby-table tbody tr"]
 *
 * hover: same 250 ms intent window as the original harness. The app may prefetch and reuse.
 * first-hover: fresh context for each target with a 250 ms hover and normal prefetch.
 * cold: fresh context for each target, prefetch disabled via Ruby's public opt-out, no dwell.
 * revisit: target → neutral → measured target, with no intentional hover on the measured visit.
 * 'presentation' is the browser's soft-navigation presentation time minus the click timestamp.
 * Missing entries stay null, never replaced with an earlier pressed-link Event Timing entry.
 * 'paint' is click → rAF after a new heading (a frame PROXY). --ready-selector also gates
 * that proxy on content intersecting the viewport, for example the first real table row.
 * Native soft-navigation presentation remains a separate metric; it can precede the content.
 * Use --trace separately to count
 * synchronous layout events with JS stacks: collecting trace data adds overhead.
 */
import { writeFileSync } from 'node:fs';

import { chromium } from 'playwright-core';

import { summarize } from './nav-stats.mjs';

const arg = (name, fallback) => {
  const i = process.argv.indexOf('--' + name);
  return i < 0 ? fallback : (process.argv[i + 1] ?? true);
};
const BASE = arg('base', 'http://127.0.0.1:4290');
const RUNS = Number(arg('runs', 3));
const CPU = Number(arg('cpu', 1));
const SPEED = arg('speed', null);
const MODE = arg('mode', 'hover');
const HOVER = MODE === 'hover' || MODE === 'first-hover';
const TRACE = process.argv.includes('--trace');
const READY_SELECTOR = arg('ready-selector', null);
if (READY_SELECTOR !== null && (typeof READY_SELECTOR !== 'string' || !READY_SELECTOR.trim())) {
  throw new Error('--ready-selector requires a CSS selector');
}
const ALL = process.argv.includes('--all');
if (!['hover', 'first-hover', 'cold', 'revisit'].includes(MODE)) {
  throw new Error('Invalid --mode');
}
if (!Number.isInteger(RUNS) || RUNS < 1 || !Number.isFinite(CPU) || CPU < 1) {
  throw new Error('Invalid --runs or --cpu');
}
export const SAMPLE = [
  'button',
  'tabs',
  'accordion',
  'carousel',
  'input',
  'select',
  'table',
  'menu',
  'dialog',
  'switch',
  'card',
  'toast',
  'sidebar',
  'date-picker',
  'slider',
  'tree',
  'line-chart',
  'toggle-group',
  'stepper',
  'code-block',
];

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
let page;
let cdp;
const sidebar = 'a[rubySidebarItem]';

async function start(neutral) {
  if (page) {
    await page.close();
  }
  page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  cdp = await page.context().newCDPSession(page);
  if (CPU > 1) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  }
  await page.addInitScript(
    ({ speed, cold, all }) => {
      if (speed !== null) {
        localStorage.setItem('ru-speed', String(speed));
      }
      if (all) {
        localStorage.setItem('sc-collapsed-collections', '[]');
      }
      if (cold) {
        const disable = () => document.documentElement.setAttribute('data-ruby-prefetch', 'off');
        if (document.documentElement) {
          disable();
        } else {
          document.addEventListener('readystatechange', disable, { once: true });
        }
      }
    },
    { speed: SPEED, cold: MODE === 'cold', all: ALL },
  );
  await page.goto(BASE + '/' + neutral, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector(sidebar, { timeout: 15000 });
  await page.waitForSelector('#sc-main h1', { timeout: 15000 });
  await page.evaluate(() => document.fonts.ready.then(() => {}));
  await page.waitForTimeout(MODE === 'cold' ? 500 : 2000);
}

// LayoutCount alone includes ordinary frame work. Select only synchronous Layout events that
// Chromium attributes to JS. Use the renderer's monotonic user-timing marks for the trace window.
async function traceLayouts() {
  const events = [];
  const collect = ({ value }) =>
    events.push(
      ...value.filter((event) =>
        ['Layout', 'ruby-nav-click', 'ruby-nav-frame'].includes(event.name),
      ),
    );
  cdp.on('Tracing.dataCollected', collect);
  await cdp.send('Tracing.start', {
    categories: 'devtools.timeline,disabled-by-default-devtools.timeline.stack,blink.user_timing',
  });
  return async () => {
    const complete = new Promise((resolve) => cdp.once('Tracing.tracingComplete', resolve));
    await cdp.send('Tracing.end');
    await complete;
    cdp.off('Tracing.dataCollected', collect);
    const start = events.find((e) => e.name === 'ruby-nav-click');
    const end = events.find((e) => e.name === 'ruby-nav-frame');
    if (!start || !end) {
      throw new Error('Missing trace measurement marks');
    }
    return events.filter(
      (e) =>
        e.name === 'Layout' &&
        e.pid === start.pid &&
        e.tid === start.tid &&
        e.ts >= start.ts &&
        e.ts <= end.ts &&
        e.args?.beginData?.stackTrace?.length,
    ).length;
  };
}

// Runs in Chromium. Install and acknowledge listeners before dispatching input. Never force
// layout by reading styles or rects here; the arriving route may coexist with a leaving layer.
// oxlint-disable-next-line max-lines-per-function -- Playwright serializes the observers and their shared timing state as one browser callback.
function arm({ path, readySelector }) {
  const heading = () => document.querySelector('#sc-main router-outlet + * h1');
  const old = heading();
  if (!old) {
    throw new Error('No active heading before click');
  }
  const entries = [];
  const observers = [];
  const supported = PerformanceObserver.supportedEntryTypes;
  for (const type of ['event', 'longtask', 'long-animation-frame', 'soft-navigation']) {
    if (!supported.includes(type)) {
      continue;
    }
    const observer = new PerformanceObserver((list) => entries.push(...list.getEntries()));
    observer.observe(type === 'event' ? { type, durationThreshold: 16 } : { type });
    observers.push(observer);
  }
  const abort = new AbortController();
  const opts = { capture: true, once: true, signal: abort.signal };
  let down;
  let click;
  let dom;
  let frame;
  let raf;
  let timeout;
  let tracked = null;
  let visible = false;
  let contentObserver;
  if (readySelector) {
    // Validate before arming. No geometry reads: observing the real row doesn't force a layout.
    document.createDocumentFragment().querySelector(readySelector);
    contentObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === tracked) {
          visible = entry.isIntersecting && entry.intersectionRatio > 0;
        }
      }
    });
  }
  const readyContent = (fresh) => {
    if (!contentObserver) {
      return true;
    }
    const el = fresh.closest('#sc-main router-outlet + *')?.querySelector(readySelector) ?? null;
    if (el !== tracked) {
      if (tracked) {
        contentObserver.unobserve(tracked);
      }
      tracked = el;
      visible = false;
      if (tracked) {
        contentObserver.observe(tracked);
      }
    }
    return !!tracked && visible;
  };
  const stop = () => {
    abort.abort();
    contentObserver?.disconnect();
    clearTimeout(timeout);
    cancelAnimationFrame(raf);
  };
  const ready = new Promise((resolve) => {
    function finish(error) {
      stop();
      resolve(error);
    }
    timeout = setTimeout(() => finish('Timed out waiting for /' + path), 8000);
    addEventListener(
      'pointerdown',
      (e) => {
        down = e.timeStamp;
      },
      opts,
    );
    addEventListener(
      'click',
      (e) => {
        if (e.target.closest('a')?.pathname !== '/' + path) {
          return finish('Click missed /' + path);
        }
        click = e.timeStamp;
        performance.mark('ruby-nav-click', { startTime: click });
        function tick() {
          const fresh = heading();
          if (
            location.pathname === '/' + path &&
            fresh &&
            fresh !== old &&
            !fresh.closest('[inert], [hidden], [data-ruby-route-leaving]') &&
            readyContent(fresh)
          ) {
            if (dom === undefined) {
              dom = performance.now();
            } else {
              frame = performance.now();
              performance.mark('ruby-nav-frame');
              return finish();
            }
          } else {
            dom = undefined;
          }
          raf = requestAnimationFrame(tick);
        }
        raf = requestAnimationFrame(tick);
      },
      opts,
    );
  });
  window.__rubyNav = {
    ready,
    read() {
      stop();
      for (const observer of observers) {
        entries.push(...observer.takeRecords());
        observer.disconnect();
      }
      performance.clearMarks('ruby-nav-click');
      performance.clearMarks('ruby-nav-frame');
      const relevant = (type) =>
        entries.filter(
          (entry) =>
            entry.entryType === type &&
            entry.startTime <= frame &&
            entry.startTime + entry.duration >= click,
        );
      const event = relevant('event').find(
        (e) => e.name === 'click' && Math.abs(e.startTime - click) < 1,
      );
      // Soft navigations aren't guaranteed, notably on older browsers and small DOM updates.
      // Match the exact destination and initiating interaction, never a late preceding paint.
      const nav = entries.find(
        (e) =>
          e.entryType === 'soft-navigation' &&
          new URL(e.name).pathname === '/' + path &&
          e.presentationTime >= click &&
          (event?.interactionId
            ? e.interactionId === event.interactionId
            : Math.abs(e.startTime - click) < 1),
      );
      const scripts = relevant('long-animation-frame')
        .flatMap((entry) => entry.scripts)
        .filter((s) => s.startTime <= frame && s.startTime + s.duration >= click);
      return {
        dom: dom - click,
        paint: frame - click,
        presentation: nav ? nav.presentationTime - click : null,
        pointerDownToFrame: down === undefined ? null : frame - down,
        eventDuration: event?.duration ?? null,
        inputDelay: event ? event.processingStart - click : null,
        longTasks: supported.includes('longtask') ? relevant('longtask').length : null,
        longFrameForcedStyleAndLayoutMs: supported.includes('long-animation-frame')
          ? scripts.reduce((sum, s) => sum + s.forcedStyleAndLayoutDuration, 0)
          : null,
      };
    },
  };
}

async function visit(path, measured = false) {
  if (new URL(page.url()).pathname === '/' + path) {
    throw new Error('Already on /' + path);
  }
  const link = page.locator(sidebar + '[href="/' + path + '"]').first();
  await link.scrollIntoViewIfNeeded({ timeout: 5000 });
  if (HOVER) {
    await link.hover({ timeout: 5000 });
    await page.waitForTimeout(250);
  }
  const stopTrace = measured && TRACE ? await traceLayouts() : null;
  let forcedLayouts = null;
  let error;
  try {
    await page.evaluate(arm, { path, readySelector: measured ? READY_SELECTOR : null });
    if (HOVER) {
      await page.mouse.down();
      await page.mouse.up();
    } else {
      await link.click({ timeout: 5000 });
    }
    error = await page.evaluate(() => window.__rubyNav.ready);
  } finally {
    if (stopTrace) {
      forcedLayouts = await stopTrace();
    }
  }
  if (error) {
    throw new Error(error);
  }
  // Observer callbacks are asynchronous. Let the route finish leaving before the next click.
  await page.waitForTimeout(500);
  const sample = await page.evaluate(() => window.__rubyNav.read());
  return { ...sample, forcedLayouts };
}

async function sampleRoute(path, samples, run) {
  const neutral = path === 'installation' ? 'button' : 'installation';
  try {
    if (MODE === 'cold' || MODE === 'first-hover' || !page || page.isClosed()) {
      await start(neutral);
    } else if (new URL(page.url()).pathname !== '/' + neutral) {
      await visit(neutral);
    }
    if (MODE === 'revisit') {
      await visit(path);
      await visit(neutral);
    }
    const sample = await visit(path, true);
    samples.push(sample);
    if (process.env.VERBOSE) {
      console.error(run, path, JSON.stringify(sample));
    }
  } catch (e) {
    const error = String(e).split('\n')[0];
    console.error('Run ' + (run + 1) + ' /' + path + ': ' + error);
    samples.push({ error });
    // Never reuse a document after a failed click, neutral navigation or hung observer.
    await page?.close().catch(() => {});
  }
}

const results = new Map();
try {
  await start('installation');
  const known = await page
    .locator(sidebar)
    .evaluateAll((links) => [...new Set(links.map((a) => a.pathname.slice(1)))]);
  const pages = ALL ? known : String(arg('pages', SAMPLE.join(','))).split(',');
  const unknown = pages.filter((p) => !known.includes(p));
  if (unknown.length || !pages.length) {
    throw new Error('Missing sidebar route(s): ' + unknown.join(', '));
  }
  for (const path of pages) {
    results.set(path, []);
  }
  for (let run = 0; run < RUNS; run++) {
    for (const [path, samples] of results) {
      await sampleRoute(path, samples, run);
    }
  }
} finally {
  await browser.close();
}

const presented = (samples) => summarize(samples.map((s) => ({ ...s, paint: s.presentation })));
const rows = Array.from(results, ([page, samples]) => {
  const stats = summarize(samples);
  const dom = summarize(samples.map((s) => ({ ...s, paint: s.dom }))).median;
  return { page, dom, paint: stats.median, ...stats, presentation: presented(samples), samples };
});
rows.sort((a, b) => (b.p90 ?? Infinity) - (a.p90 ?? Infinity));
const ms = (n) => (n === null ? 'FAIL' : n.toFixed(1));
for (const row of rows) {
  console.log(
    row.page.padEnd(22),
    'dom',
    ms(row.dom),
    'frame median',
    ms(row.paint),
    'p90',
    ms(row.p90),
    'worst',
    ms(row.max),
    'missed',
    row.missed,
    'presented p90',
    ms(row.presentation.p90),
    'unavailable',
    row.presentation.missed,
  );
}
const summary = {
  mode: MODE,
  cpu: CPU,
  trace: TRACE,
  speed: SPEED,
  runs: RUNS,
  pages: rows.length,
  chromium: browser.version(),
  metric: READY_SELECTOR
    ? 'click-to-visible-content-next-frame-proxy-ms'
    : 'click-to-heading-next-frame-proxy-ms',
  readySelector: READY_SELECTOR,
  ...summarize(rows.flatMap((row) => row.samples)),
  pointerDownToFrame: summarize(
    rows.flatMap((row) =>
      row.samples.map((sample) => ({
        ...sample,
        paint: sample.pointerDownToFrame,
      })),
    ),
  ),
  presentation: presented(rows.flatMap((row) => row.samples)),
  pagesPresentedUnder50: rows.filter((r) => !r.presentation.missed && r.presentation.p90 < 50)
    .length,
  worstP90Page: rows[0].page,
  worstP90: rows[0].p90,
  pagesUnder50: rows.filter((r) => !r.missed && r.p90 < 50).length,
};
console.log(JSON.stringify(summary));
const out = arg('json', null);
if (out) {
  writeFileSync(out, JSON.stringify({ summary, rows }, null, 2));
}
if (summary.missed) {
  process.exitCode = 1;
}
