import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';

import ts from 'typescript';

import { parseFront, showcasePages, slugOf } from '../api-docs/guides.cjs';

const read = (file) => readFileSync(file, 'utf8');
const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).trimEnd();
const local = (file) => relative(process.cwd(), file);
const registry = 'projects/showcase/src/app/pages/registry.ts';
const pages = showcasePages().map(({ file, path }) => ({ file: local(file), route: path }));
pages.push({ file: dirname(registry) + '/home/home-page.ts', route: '' });
export const routes = pages.map((page) => page.route);

export function changedFiles(base) {
  return [
    ...new Set(
      [
        git('diff', '--name-only', '--no-renames', '-z', base, '--', 'projects'),
        git('ls-files', '--others', '--exclude-standard', '-z', '--', 'projects'),
      ].flatMap((list) => list.split('\0')),
    ),
  ].filter(
    (file) =>
      /\.(ts|scss|css|html)$/.test(file) &&
      !/\.spec\.ts$|\/icons\/set\/|\/pages\/changelog\/latest\.ts$/.test(file),
  );
}

function importSymbols(node) {
  const bindings = node.importClause?.namedBindings;
  return bindings && ts.isNamedImports(bindings)
    ? bindings.elements.filter((b) => !b.isTypeOnly).map((b) => b.name)
    : [node.moduleSpecifier];
}

function linkSymbol(checker, symbol, link, file) {
  let entry = checker.getSymbolAtLocation(symbol);
  if (entry && entry.flags & ts.SymbolFlags.Alias) {
    entry = checker.getAliasedSymbol(entry);
  }
  for (const decl of entry?.declarations ?? []) {
    link(local(decl.getSourceFile().fileName), file);
  }
}

function linkImports(src, file, checker, classes, link) {
  for (const node of src.statements) {
    if (ts.isClassDeclaration(node) && node.name) {
      classes.set(node.name.text, file);
    }
    if (!ts.isImportDeclaration(node) || node.importClause?.isTypeOnly) {
      continue;
    }
    const symbols = importSymbols(node);
    for (const symbol of symbols) {
      linkSymbol(checker, symbol, link, file);
    }
  }
}

// Resolve individual named imports through barrel exports so a select edit does
// not automatically include every picker.
export function dependencies() {
  const config = ts.getParsedCommandLineOfConfigFile(
    'projects/showcase/tsconfig.app.json',
    {},
    ts.sys,
  );
  const program = ts.createProgram(config.fileNames, config.options);
  const checker = program.getTypeChecker();
  const users = new Map();
  const classes = new Map();
  function link(source, consumer) {
    if (!users.has(source)) {
      users.set(source, new Set());
    }
    users.get(source).add(consumer);
  }
  for (const src of program.getSourceFiles()) {
    const file = local(src.fileName);
    if (!file.startsWith('projects/') || src.isDeclarationFile) {
      continue;
    }
    linkImports(src, file, checker, classes, link);
    for (const [, asset] of src.text.matchAll(/['"]([.\w/-]+\.(?:scss|css|html))['"]/g)) {
      link(local(resolve(dirname(file), asset)), file);
    }
  }
  for (const name of readdirSync('docs/components').filter((n) => n.endsWith('.md'))) {
    const guide = parseFront(read('docs/components/' + name));
    const page = pages.find((p) => '/' + p.route === guide.showcase);
    if (page) {
      for (const symbol of guide.classes?.match(/\w+/g) ?? []) {
        const file = classes.get(symbol);
        if (file) {
          link(file, page.file);
        }
      }
    }
  }
  return users;
}

export function affected(files, users) {
  const distance = new Map(files.map((file) => [file, 0]));
  for (const [file, depth] of distance) {
    // Shared example chrome appears on every page. Follow it only for direct edits to the kit.
    if (file.includes('/app/kit/') && !files.some((f) => f.includes('/app/kit/'))) {
      continue;
    }
    for (const next of users.get(file) ?? []) {
      if (!distance.has(next)) {
        distance.set(next, depth + 1);
      }
    }
  }
  return distance;
}

export function changedSections(previous, current) {
  const sections = (text) =>
    new Map(
      [...text.matchAll(/<sc-section\b[^>]*?\btitle="([^"]+)"[\s\S]*?<\/sc-section>/g)].map(
        ([section, title]) => [slugOf(title.replace(/[()]/g, ' ')), section],
      ),
    );
  const before = sections(previous);
  return [...sections(current)]
    .filter(([id, body]) => id && before.get(id) !== body)
    .map(([id]) => id);
}

function oldFile(base, file) {
  return git('ls-tree', '--name-only', base, '--', file) ? git('show', base + ':' + file) : '';
}

function changeReason(depth) {
  if (depth === 0) {
    return 'changed page';
  }
  return depth === 1 ? 'direct use' : 'consumer';
}

function budget(nightly, majorRelease, targets) {
  if (nightly) {
    return 120;
  }
  if (majorRelease) {
    return 30;
  }
  return targets.length ? 3 : 0;
}

function changedTargets(distance, previous, base) {
  const targets = [];
  for (const { file, route } of pages) {
    const depth = distance.get(file);
    const added = previous !== null && !previous.includes("path: '" + route + "'");
    if (depth === undefined && !added) {
      continue;
    }
    const sections = depth === 0 ? changedSections(oldFile(base, file), read(file)) : [];
    if (sections.length) {
      for (const section of sections) {
        targets.push({ route, section, reason: 'changed example', depth: 0 });
      }
    } else {
      targets.push({
        route,
        reason: added ? 'new page' : changeReason(depth),
        depth: depth ?? 0,
      });
    }
  }
  targets.sort((a, b) => a.depth - b.depth);
  return targets;
}

function weeklyPlan(shard) {
  const targets = routes
    .filter((_, i) => shard === null || i % 2 === shard)
    .map((route) => ({ route, reason: 'weekly' }));
  return { minutes: shard === null ? 480 : 240, targets };
}

function broadChange(files) {
  const shared = files.some(
    (f) =>
      f.includes('/foundations/') || f.includes('/tokens/') || /\/styles?\.(scss|css)$/.test(f),
  );
  return (
    shared ||
    files.some(
      (f) =>
        /\/(index|public-api)\.ts$/.test(f) ||
        !existsSync(f) ||
        f.includes('/app/kit/') ||
        f.endsWith('/app/app.ts'),
    )
  );
}

function addFallback(targets, nightly) {
  const fallback = nightly
    ? ['dialog', 'menu', 'combobox', 'auth', 'file-upload', 'multi-select', '']
    : routes;
  for (const route of fallback) {
    if (!targets.some((t) => t.route === route)) {
      targets.push({ route, reason: 'fallback' });
    }
  }
}

export function plan(mode, base, shard = 0, majorRelease = false) {
  if (mode === 'weekly') {
    return weeklyPlan(shard);
  }
  const nightly = mode === 'nightly';
  const files = changedFiles(base);
  const distance = files.length ? affected(files, dependencies()) : new Map();
  const previous = files.includes(registry) ? oldFile(base, registry) : null;
  const targets = changedTargets(distance, previous, base);
  const broad = broadChange(files);
  if (majorRelease || broad || (files.length && !targets.length) || nightly) {
    addFallback(targets, nightly);
  }
  return {
    base,
    files,
    minutes: budget(nightly, majorRelease, targets),
    targets,
  };
}

function planBase(mode) {
  if (mode === 'weekly') {
    return null;
  }
  return mode === 'nightly'
    ? git('rev-list', '-1', '--before=24 hours ago', 'HEAD') ||
        git('rev-list', '--max-parents=0', 'HEAD').split('\n')[0]
    : git('merge-base', process.env.BOMBADIL_BASE ?? 'origin/main', 'HEAD');
}

export function currentPlan(mode) {
  const base = planBase(mode);
  return plan(
    mode,
    base,
    process.env.BOMBADIL_SHARD === undefined ? null : Number(process.env.BOMBADIL_SHARD),
    mode === 'changed' && process.env.BOMBADIL_MAJOR_RELEASE === 'true',
  );
}
if (import.meta.main) {
  console.log(JSON.stringify(currentPlan(process.argv[2] ?? 'changed'), null, 2));
}
