import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { owner } from './entries.cjs';
import { publishLocal } from '../ui/node_modules/project-design-tokens/manifest.mjs';

const pkg = JSON.parse(readFileSync('projects/ui/package.json', 'utf8'));
const words = {
  button: ['save changes', 'submit', 'labeled action'],
  'icon-button': ['icon only', 'icon action'],
  'toggle-button': ['on off', 'pressed', 'toggle state'],
  field: ['text input', 'text field'],
  'dialog-and-alert-dialog': ['modal', 'confirmation dialog'],
};
const narrow = new Map();
for (const [key, source] of Object.entries(pkg.exports)) {
  if (!source.startsWith('./src/components/') || key.startsWith('./icons/')) {
    continue;
  }
  const code = readFileSync(resolve('projects/ui', source), 'utf8');
  for (const entry of code.matchAll(/export \{([^}]+)\}/g)) {
    for (const raw of entry[1].split(',')) {
      const name = raw.trim().split(/\s+/).at(-1);
      if (!narrow.has(name)) {
        narrow.set(name, []);
      }
      narrow.get(name).push(pkg.name + key.slice(1));
    }
  }
}

function section(text, heading) {
  return text
    .split(/^## /m)
    .find((part) => part.startsWith(heading))
    ?.split('\n')
    .slice(1)
    .join('\n')
    .trim();
}

export async function generateCatalog(references, pages) {
  const { out } = JSON.parse(readFileSync('tools/api-docs/api.json', 'utf8'));
  const classes = new Map(out.map((item) => [item.cls, item]));
  const unmatched = [];
  const components = references.map(({ file, meta, page, names, guide, example }) => {
    const id = file.slice(0, -3);
    const symbols = names
      .filter((name) => owner.has(name))
      .map((name) => {
        const item = classes.get(name);
        const selector = item?.meta?.selector?.replace(/^['"]|['"]$/g, '');
        return {
          name,
          selector,
          source: item?.file,
          imports: [owner.get(name), ...(narrow.get(name) ?? [])],
        };
      });
    if (!page || !symbols.length || !example) {
      unmatched.push(id);
    }
    const path = 'components/' + file;
    if (!existsSync('projects/showcase/public/' + path)) {
      throw Error('Missing guide ' + path);
    }
    return {
      id,
      name: meta.name,
      summary: meta.summary,
      keywords: words[id] ?? [],
      symbols,
      guide: path,
      route: Object.keys(pages).find((key) => pages[key] === page),
      api: page?.api ?? [],
      related: meta.related?.match(/[\w-]+/g) ?? [],
      usage: section(guide, 'Use it when'),
      accessibility: section(guide, 'Accessibility'),
      restyling: section(guide, 'Restyling'),
      experimental: symbols.some((s) =>
        /\/(pixel|effects|showpiece|signature|gradient|ai)$/.test(s.imports[0]),
      ),
      example: example
        ? { source: path, anchor: 'Complete example', status: 'requires package check' }
        : null,
    };
  });
  await publishLocal(process.cwd(), components, unmatched);
  console.log(
    'Cataloged',
    components.length,
    'guides with',
    unmatched.length,
    'unmatched entries.',
  );
}
