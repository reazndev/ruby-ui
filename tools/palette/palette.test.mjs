// Browser checks for withRubyPalette: the custom palette wins in light, system dark, explicit dark
// and a scoped light section, and the managed style tags apply under a strict CSP with a nonce.
// It bundles the library's palette code with esbuild and compiles ruby.scss with Sass (both come
// with @angular/build), serves them behind a Content-Security-Policy, and reads computed tokens.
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
import { compileString } from 'sass';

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
        "export { paletteCss } from './projects/ui/src/lib/foundations/theme/palette';",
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
const { paletteCss } = await import(`data:text/javascript;base64,${Buffer.from(library.text).toString('base64')}`);
const sheet = paletteCss(PALETTE);
const ruby = compileString("@use 'ruby' with ($fonts: false);", {
  loadPaths: [join(root, 'projects/ui/styles'), join(root, 'node_modules')],
}).css;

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
const files = { '/': ['text/html', page], '/ruby.css': ['text/css', ruby], '/palette.js': ['text/javascript', library.text] };
const csp = `default-src 'self'; style-src 'self' 'nonce-${NONCE}'; script-src 'self' 'nonce-${NONCE}'`;
const server = createServer((req, res) => {
  const file = files[req.url ?? '/'];
  if (!file) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': file[0], 'content-security-policy': csp }).end(file[1]);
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
    document.addEventListener('securitypolicyviolation', (e) => window.violations.push(e.violatedDirective));
  });
  await tab.goto(origin + '/');
  await tab.locator('html[data-ready]').waitFor({ state: 'attached' });
  await tab.evaluate(
    ([htmlTheme, sectionTheme]) => {
      if (htmlTheme) document.documentElement.setAttribute('data-theme', htmlTheme);
      if (sectionTheme) document.querySelector('section').setAttribute('data-theme', sectionTheme);
    },
    [html, section],
  );
  return tab;
}

const NAMES = ['--ruby-700', '--ruby-bright', '--ruby-deep', '--pri-ink', '--accent-fg', '--page', '--n1-top', '--ink', '--r'];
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
  for (const name of ['--ruby-700', '--ruby-bright', '--ruby-deep', '--pri-ink', '--n1-top', '--ink'])
    assert.equal(computed[name], expected.get(name), name);
  assert.equal(computed['--page'], expected.get('--l-0-bg'), '--page');
  assert.ok(computed['--accent-fg'].includes(expected.get('--ruby-bright')), '--accent-fg');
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
      await tab.evaluate(() => ['ruby-config', 'ruby-palette'].map((id) => document.getElementById(id)?.nonce)),
      [NONCE, NONCE],
    );
  } finally {
    await tab.close();
  }
});
