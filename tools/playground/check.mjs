// Checks that every component's Playground binds each of its options, so people can try them all.
//
// An option is a public input or model whose value is a boolean, a number or one of a fixed set of
// strings. Text, arrays, data objects, required inputs and @internal members are content, not
// options. A playground covers an option when its template binds it with [x] or [(x)]; a static
// attribute can't be changed while playing, so it doesn't count.
//
// Usage: node tools/playground/check.mjs [guide names…]
// Reads tools/api-docs/api.json and projects/showcase/public/component-docs.json, so run
// `node tools/api-docs/extract.cjs && bun run docs:showcase` after changing inputs or a playground.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { EXEMPT } from './exempt.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const require = createRequire(import.meta.url);
const { out } = require(path.join(root, 'tools/api-docs/api.json'));
const showcase = require(path.join(root, 'projects/showcase/public/component-docs.json'));
const lib = path.join(root, 'projects/ui/src/lib');
const only = new Set(process.argv.slice(2));

const sources = fs
  .readdirSync(lib, { recursive: true })
  .filter((file) => file.endsWith('.ts') && !file.endsWith('.spec.ts'))
  .map((file) => fs.readFileSync(path.join(lib, file), 'utf8'))
  .join('\n');

/** Type aliases that are a union of string literals, e.g. `type Look = 'pill' | 'thumb'`. */
// Repeated until nothing changes, so an alias of an alias resolves whichever file is read first.
const literalAliases = new Set();
const typeAliases = [...sources.matchAll(/export type (\w+)\s*=\s*([^;]+);/g)];
for (let size = -1; size !== literalAliases.size;) {
  size = literalAliases.size;
  typeAliases
    .filter(([, , body]) => isLiteralUnion(body))
    .forEach(([, name]) => literalAliases.add(name));
}

function isLiteralUnion(type = '') {
  const parts = type
    .split('|')
    .map((part) => part.trim())
    .filter((part) => part && part !== 'null' && part !== 'undefined');
  return (
    parts.length > 0 && parts.every((part) => /^'[^']*'$/.test(part) || literalAliases.has(part))
  );
}

/** What kind of control the member needs in a playground, or null when it is content. */
function optionKind({ fn, type, args, doc }) {
  if (!['input', 'model'].includes(fn) || /@internal/.test(doc)) {
    return null;
  }
  const [initial = '', options = ''] = args;
  if (
    /^(true|false)$/.test(initial) ||
    /booleanAttribute/.test(options) ||
    /^boolean\b/.test(type)
  ) {
    return 'switch';
  }
  if (/numberAttribute/.test(options) || /^-?\d/.test(initial) || /^number\b/.test(type)) {
    return 'number';
  }
  return isLiteralUnion(type) ? 'select' : null;
}

function frontmatter(text) {
  const block = text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const field = (name) => block.match(new RegExp(`^${name}:\\s*(.*)$`, 'm'))?.[1]?.trim();
  const list = (value) =>
    value
      ?.replace(/^\[|\]$/g, '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean) ?? [];
  return { classes: list(field('classes')), route: field('showcase')?.replace(/^\//, '') };
}

/** Whether the template uses the class: its element, or the attribute of an attribute selector. */
function usesClass(html, selector) {
  return selector
    .replace(/^'|'$/g, '')
    .split(',')
    .map((part) => part.trim())
    .some((part) => {
      const attribute = part.match(/\[(\w+)/)?.[1];
      const element = part.match(/^([a-z][\w-]*)/)?.[1];
      return attribute
        ? new RegExp(`\\b${attribute}\\b`).test(html)
        : !!element && html.includes(`<${element}`);
    });
}

/** The public name of an input declared with `{ alias: '…' }`. */
const aliasOf = ({ args }) => args[1]?.match(/alias:\s*'([^']+)'/)?.[1];

const bound = (html, name) => new RegExp(`\\[\\(?${name}\\)?\\]=`).test(html);

const guides = path.join(root, 'docs/components');
const report = fs
  .readdirSync(guides)
  .filter((file) => file.endsWith('.md') && file !== 'README.md')
  .map((file) => ({
    guide: file.replace(/\.md$/, ''),
    ...frontmatter(fs.readFileSync(path.join(guides, file), 'utf8')),
  }))
  .filter(({ guide }) => !only.size || only.has(guide))
  .map(({ guide, classes, route }) => {
    const playground = showcase[route]?.examples?.Playground;
    // `playground` keeps the bindings; `html` is the example at rest with the controls stripped.
    const html = playground
      ? (playground.playground ?? playground.full?.html ?? playground.html)
      : null;
    const options = classes
      .map((cls) => out.find((c) => c.cls === cls))
      .filter((c) => c && (!html || usesClass(html, c.meta.selector ?? '')))
      .flatMap((c) =>
        c.members.map((m) => ({
          cls: c.cls,
          name: m.name,
          bindAs: aliasOf(m) ?? m.name,
          kind: optionKind(m),
        })),
      )
      .filter(({ kind, cls, name }) => kind && !EXEMPT[`${cls}.${name}`]);
    const missing = html ? options.filter(({ bindAs }) => !bound(html, bindAs)) : options;
    return { guide, hasPlayground: !!html, options, missing };
  })
  .filter(({ options }) => options.length);

const failing = report.filter(({ hasPlayground, missing }) => !hasPlayground || missing.length);
for (const { guide, hasPlayground, missing } of failing) {
  const list = missing.map(({ cls, name, kind }) => `${cls}.${name} (${kind})`).join(', ');
  console.log(`${guide}: ${hasPlayground ? 'not bound: ' : 'no Playground; options: '}${list}`);
}
console.log(
  `\n${report.length - failing.length} of ${report.length} components cover every option in their playground.`,
);
process.exitCode = failing.length ? 1 : 0;
