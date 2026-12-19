import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

import { chromium } from 'playwright-core';
import ts from 'typescript';

import { summarize } from './nav-stats.mjs';

const base = process.argv[2] ?? '37c450e9';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage();
  for (const version of ['before', 'after']) {
    const modules = ['geometry', 'kinds', 'joins', 'memo', 'g2'].map((name) => {
      const folder = name === 'g2' ? 'showpiece/cursor' : 'foundations/shape';
      const path = `projects/ui/src/lib/${folder}/${name}.ts`;
      const source =
        version === 'before'
          ? execFileSync('git', ['show', `${base}:${path}`], { encoding: 'utf8' })
          : readFileSync(path, 'utf8');
      const { outputText } = ts.transpileModule(source, {
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
      });
      return `((exports, require) => { ${outputText} })(window.${version}, () => window.${version});`;
    });
    await page.addScriptTag({ content: `window.${version} = {};\n${modules.join('\n')}` });
  }
  // oxlint-disable-next-line max-lines-per-function -- Playwright runs both shape implementations and the timer together in one browser context.
  const results = await page.evaluate(() => {
    const { rectShape, tabsShape, edgeNotchShape } = window.before;
    const cases = { card: [], pill: [], bar: [], tabs: [], notch: [] };
    for (let i = 0; i < 1024; i++) {
      const x = 40 + i / 4;
      const ctx = {
        width: 400 + i / 16,
        height: 160,
        radii: [20, 20, 20, 20],
        smooth: 0.6,
        length: (_, fallback) => fallback,
        target: { x, y: 0, width: 80, height: 32, radius: 12 },
      };
      cases.card.push(rectShape(ctx));
      cases.pill.push(rectShape({ ...ctx, height: 36, radii: [999, 999, 999, 999] }));
      cases.bar.push({
        points: [
          [x, x],
          [x + 24, x],
          [x + 24, 320],
          [x, 320],
        ],
        radii: [6, 6, 0, 0],
      });
      cases.tabs.push(tabsShape({ ...ctx, width: 420 }));
      cases.notch.push(
        edgeNotchShape({ ...ctx, target: { x, y: 144, width: 32, height: 32, radius: 16 } }),
      );
    }
    // The original directive built its key inline, before drawingKey was extracted.
    const originalKey = (outlines, smooth, offset) =>
      `${smooth} ${offset} ${outlines.map((g) => `${g.points.join(' ')}/${g.radii.join(' ')}`).join(' | ')}`;
    cases.cached = cases.card.map((_, i) => cases.card[i % 16]);
    cases.repeated = cases.card.map(() =>
      rectShape({ width: 144, height: 36, radii: [999, 999, 999, 999] }),
    );
    function checkKeys() {
      // A key collision could reuse a different outline even when the paths themselves are correct.
      const keys = new Map();
      const checkKey = (outlines, smooth, offset) => {
        const key = window.after.drawingKey(outlines, smooth, offset);
        const reference = originalKey(outlines, smooth, offset);
        if (keys.has(key) && keys.get(key) !== reference) {
          throw Error(`Drawing key collision: ${key}`);
        }
        keys.set(key, reference);
      };
      for (const g of Object.values(cases).flat()) {
        checkKey([g], 0.6, 2);
      }
      const card = cases.card[0];
      for (const delta of [0, 0.0001]) {
        checkKey([card], 0.6 + delta, 2);
        checkKey([card], 0.6, 2 + delta);
        checkKey([card, cases.tabs[0]], 0.6, 2);
        checkKey([cases.tabs[0], card], 0.6, 2);
        for (let i = 0; i < 4; i++) {
          checkKey([{ ...card, radii: card.radii.with(i, 20 + delta) }], 0.6, 2);
        }
      }
    }
    checkKeys();
    function checkOffsets() {
      // Exercise the fallback for small or collapsing edges and fractional offsets.
      for (let i = 0; i < 1024; i++) {
        const x = i / 37;
        const y = -i / 11;
        const w = (i % 97) / 10;
        const h = (i % 89) / 7;
        const g = {
          points: [
            [x, y],
            [x + w, y],
            [x + w, y + h],
            [x, y + h],
          ],
          radii: [i % 5, 0, 999, 2.25],
        };
        const offset = ((i % 43) - 21) / 9;
        const smooth = (i % 11) / 10;
        const check = ({ shapePath, offsetGeometry }) => {
          const ring = offsetGeometry(g, offset);
          return JSON.stringify([ring, shapePath(g, smooth), shapePath(ring, smooth)]);
        };
        if (check(window.before) !== check(window.after)) {
          throw Error(`Offset mismatch at ${i}`);
        }
        g.radii.fill((i % 37) / 13);
        if (check(window.before) !== check(window.after)) {
          throw Error(`Rectangle mismatch at ${i}`);
        }
      }
    }
    checkOffsets();
    const results = {};
    const time = (name, batch, draw) => {
      const samples = draw.map(() => []);
      for (let round = 0; round < 16; round++) {
        for (let i = 0; i < draw.length; i++) {
          const index = (round + i) % draw.length;
          const start = performance.now();
          let checksum = 0;
          let count = 0;
          let elapsed;
          // A single batch of unchanged outlines can be shorter than the browser timer tick.
          do {
            for (const g of batch) {
              const d = draw[index](g);
              checksum += d.charCodeAt(d.length - 2);
            }
            count += batch.length;
            elapsed = performance.now() - start;
          } while (elapsed < 5);
          window.checksum = checksum;
          if (round >= 3) {
            samples[index].push((elapsed * 1000) / count);
          }
        }
      }
      results[name] = samples;
    };
    for (const [name, inputs] of Object.entries(cases)) {
      const cached = name === 'cached' || name === 'repeated';
      const make = ({ shapePath, offsetGeometry, drawingKey = originalKey, lru }) => {
        if (cached) {
          const cache = lru(256);
          return (g) =>
            cache(
              drawingKey([g], 0.6, 2),
              () => shapePath(g, 0.6) + shapePath(offsetGeometry(g, 2), 0.6),
            );
        }
        return (g) =>
          shapePath(g, 0.6) + (name === 'bar' ? '' : shapePath(offsetGeometry(g, 2), 0.6));
      };
      const draw = [make(window.before), make(window.after)];
      for (const g of inputs) {
        if (draw[0](g) !== draw[1](g)) {
          throw Error(`Path mismatch for ${name} ${JSON.stringify(g)}`);
        }
      }
      const batch = cached ? Array(32).fill(inputs).flat() : inputs;
      time(name, batch, draw);
    }

    // Attach the paths to the document so the browser processes real SVG updates.
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    document.body.append(svg);
    const addPath = () => {
      const path = document.createElementNS(svg.namespaceURI, 'path');
      svg.append(path);
      return path;
    };

    // Remove all geometry work from the third run, retaining both SVG writes.
    for (const name of ['card', 'tabs']) {
      const make =
        ({ shapePath, offsetGeometry }) =>
        (g) => [shapePath(g, 0.6), shapePath(offsetGeometry(g, 2), 0.6)];
      const original = make(window.before);
      const batch = cases[name].map((g) => ({ g, ready: original(g) }));
      const write = (generate) => {
        const fill = addPath();
        const ring = addPath();
        return ({ g, ready }) => {
          const [d, focus] = generate ? generate(g) : ready;
          fill.setAttribute('d', d);
          ring.setAttribute('d', focus);
          return d;
        };
      };
      time(name + '-svg', batch, [write(original), write(make(window.after)), write(null)]);
    }

    function measureCursor() {
      const cursor = ({ g2Rect, cursorOutline }) => {
        const path = addPath();
        const outline = cursorOutline
          ? cursorOutline(path)
          : (w, h, r) => path.setAttribute('d', g2Rect(w, h, r));
        return { path, outline };
      };
      const cursors = [cursor(window.before), cursor(window.after)];
      const frames = Array.from({ length: 2048 }, (_, i) => ({
        x: i / 8,
        y: 10 + i / 16,
        w: 120,
        h: 48,
        r: 12,
      }));
      const morph = frames.map((frame, i) => ({
        ...frame,
        w: 10 + i / 16,
        h: 10 + i / 64,
        r: 5 + i / 256,
      }));
      for (const frame of [
        ...morph,
        ...frames.slice(0, 2),
        { w: 120, h: 48, r: 8 },
        { w: 120, h: 36, r: 8 },
      ]) {
        for (const c of cursors) {
          c.outline(frame.w, frame.h, frame.r);
        }
        if (cursors[0].path.getAttribute('d') !== cursors[1].path.getAttribute('d')) {
          throw Error(`Cursor mismatch ${JSON.stringify(frame)}`);
        }
      }
      const observer = new MutationObserver(() => {});
      observer.observe(cursors[1].path, { attributes: true, attributeFilter: ['d'] });
      cursors[1].outline(120, 36, 8);
      if (observer.takeRecords().length) {
        throw Error('Unchanged cursor rewrote its path');
      }
      observer.disconnect();
      const update = (move) =>
        cursors.map(({ path, outline }) => ({ x, y, w, h, r }) => {
          outline(w, h, r);
          if (move) {
            path.setAttribute(
              'transform',
              `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(1.000)`,
            );
          }
          return 'ok';
        });
      time('cursor-resize', morph, update(true));
      time('cursor-move', frames, update(true));
      time('cursor-outline', frames, update(false));
      for (const { path } of cursors) {
        if (path.getBBox().width !== 120) {
          throw Error('Unexpected cursor width');
        }
      }
    }
    measureCursor();
    return results;
  });
  console.log(
    `Chromium ${browser.version()}, median µs per call, see shape-bench.md for workloads`,
  );
  for (const [name, samples] of Object.entries(results)) {
    const [before, after, ready] = samples.map(
      (times) => summarize(times.map((paint) => ({ paint }))).median,
    );
    console.log(name, before.toFixed(3), after.toFixed(3), (before / after).toFixed(2) + 'x');
    if (ready !== undefined) {
      console.log('  precomputed paths', ready.toFixed(3), (before / ready).toFixed(2) + 'x');
    }
  }
} finally {
  await browser.close();
}
