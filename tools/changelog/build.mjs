// Builds the showcase changelog from the git history.
//
//   node tools/changelog/build.mjs            # write the changelog files
//   node tools/changelog/build.mjs --report   # list each commit with its type and components
//
// Writes projects/showcase/public/changelog.json (every entry, fetched by the Changelog page) and
// projects/showcase/src/app/pages/changelog/latest.ts (the newest change per page, for the sidebar
// dot and the line under page titles). Commit the output with the change that caused it.
//
// A commit becomes an entry through its trailers (docs/changelog.md):
//
//   Changelog: Added | Changed | Fixed | Removed | skip
//   Component: rating, segmented-control      (guide names in docs/components; optional)
//
// Without a Component trailer, changed files map to components through the guides. Commits made
// before the convention get their title, text and components from notes.json.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { showcaseRoutes } from '../api-docs/guides.cjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
function reportEntry(c, skip, mapped) {
  if (report) {
    console.log(
      `${skip ? '  skip' : typeOf(c).padStart(7)} ${c.short} ${c.date} #${c.pr ?? '-'} ${c.subject}\n${''.padStart(16)}${mapped.join(', ')}`,
    );
  }
}

function isBreaking(c) {
  return (
    notes.breaking.some((key) => c.sha.startsWith(key)) ||
    /^Breaking: yes$/im.test(c.body) ||
    undefined
  );
}

function skipEntry(c, note) {
  return (
    note?.skip ||
    c.changelog.toLowerCase() === 'skip' ||
    (!note && !c.changelog && !c.files.some((f) => f.startsWith('projects/ui/')))
  );
}

const report = process.argv.includes('--report');
const notes = JSON.parse(fs.readFileSync(path.join(root, 'tools/changelog/notes.json'), 'utf8'));
const TYPES = ['Added', 'Changed', 'Fixed', 'Removed'];

// ---------------------------------------------------------------------------------------------
// Components: one per guide in docs/components, keyed by the guide's file name.

const guideDir = path.join(root, 'docs/components');
const guides = fs
  .readdirSync(guideDir)
  .filter((f) => f.endsWith('.md') && f !== 'README.md')
  .map((f) => {
    const head = fs.readFileSync(path.join(guideDir, f), 'utf8').split('---')[1] ?? '';
    const field = (k) => head.match(new RegExp(`^${k}:[ \\t]*(.*)$`, 'm'))?.[1].trim() || undefined;
    const list = (k) =>
      (field(k) ?? '')
        .replace(/[[\]]/g, '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    return {
      key: f.slice(0, -3),
      name: field('name'),
      path: field('showcase') ?? null,
      classes: list('classes'),
    };
  })
  .filter((g) => g.name);
// Keep historical component labels when their showcase pages no longer exist.
const retired = Object.entries(notes.retired).map(([key, name]) => ({ key, name, path: null }));
const guideByKey = new Map([...retired, ...guides].map((g) => [g.key, g]));
const guideByClass = new Map(guides.flatMap((g) => g.classes.map((c) => [c, g])));
const routeByFolder = showcaseRoutes();
const guidesByPage = Map.groupBy(
  guides.filter((g) => g.path),
  (g) => g.path.slice(1),
);

/** Guides a changed file belongs to: a library file by name or exported class, a showcase page by route. */
function guidesOf(file) {
  const lib = file.match(/^projects\/ui\/src\/lib\/[^/]+\/(?:.*\/)?([^/]+)\.(?:ts|scss)$/);
  if (lib) {
    if (guideByKey.has(lib[1])) {
      return [guideByKey.get(lib[1])];
    }
    const abs = path.join(root, file);
    const source = fs.existsSync(abs) && file.endsWith('.ts') ? fs.readFileSync(abs, 'utf8') : '';
    return [...source.matchAll(/export class (Ru\w+)/g)]
      .map((m) => guideByClass.get(m[1]))
      .filter(Boolean);
  }
  const page = file.match(/^projects\/showcase\/src\/app\/pages\/([^/]+)\//);
  return page ? (guidesByPage.get(routeByFolder.get(page[1])) ?? []) : [];
}

// ---------------------------------------------------------------------------------------------
// Commits, oldest first, with the PR each one arrived in.

const git = (...args) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });

const prOf = new Map();
for (const line of git('log', '--merges', '--format=%H %s').trim().split('\n')) {
  const [sha, ...rest] = line.split(' ');
  const pr = rest.join(' ').match(/^Merge pull request #(\d+)/)?.[1];
  if (!pr) {
    continue;
  }
  for (const c of git('rev-list', '--no-merges', `${sha}^1..${sha}^2`)
    .trim()
    .split('\n')
    .filter(Boolean)) {
    prOf.set(c, Number(pr));
  }
}

// Pin the abbreviation: notes.json keys and changelog links use 7 characters, and git lengthens %h as the repo grows.
const FIELDS = [
  '%H',
  '%h',
  '%ad',
  '%s',
  '%(trailers:key=Changelog,valueonly,separator=%x2C)',
  '%(trailers:key=Component,valueonly,separator=%x2C)',
  '%b',
];
const commits = git(
  'log',
  '--abbrev=7',
  '--no-merges',
  '--reverse',
  '--date=short',
  '--name-only',
  `--format=%x1e${FIELDS.join('%x1f')}%x1f`,
)
  .split('\x1e')
  .slice(1)
  .map((record) => {
    const [sha, short, date, subject, changelog, component, body, files] = record.split('\x1f');
    return {
      sha,
      short,
      date,
      subject,
      changelog: changelog.trim(),
      component: component
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      body: body.replace(/^(Changelog|Component):.*$/gm, '').trim(),
      files: files.split('\n').filter(Boolean),
      pr: prOf.get(sha),
    };
  });

// ---------------------------------------------------------------------------------------------
// Entries.

function typeOf(commit) {
  const trailer = TYPES.find((t) => t.toLowerCase() === commit.changelog.toLowerCase());
  if (trailer) {
    return trailer;
  }
  const verb = commit.subject.split(' ')[0];
  if (verb === 'Add') {
    return 'Added';
  }
  if (['Remove', 'Drop', 'Cut', 'Delete'].includes(verb)) {
    return 'Removed';
  }
  if (verb === 'Fix') {
    return 'Fixed';
  }
  return 'Changed';
}

/** Splits a commit body or note into paragraphs and bullet lists, joining wrapped lines. */
function blocks(text) {
  return (text ?? '')
    .split(/\n\s*\n/)
    .map((chunk) => chunk.split('\n'))
    .filter((lines) => lines.some((l) => l.trim()))
    .map((lines) =>
      lines[0].startsWith('- ')
        ? {
            items: lines
              .reduce(
                (items, l) =>
                  l.startsWith('- ')
                    ? [...items, l.slice(2)]
                    : [...items.slice(0, -1), `${items.at(-1)} ${l.trim()}`],
                [],
              )
              .map((s) => s.trim()),
          }
        : { text: lines.map((l) => l.trim()).join(' ') },
    );
}

const unknown = new Set();
const keysOf = (names) => names.filter((k) => guideByKey.has(k) || (unknown.add(k), false));

/** The first build (everything up to notes.build.until) becomes one entry. */
const firstBuild = commits.filter((c) => c.date <= notes.build.until);
const later = commits.filter((c) => c.date > notes.build.until);

const currentVersion = JSON.parse(
  fs.readFileSync(path.join(root, 'projects/ui/package.json'), 'utf8'),
).version;
const releases = Object.entries(notes.releases).map(([version, sha]) => ({
  version,
  commits: new Set(git('rev-list', sha).trim().split('\n')),
}));
const versionOf = (commit) =>
  releases.find((release) => release.commits.has(commit.sha))?.version ?? currentVersion;

const entries = [
  {
    id: 'first-build',
    version: versionOf(firstBuild.at(-1)),
    date: firstBuild.at(-1).date,
    type: 'Added',
    title: notes.build.title,
    body: blocks(notes.build.body),
    components: [],
  },
  ...later.flatMap((c) => {
    // Keys are short hashes; git lengthens %h as the repo grows, so match them as prefixes.
    const note = Object.entries(notes.commits).find(([key]) => c.sha.startsWith(key))?.[1];
    const skip = skipEntry(c, note);
    const mapped = [...new Set(c.files.flatMap(guidesOf).map((g) => g.key))];
    reportEntry(c, skip, mapped);
    if (skip) {
      return [];
    }
    return [
      {
        id: c.short,
        version: versionOf(c),
        breaking: isBreaking(c),
        date: c.date,
        type: note?.type ?? typeOf(c),
        title: note?.title ?? c.subject,
        body: blocks(note?.body ?? c.body.replace(/^Breaking: yes$/gim, '').trim()),
        components: keysOf(note?.components ?? (c.component.length ? c.component : mapped)),
        pr: c.pr,
      },
    ];
  }),
].reverse();

if (unknown.size) {
  console.error(
    `Unknown component names (use guide file names from docs/components): ${[...unknown].join(', ')}`,
  );
  process.exit(1);
}
if (report) {
  process.exit(0);
}

// ---------------------------------------------------------------------------------------------
// Output.

const used = new Set(entries.flatMap((e) => e.components));
const components = Object.fromEntries(
  [...guideByKey.values()]
    .filter((g) => used.has(g.key))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((g) => [g.key, { name: g.name, path: g.path }]),
);
fs.writeFileSync(
  path.join(root, 'projects/showcase/public/changelog.json'),
  JSON.stringify({ components, entries }) + '\n',
);

/** Newest entry per showcase page; entries are newest first, so the first one wins. */
const latest = {};
for (const e of entries) {
  for (const page of e.components.map((k) => guideByKey.get(k).path).filter(Boolean)) {
    latest[page.slice(1)] ??= { id: e.id, date: e.date, title: e.title };
  }
}
fs.writeFileSync(
  path.join(root, 'projects/showcase/src/app/pages/changelog/latest.ts'),
  `// Generated by tools/changelog/build.mjs. Do not edit.
import { LatestChange } from './changelog-types';

/** The newest changelog entry for each showcase page, keyed by route path. */
export const LATEST_CHANGES: Record<string, LatestChange> = ${JSON.stringify(latest, null, 2)};
`,
);
console.log(`${entries.length} entries, ${Object.keys(components).length} components`);
