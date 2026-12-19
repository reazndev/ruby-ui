#!/usr/bin/env node
/**
 * Compare built apps serially. See content-bench.md for the measurement contract.
 * Normal runs record browser soft navigation AND a separate audited frame proxy.
 * --pixels adds a conservative screencast match on the actual content, never a heading.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { chromium } from 'playwright-core';

import { identify } from './content-pixels.mjs';
import { summarize } from './nav-stats.mjs';

const string = { type: 'string' };
const { values: opts } = parseArgs({
  options: {
    bases: string,
    app: string,
    modes: string,
    runs: string,
    cpus: string,
    pages: string,
    out: string,
    pixels: { type: 'boolean' },
    smoke: { type: 'boolean' },
    passive: { type: 'boolean' },
  },
});
const app = opts.app ?? 'showcase';
const chart = 'ruby-line-chart .ruby-chart-line[d]';
const targets = {
  showcase: {
    table: 'sc-versions:first-of-type ruby-table tbody tr.ruby-table-row:not(.ruby-table-empty)',
    tabs: 'ruby-tabs [role="tabpanel"]:not([hidden])',
    'line-chart': chart,
  },
  plain: {
    table: 'ruby-table tbody tr.ruby-table-row:not(.ruby-table-empty)',
    installation: 'ruby-code-block code',
    chart,
  },
}[app];
const pages = (opts.pages ?? 'table').split(',');
const cpus = (opts.cpus ?? '1,4').split(',').map(Number);
const modes = (opts.modes ?? 'cold,first-hover,revisit').split(',');
const bases = (opts.bases ?? 'http://127.0.0.1:4290').split(',').map((x) => new URL(x).origin);
const runs = Number(opts.runs ?? 10);
const out = opts.out ?? 'content-results';
if (
  !targets ||
  pages.some((p) => !Object.hasOwn(targets, p)) ||
  cpus.some((c) => ![1, 4].includes(c)) ||
  modes.some((m) => !['cold', 'first-hover', 'revisit'].includes(m)) ||
  !Number.isInteger(runs) ||
  runs < (opts.smoke ? 1 : 10) ||
  new Set(bases).size !== bases.length
) {
  throw Error(
    'Invalid fixture, page, CPU, mode, duplicate base, or runs (minimum 10 except --smoke)',
  );
}
const root = app === 'plain' ? 'main router-outlet + *' : '#sc-main router-outlet + *';
const links = app === 'plain' ? 'nav a' : 'a[rubySidebarItem]';
const viewport = { width: 1440, height: 900 };
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const samples = [];
const config = {
  app,
  pages,
  targets,
  cpus,
  modes,
  bases,
  runs,
  viewport,
  pixels: !!opts.pixels,
  smoke: !!opts.smoke,
  passive: !!opts.passive,
  chromium: browser.version(),
  started: new Date().toISOString(),
};

// oxlint-disable-next-line max-lines-per-function -- Playwright serializes this callback alone. Observers and sample readers share its timing state.
function arm({ root, path, selector, passive }) {
  const previous = document.querySelector(root);
  const entries = [];
  const observers = [];
  for (const type of ['soft-navigation', 'event', 'longtask', 'long-animation-frame']) {
    if (!PerformanceObserver.supportedEntryTypes.includes(type)) {
      continue;
    }
    const observer = new PerformanceObserver((list) => entries.push(...list.getEntries()));
    observer.observe(type === 'event' ? { type, durationThreshold: 16 } : { type });
    observers.push(observer);
  }
  let down, click, hover, tracked, intersection, proxy, audit;
  const once = { once: true, capture: true };
  addEventListener('pointerdown', (e) => (down = e.timeStamp), once);
  addEventListener('pointerover', (e) => (hover = e.timeStamp), once);
  const io = new IntersectionObserver((changes) => {
    for (const change of changes) {
      if (change.target === tracked) {
        intersection = change.intersectionRatio > 0 ? change.time : null;
      }
    }
  });
  function currentTarget() {
    const route = document.querySelector(root);
    return (
      route && route !== previous && location.pathname === path && route.querySelector(selector)
    );
  }
  function active(el) {
    // The decorative chart SVG is aria-hidden. Its accessible host must remain visible.
    return (
      el &&
      !el.closest('[hidden],[inert],[aria-busy=true],[data-ruby-route-leaving]') &&
      !(el.closest('ruby-line-chart') ?? el).closest('[aria-hidden=true]')
    );
  }
  function describe(el) {
    const text = el.textContent.trim();
    const cells = el.querySelectorAll('td').length;
    const d = el.getAttribute('d');
    if (d ? d.length <= 12 : text.length < 2 || (el.matches('tr') && cells < 2)) {
      return null;
    }
    return { text: text.slice(0, 80), cells, pathLength: d?.length, tag: el.localName };
  }
  function visible(el) {
    return (el.ownerSVGElement ?? el).checkVisibility({
      opacityProperty: true,
      visibilityProperty: true,
      contentVisibilityAuto: true,
    });
  }
  const ready = new Promise((resolve) => {
    const timeout = setTimeout(() => resolve('Real target timeout: ' + path), 12000);
    addEventListener(
      'click',
      (e) => {
        if (e.target.closest('a')?.pathname !== path) {
          return resolve('Incorrect click');
        }
        click = e.timeStamp;
        if (passive) {
          clearTimeout(timeout);
          return resolve(null);
        }
        function tick() {
          const el = currentTarget();
          if (el !== tracked) {
            audit = null;
            io.disconnect();
            tracked = el;
            intersection = null;
            if (el) {
              io.observe(el);
            }
          }
          const sample = intersection && active(el) ? describe(el) : null;
          if (sample && visible(el)) {
            if (audit) {
              proxy = performance.now();
              clearTimeout(timeout);
              io.disconnect();
              return resolve(null);
            }
            audit = sample;
          } else {
            audit = null;
          }
          requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      },
      once,
    );
  });
  function timingSummary() {
    const event = entries.find(
      (e) => e.entryType === 'event' && e.name === 'click' && Math.abs(e.startTime - click) < 1,
    );
    const soft = entries.find(
      (e) =>
        e.entryType === 'soft-navigation' &&
        new URL(e.name).pathname === path &&
        e.presentationTime >= click &&
        (event?.interactionId
          ? e.interactionId === event.interactionId
          : Math.abs(e.startTime - click) < 1),
    );
    const t0 = hover ?? down;
    const tasks = entries.filter((e) => e.entryType === 'longtask');
    const sum = (start, end) =>
      tasks.reduce(
        (total, e) =>
          total +
          Math.max(0, Math.min(end, e.startTime + e.duration) - Math.max(e.startTime, start)),
        0,
      );
    return {
      audit,
      rect: tracked.getBoundingClientRect().toJSON(),
      epoch: performance.timeOrigin + click,
      pointerLead: click - down,
      pointerOverLead: hover == null ? null : click - hover,
      intersection: passive ? null : intersection - click,
      frameProxy: passive ? null : proxy - click,
      softPresentation: soft ? soft.presentationTime - click : null,
      preClickLongTaskMs: sum(t0, click),
      postClickLongTaskMs: sum(click, proxy ?? performance.now()),
      inputDelay: event ? event.processingStart - click : null,
    };
  }

  window.__contentBench = {
    ready,
    read() {
      for (const ob of observers) {
        entries.push(...ob.takeRecords());
        ob.disconnect();
      }
      if (passive) {
        tracked = currentTarget();
        if (!active(tracked)) {
          throw Error('No active target after passive capture');
        }
        audit = describe(tracked);
        if (!audit) {
          throw Error('Empty target after passive capture');
        }
      }
      if (
        !tracked.isConnected ||
        tracked !== document.querySelector(root)?.querySelector(selector) ||
        !visible(tracked)
      ) {
        throw Error('Target changed or hidden before settlement');
      }
      return timingSummary();
    },
  };
}

async function openTarget({ page, cdp, cpu, mode, base, target }) {
  if (cpu > 1) {
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  }
  if (mode === 'cold') {
    await page.addInitScript(() => {
      const disable = () => document.documentElement.setAttribute('data-ruby-prefetch', 'off');
      if (document.documentElement) {
        disable();
      } else {
        document.addEventListener('readystatechange', disable, { once: true });
      }
    });
  }
  const neutral = target === 'installation' ? 'table' : 'installation';
  const link = (p) => page.locator(links + '[href="/' + p + '"]').first();
  await page.goto(base + '/' + neutral, { waitUntil: 'domcontentloaded' });
  await page
    .locator(root + ' h1')
    .first()
    .waitFor();
  await page.evaluate(() => document.fonts.ready.then(() => {}));
  await page.waitForTimeout(mode === 'cold' ? 500 : 2000);
  if (mode === 'revisit') {
    for (const dest of [target, neutral]) {
      await link(dest).click();
      await page.waitForURL(base + '/' + dest);
      await page
        .locator(root + ' ' + (dest === target ? targets[target] : 'h1'))
        .first()
        .waitFor();
      await page.waitForTimeout(500);
    }
  }
  const control = link(target);
  await control.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  return control;
}

async function measure({ base, page: target, cpu, mode, id }) {
  const page = await browser.newPage({ viewport });
  try {
    const cdp = await page.context().newCDPSession(page);
    const control = await openTarget({ page, cdp, cpu, mode, base, target });
    const frames = [];
    let before;
    if (opts.pixels) {
      before = await page.screenshot();
      cdp.on('Page.screencastFrame', ({ sessionId, data, metadata }) => {
        cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
        frames.push({ stamp: metadata.timestamp * 1000, data });
      });
      await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 });
    }
    await page.evaluate(arm, {
      root,
      path: '/' + target,
      selector: targets[target],
      passive: !!opts.passive,
    });
    if (mode === 'first-hover') {
      await control.hover();
      await page.waitForTimeout(250);
      await page.mouse.down();
      await page.mouse.up();
    } else {
      await control.click();
    }
    const error = await page.evaluate(() => window.__contentBench.ready);
    if (error) {
      throw Error(error);
    }
    await page.waitForTimeout(opts.passive ? 2000 * cpu : 500);
    if (opts.pixels && opts.passive) {
      await cdp.send('Page.stopScreencast');
    }
    const sample = await page.evaluate(() => window.__contentBench.read());
    if (opts.pixels) {
      if (!opts.passive) {
        await cdp.send('Page.stopScreencast');
      }
      const after = await page.screenshot();
      const match = identify(before, after, sample.rect, frames, sample.epoch);
      sample.pixelMatch = match.time;
      sample.pixelAudit = match.audit;
      if (match.image) {
        writeFileSync(join(out, id + '.png'), match.image);
      }
    }
    return sample;
  } finally {
    await page.close();
  }
}

function save() {
  const groups = Map.groupBy(samples, (s) => [s.base, s.page, s.mode, s.cpu].join(' '));
  const rows = Array.from(groups, ([key, series]) => {
    const metric = (get) => {
      const { attempts, missed, median, p90, max } = summarize(
        series.map((s) => ({ paint: get(s) })),
      );
      return { attempts, missed, median, p90, max };
    };
    return {
      key,
      softPresentation: metric((s) => s.softPresentation),
      frameProxy: metric((s) => s.frameProxy),
      ...(opts.pixels && {
        pixelMatch: metric((s) => s.pixelMatch),
        downToPixel: metric((s) => (s.pixelMatch == null ? null : s.pixelMatch + s.pointerLead)),
      }),
    };
  });
  writeFileSync(join(out, 'results.json'), JSON.stringify({ config, rows, samples }, null, 2));
}

async function measureRounds(cpu, mode, page) {
  for (let round = 0; round < runs; round++) {
    for (const base of round % 2 ? [...bases].reverse() : bases) {
      const item = {
        id: String(samples.length + 1).padStart(5, '0'),
        base,
        cpu,
        mode,
        page,
        round,
      };
      try {
        Object.assign(item, await measure(item));
      } catch (e) {
        item.error = String(e).split('\n')[0];
      }
      samples.push(item);
      save();
      console.log(
        item.id,
        base,
        cpu,
        mode,
        page,
        item.error ?? {
          soft: item.softPresentation,
          proxy: item.frameProxy,
          pixel: item.pixelMatch,
        },
      );
      if (item.error || (opts.pixels ? item.pixelMatch : item.softPresentation) == null) {
        process.exitCode = 1;
      }
    }
  }
}

try {
  for (const cpu of cpus) {
    for (const mode of modes) {
      for (const page of pages) {
        await measureRounds(cpu, mode, page);
      }
    }
  }
} finally {
  await browser.close();
}
