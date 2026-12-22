#!/usr/bin/env node
/*
 * Prerender smoke test: builds the small app in tools/prerender/app with one prerendered route per
 * library entry point, then checks that the build printed no server errors and that every page
 * reached the HTML with its content, resting icon paths and the style tags of provideRuby and
 * withRubyPalette.
 *
 *   node tools/prerender/check.mjs
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const out = join(root, 'dist/prerender-smoke/browser');
/** The routes of tools/prerender/app/pages.ts; the root page is named `root`. */
const routes = [
  '',
  'icons',
  'services',
  'overlays',
  'pickers',
  'blocks',
  'feedback',
  'data',
  'media',
  'ai',
  'effects',
  'animate-height',
  'navigation',
  'charts',
];

const build = spawnSync(
  process.execPath,
  [join(root, 'node_modules/@angular/cli/bin/ng.js'), 'build', 'prerender-smoke'],
  {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, NG_BUILD_MAX_WORKERS: process.env.NG_BUILD_MAX_WORKERS ?? '1' },
  },
);
process.stdout.write(build.stdout);
process.stderr.write(build.stderr);

const serverErrors = `${build.stdout}\n${build.stderr}`
  .split('\n')
  .filter((line) => /\bERROR\b|\w*Error:/.test(line));
const pageFailures = routes.flatMap((route) => {
  const name = route || 'root';
  const file = join(out, route, 'index.html');
  if (!existsSync(file)) {
    return [`${name}: no prerendered file`];
  }
  const html = readFileSync(file, 'utf8');
  return [
    html.includes(`data-smoke="${name}"`) ? '' : `${name}: page content missing`,
    /<path[^>]* d="/.test(html) ? '' : `${name}: no resting icon path`,
    html.includes('<style id="ruby-config"') ? '' : `${name}: no ruby-config style tag`,
    html.includes('<style id="ruby-palette"') ? '' : `${name}: no ruby-palette style tag`,
    name !== 'data' || html.includes('data-ruby-skeleton="pending"')
      ? ''
      : `${name}: the loading table shows its sample rows`,
  ].filter(Boolean);
});
const failures = [
  ...(build.status === 0 ? [] : [`ng build exited with ${build.status}`]),
  ...serverErrors.map((line) => `server error: ${line.trim()}`),
  ...pageFailures,
];

if (failures.length) {
  console.error(['', 'Prerender smoke test failed:', ...failures.map((f) => `- ${f}`)].join('\n'));
  process.exit(1);
}
console.log(`\nPrerender smoke test passed: ${routes.length} pages.`);
