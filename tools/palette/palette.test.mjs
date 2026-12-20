// Browser checks for withRubyPalette: the custom palette wins in light, system dark, explicit dark
// and a scoped light section, and the managed style tags apply under a strict CSP with a nonce.
// Also checks the stylesheet defaults provideRuby() leaves alone (radius, density, card padding,
// font) for the Base default and the Ruby preset, which jsdom cannot compute. It bundles the framework-free palette code with esbuild and compiles
// ruby.scss and card.scss with Sass (both come with @angular/build), serves them behind a
// Content-Security-Policy, and reads computed values.
//
//   node --test tools/palette/palette.test.mjs
//   CHROMIUM_PATH=/path/to/chromium node --test tools/palette/palette.test.mjs
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { compile, compileString } from 'sass';

const root = fileURLToPath(new URL('../../', import.meta.url));
const NONCE = 'ruby-palette-check';
const PALETTE = { accent: '#0271f3', ground: '#f1f5f9' };
const CONFIG_CSS = ':root {\n  --r: 10px;\n}';
const LIGHT = ":root, [data-theme='light'] {";
const DARK = "[data-theme='dark'] {";

const [library] = (
  await build({
    stdin: {
      contents: [
        "export { paletteCss } from './projects/ui/src/lib/foundations/theme/palette-css';",
        "export { upsertManagedStyle } from './projects/ui/src/lib/foundations/config/style-tag';",
      ].join('\n'),
      resolveDir: root,
      loader: 'ts',
    },
    bundle: true,
    format: 'esm',
    platform: 'browser',
    tsconfig: join(root, 'tsconfig.json'),
    write: false,
  })
).outputFiles;
let sheet;
before(async () => {
  const { paletteCss } = await import(
    `data:text/javascript;base64,${Buffer.from(library.text).toString('base64')}`
  );
  sheet = paletteCss(PALETTE);
});
const loadPaths = [join(root, 'projects/ui/styles'), join(root, 'node_modules')];
const ruby = compileString("@use 'ruby' with ($fonts: false);", { loadPaths }).css;
const card = compile(join(root, 'projects/ui/src/lib/layout/card.scss'), { loadPaths }).css;

/** The declarations of one block of the palette stylesheet, as a map. */
const tokens = (selector) =>
  new Map(
    sheet
      .split(selector)[1]
      .split('}')[0]
      .split(';')
      .map((line) => line.trim().split(': '))
      .filter(([name, value]) => name && value),
  );

const page = `<!doctype html>
<html lang="en">
  <head>
    <link rel="stylesheet" href="/ruby.css">
    <script type="module" nonce="${NONCE}">
      import { paletteCss, upsertManagedStyle } from '/palette.js';
      upsertManagedStyle(document, 'ruby-config', ${JSON.stringify(CONFIG_CSS)}, '${NONCE}');
      upsertManagedStyle(document, 'ruby-palette', paletteCss(${JSON.stringify(PALETTE)}), '${NONCE}');
      document.documentElement.setAttribute('data-ready', '');
    </script>
  </head>
  <body><section>Scoped</section></body>
</html>`;
/**
 * No config or palette tag: what an app gets from provideRuby() or no provideRuby at all. Base is
 * the library default; `data-ruby-appearance="ruby"` is what provideRuby writes for the Ruby preset.
 */
const plain = (attributes = '') => `<!doctype html>
<html lang="en"${attributes}>
  <head>
    <link rel="stylesheet" href="/ruby.css">
    <link rel="stylesheet" href="/card.css">
  </head>
  <body>
    <div class="ruby-card" id="card"><div class="ruby-card-surface"></div></div>
    <div style="--card-pad: 4px 4px 12px">
      <div class="ruby-card" id="nested"><div class="ruby-card-surface"></div></div>
    </div>
  </body>
</html>`;
const files = {
  '/': ['text/html', page],
  '/plain': ['text/html', plain()],
  '/plain-ruby': ['text/html', plain(' data-ruby-appearance="ruby"')],
  '/ruby.css': ['text/css', ruby],
  '/card.css': ['text/css', card],
  '/palette.js': ['text/javascript', library.text],
};
const csp = `default-src 'self'; style-src 'self' 'nonce-${NONCE}'; script-src 'self' 'nonce-${NONCE}'`;
const server = createServer((req, res) => {
  const file = files[req.url ?? '/'];
  if (!file) {
    return res.writeHead(404).end();
  }
  // The plain pages set --card-pad inline on a wrapper, which the strict policy would block.
  const policy = req.url?.startsWith('/plain') ? {} : { 'content-security-policy': csp };
  res.writeHead(200, { 'content-type': file[0], ...policy }).end(file[1]);
});

let browser;
let origin;
before(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
});
after(async () => {
  await browser?.close();
  server.close();
});

/** Opens the page in a color scheme, with `data-theme` on <html> and on the section when given. */
async function open(colorScheme, { html, section } = {}) {
  const tab = await browser.newPage({ colorScheme });
  await tab.addInitScript(() => {
    window.violations = [];
    document.addEventListener('securitypolicyviolation', (e) =>
      window.violations.push(e.violatedDirective),
    );
  });
  await tab.goto(origin + '/');
  await tab.locator('html[data-ready]').waitFor({ state: 'attached' });
  await tab.evaluate(
    ([htmlTheme, sectionTheme]) => {
      if (htmlTheme) {
        document.documentElement.setAttribute('data-theme', htmlTheme);
      }
      if (sectionTheme) {
        document.querySelector('section').setAttribute('data-theme', sectionTheme);
      }
    },
    [html, section],
  );
  return tab;
}

const NAMES = [
  '--ruby-700',
  '--ruby-bright',
  '--ruby-deep',
  '--pri-ink',
  '--accent-fg',
  '--page',
  '--n1-top',
  '--ink',
  '--r',
];
const read = (tab, selector) =>
  tab.evaluate(
    ([sel, names]) => {
      const style = getComputedStyle(document.querySelector(sel));
      return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name).trim()]));
    },
    [selector, NAMES],
  );

/** The computed tokens match the palette's block for the mode. */
function assertMode(computed, selector) {
  const expected = tokens(selector);
  for (const name of [
    '--ruby-700',
    '--ruby-bright',
    '--ruby-deep',
    '--pri-ink',
    '--n1-top',
    '--ink',
  ]) {
    assert.equal(computed[name], expected.get(name), name);
  }
  assert.equal(computed['--page'], expected.get('--l-0-bg'), '--page');
  // Light accent text is ruby 700 itself; dark mixes the bright step with white.
  if (selector === LIGHT) {
    assert.equal(computed['--accent-fg'], expected.get('--ruby-700'), '--accent-fg');
  } else {
    assert.ok(computed['--accent-fg'].includes(expected.get('--ruby-bright')), '--accent-fg');
  }
}

const cases = [
  ['light', 'light', {}, 'html', LIGHT],
  ['system dark', 'dark', {}, 'html', DARK],
  ['explicit dark', 'light', { html: 'dark' }, 'html', DARK],
  ['scoped light section in dark', 'dark', { html: 'dark', section: 'light' }, 'section', LIGHT],
];
for (const [name, scheme, themes, selector, block] of cases) {
  test(`the palette wins in ${name}`, async () => {
    const tab = await open(scheme, themes);
    try {
      assertMode(await read(tab, selector), block);
    } finally {
      await tab.close();
    }
  });
}

test('the managed style tags apply under a strict CSP with a nonce', async () => {
  const tab = await open('light');
  try {
    assert.deepEqual(await tab.evaluate(() => window.violations), []);
    const computed = await read(tab, 'html');
    assert.equal(computed['--r'], '10px');
    assert.equal(computed['--ruby-700'], PALETTE.accent);
    assert.deepEqual(
      await tab.evaluate(() =>
        ['ruby-config', 'ruby-palette'].map((id) => document.getElementById(id)?.nonce),
      ),
      [NONCE, NONCE],
    );
  } finally {
    await tab.close();
  }
});

const appearances = [
  {
    name: 'Base',
    path: '/plain',
    radius: '8px',
    cardRadius: '12px',
    font: /^system-ui, sans-serif$/,
  },
  {
    name: 'Ruby',
    path: '/plain-ruby',
    radius: '999px',
    cardRadius: '20px',
    font: /^"?Figtree Round"?,/,
  },
];

for (const { name, path, radius, cardRadius } of appearances) {
  test(`the ${name} stylesheet defaults stand without config, and a wrapper cannot pad nested cards`, async () => {
    const tab = await browser.newPage();
    try {
      await tab.goto(origin + path);
      const computed = await tab.evaluate(() => {
        const root = getComputedStyle(document.documentElement);
        const padding = (id) =>
          getComputedStyle(document.querySelector(`#${id} .ruby-card-surface`)).padding;
        return {
          radius: root.getPropertyValue('--r').trim(),
          cardRadius: root.getPropertyValue('--r-card').trim(),
          density: root.getPropertyValue('--density').trim(),
          cardPad: root.getPropertyValue('--card-pad-default').trim(),
          card: padding('card'),
          nested: padding('nested'),
        };
      });
      assert.deepEqual(computed, {
        radius,
        cardRadius,
        density: '0.95',
        cardPad: '16px 18px 18px',
        card: '16px 18px 18px',
        nested: '16px 18px 18px',
      });
    } finally {
      await tab.close();
    }
  });
}

for (const { name, path, font } of appearances) {
  for (const colorScheme of ['light', 'dark']) {
    test(`the ${name} stylesheet paints body and accepts :root overrides in ${colorScheme} mode`, async () => {
      const tab = await browser.newPage({ colorScheme });
      try {
        await tab.goto(origin + path);
        const body = await tab.evaluate(() => {
          const style = getComputedStyle(document.body);
          const sample = document.createElement('div');
          sample.style.color = 'var(--fg)';
          sample.style.backgroundColor = 'var(--page)';
          document.body.append(sample);
          const expected = getComputedStyle(sample);
          return {
            font: style.fontFamily,
            foreground: style.color === expected.color,
            background: style.backgroundColor === expected.backgroundColor,
          };
        });
        assert.match(body.font, font);
        assert.ok(body.foreground && body.background);
        await tab.addStyleTag({ content: ':root { --ruby-700: #2458ba; --r: 6px; }' });
        const computed = await read(tab, 'html');
        assert.equal(computed['--ruby-700'], '#2458ba');
        assert.equal(computed['--r'], '6px');
      } finally {
        await tab.close();
      }
    });
  }
}

test('forced colors keep a boundary around CSS-painted controls', async () => {
  const tab = await browser.newPage({ forcedColors: 'active' });
  try {
    await tab.goto(origin + '/plain');
    const face = await tab.evaluate(() => {
      const span = document.createElement('span');
      span.className = 'ruby-css-face';
      document.body.append(span);
      const before = getComputedStyle(span, '::before');
      return [before.borderTopStyle, before.borderTopWidth];
    });
    assert.deepEqual(face, ['solid', '1px']);
  } finally {
    await tab.close();
  }
});
