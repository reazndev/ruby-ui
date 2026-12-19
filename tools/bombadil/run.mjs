import { spawn } from 'node:child_process';
import { once } from 'node:events';
import {
  cpSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

import { campaign } from './campaign.mjs';
import { currentPlan } from './plan.mjs';
import { cli } from './results.mjs';
import { startShowcase } from '../perf/serve.mjs';

const [, , mode, file] = process.argv;
const overnight = mode === '--overnight';
const replay = mode === '--replay';
const registry = readFileSync('projects/showcase/src/app/pages/registry.ts', 'utf8');
const planned = ['changed', 'weekly', 'nightly'].includes(mode);
const root =
  process.env.BOMBADIL_OUTPUT ||
  join(homedir(), '.cache/ruby-ui', 'bombadil-' + crypto.randomUUID());
const site = join(root, 'site');
const start = Date.now();
// One cycle allocates four slots to overlays, three each to menus and pickers, and two to each remaining group.
const routes = [
  'dialog',
  'menu',
  'combobox',
  'command-menu',
  'date-picker',
  'context-menu',
  'tabs',
  'form-field',
  'auth',
  '',
  'popover',
  'select',
  'search-field',
  'accordion',
  'multi-select',
  'menu',
  'dialog',
  'input',
  'chat',
  '',
];
const specs = {
  overlays: [
    'dialog',
    'date-picker',
    'date-range-picker',
    'popover',
    'menu',
    'context-menu',
    'command-menu',
  ],
  pickers: ['select', 'combobox', 'multi-select'],
  navigation: ['tabs', 'accordion', 'sidebar'],
};

function validateTarget({ route, section }) {
  if (
    typeof route !== 'string' ||
    !/^[a-z0-9-]*$/.test(route) ||
    !registry.includes("path: '" + route + "'")
  ) {
    throw Error('Unknown showcase route');
  }
  if (section !== undefined && (typeof section !== 'string' || !/^[a-z0-9-]+$/.test(section))) {
    throw Error('Invalid example anchor');
  }
}

function scenario(route, round) {
  validateTarget({ route });
  const spec = Object.keys(specs).find((key) => specs[key].includes(route)) ?? 'common';
  const theme = round % 2 ? 'dark' : 'light';
  const speed = [2, 3, 0][round % 3];
  const width = [1280, 390, 1280, 1280, 390, 390][round % 6];
  return { route, theme, speed, width, spec: route ? spec : null };
}

function replayScenario() {
  if (!file) {
    throw Error('Pass the path to a trace file.');
  }
  const path = join(dirname(resolve(file)), 'scenario.json');
  const { route, theme, speed, width, section } = JSON.parse(readFileSync(path, 'utf8'));
  if (
    typeof route !== 'string' ||
    !['dark', 'light'].includes(theme) ||
    ![0, 2, 3].includes(speed) ||
    ![390, 1280].includes(width)
  ) {
    throw Error('Invalid scenario in ' + path);
  }
  validateTarget({ route, section });
  return { ...scenario(route, 0), theme, speed, width, section };
}

function prepare(build) {
  cpSync(build, site, { recursive: true });
  // Set preferences before Angular reads them, only in the temporary build.
  const index = join(site, 'index.html');
  const init = `<script>
    const params = new URLSearchParams(location.search);
    for (const key of ['ru-speed', 'ru-theme']) {
      if (params.has(key)) localStorage.setItem(key, params.get(key));
    }
    // Enter can activate a focused link even though the click generator skips links.
    document.addEventListener('click', event => {
      const link = event.target.closest?.('a[href]');
      if (link && new URL(link.href, location.href).origin !== location.origin) event.preventDefault();
    });
  </script>`;
  writeFileSync(index, readFileSync(index, 'utf8').replace('<head>', '<head>' + init));
}

function exploreOptions(settings, dir) {
  const options = replay
    ? ['--reproduce', resolve(file)]
    : ['--output-path', join(dir, 'trace.bin')];
  if (settings.trace) {
    options.push('--reproduce', settings.trace);
  } else if (planned) {
    if (settings.stopEarly) {
      options.push('--exit-on-violation');
    }
    options.push('--time-limit', settings.seconds + 's');
  } else if (overnight) {
    options.push('--time-limit-fuzz', '4m', '--time-limit-run', '45s', '--parallelism', '1');
  } else if (!replay) {
    options.push('--time-limit', '2m');
  }
  return options;
}

async function explorationResult({ code, output, config, settings, dir }) {
  if (planned) {
    if (code === 0 || code === 2) {
      return config;
    }
    if (settings.trace && output.includes('diverged')) {
      return null;
    }
    throw Error('Bombadil failed in ' + dir + ' ' + output.slice(-500));
  }
  if (code !== 0) {
    process.exitCode = code ?? 1;
  }
  if (overnight && !readdirSync(dir).some((name) => name.endsWith('.bin'))) {
    console.error(output.slice(-500));
    await new Promise((resolve) => setTimeout(resolve, 10000));
  }
  return readdirSync(dir).reduce((sum, name) => sum + statSync(join(dir, name)).size, 0);
}

async function explore(config, index, settings = {}) {
  const { route, theme, speed, width, spec } = config;
  const dir =
    settings.dir ?? join(root, String(index).padStart(3, '0') + '-' + (route || 'browse'));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'scenario.json'), JSON.stringify(config));
  const url = new URL('/' + route, origin);
  if (url.origin !== origin) {
    throw Error('Expected a local showcase route.');
  }
  url.searchParams.set('ru-theme', theme);
  url.searchParams.set('ru-speed', speed);
  if (config.section) {
    url.hash = config.section;
  }
  const options = exploreOptions(settings, dir);
  console.log(new Date().toISOString(), dir, theme, speed, width);
  const child = spawn(
    cli,
    [
      'browser',
      overnight ? 'fuzz' : 'test',
      '--headless',
      '--width',
      String(width),
      '--height',
      '900',
      ...options,
      url.href,
      ...(spec ? ['tools/bombadil/' + spec + '.ts'] : []),
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );
  const log = join(dir, 'run.log');
  for (const stream of [child.stdout, child.stderr]) {
    stream.on('data', (data) => writeFileSync(log, data, { flag: 'a' }));
  }
  const [code] = await once(child, 'close');
  const output = readFileSync(log, 'utf8');
  console.log('Exit', code, output.trim().split('\n').at(-1));
  return explorationResult({ code, output, config, settings, dir });
}

function selectedPlan() {
  if (!planned) {
    return null;
  }
  if (process.env.BOMBADIL_PLAN) {
    return JSON.parse(readFileSync(process.env.BOMBADIL_PLAN, 'utf8'));
  }
  return currentPlan(mode);
}
const plan = selectedPlan();
if (plan) {
  if (!Number.isFinite(plan.minutes) || plan.minutes < 0 || plan.minutes > 480) {
    throw Error('Invalid browser budget');
  }
  plan.targets.forEach(validateTarget);
}
if (plan && !plan.targets.length) {
  console.log('No changed demos or components.');
  process.exit(0);
}
mkdirSync(dirname(root), { recursive: true });
mkdirSync(root, { mode: 0o700 });
const headBuild = 'dist/showcase/browser';
let activeBuild = headBuild;
prepare(activeBuild);
const { origin, stop, server } = await startShowcase(site);
try {
  if (plan) {
    writeFileSync(join(root, 'plan.json'), JSON.stringify(plan, null, 2));
    await campaign(
      plan,
      root,
      async ({ target, round, dir, seconds, trace, build = headBuild, stopEarly }) => {
        if (activeBuild !== build) {
          rmSync(site, { recursive: true, force: true });
          prepare(build);
          activeBuild = build;
        }
        if (!server.listening) {
          throw Error('Showcase server stopped.');
        }
        const config = trace
          ? target
          : { ...scenario(target.route, round), section: target.section };
        return explore(config, 0, { dir, seconds, trace, stopEarly });
      },
      mode === 'changed' ? process.env.BOMBADIL_BASE_BUILD : null,
    );
  } else if (overnight) {
    let bytes = 0;
    for (let i = 0; Date.now() - start < 5 * 3600_000 && bytes < 8 * 1024 ** 3; i++) {
      if (!server.listening) {
        throw Error('Showcase server stopped.');
      }
      const round = Math.floor(i / routes.length);
      const route = routes[i % routes.length];
      bytes += await explore(scenario(route, round + (i % routes.length)), i);
    }
  } else {
    const config = replay ? replayScenario() : scenario(mode ?? '', 0);
    await explore(config, 0);
  }
} finally {
  stop();
  rmSync(site, { recursive: true, force: true });
}
