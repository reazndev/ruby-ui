import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseTemplate, TmplAstElement } from '@angular/compiler';

import { parseFront } from './guides.cjs';
import { setupExamples } from './setup-examples.mjs';

const root = new URL('../../projects/showcase/public/', import.meta.url);
const files = fileURLToPath(new URL('../../docs/components/', import.meta.url));
const read = (url) => readFileSync(url, 'utf8');
const pages = JSON.parse(read(new URL('component-docs.json', root)));
function composition(nodes, depth = 0) {
  return nodes.flatMap((node) => {
    const element = node instanceof TmplAstElement;
    const children = node.children ?? node.branches ?? node.cases ?? [];
    if (!element) {
      return composition(children, depth);
    }
    const attrs = [...node.attributes, ...node.inputs]
      .map((a) => a.name)
      .filter((a) => a.startsWith('ruby'));
    return [
      '  '.repeat(depth) + [node.name, ...attrs].join(' '),
      ...composition(children, depth + 1),
    ];
  });
}

const fence = (lang, code) => {
  const ticks = '`'.repeat(
    Math.max(3, ...[...code.matchAll(/`+/g)].map(([run]) => run.length + 1)),
  );
  return ticks + lang + '\n' + code.trim() + '\n' + ticks;
};

function reference(file) {
  const guide = read(join(files, file));
  const meta = parseFront(guide);
  const route = meta.showcase?.replace(/^\//, '');
  const page = pages[route] ?? Object.values(pages).find((p) => p.guides?.includes(file));
  const examples = Object.values(page?.examples ?? {}).map((example) => example.full ?? example);
  const names = meta.classes?.match(/Ruby\w+/g) ?? [];
  const example =
    setupExamples[file] ??
    examples.find((e) => names.some((name) => e.ts.includes(name))) ??
    examples[0];
  const parts = [guide.trim()];
  if (example) {
    const tree = composition(parseTemplate(example.html, file).nodes).join('\n');
    if (tree) {
      parts[0] = parts[0].replace(
        /^# .+$/m,
        (title) => title + '\n\n## Example structure\n\n' + fence('text', tree),
      );
    }
    parts.push('## Complete example', fence('ts', example.ts), fence('html', example.html));
  }
  // The site and the package ship the guides and api.md, not the rest of docs/.
  const content =
    parts
      .join('\n\n')
      .replace(
        /\]\(\.\.\/(?!api\.md)([\w-]+\.md)/g,
        '](https://github.com/reazndev/ruby-ui/blob/main/docs/$1',
      ) + '\n';
  return { file, meta, page, names, guide, example, content };
}

export function generateGuides() {
  const output = fileURLToPath(new URL('components/', root));
  mkdirSync(output, { recursive: true });
  const guides = readdirSync(files)
    .filter((file) => file.endsWith('.md') && file !== 'README.md')
    .sort();
  const references = guides.map(reference);
  for (const { file, content } of references) {
    const dest = join(output, file);
    if (!existsSync(dest) || read(dest) !== content) {
      writeFileSync(dest, content);
    }
  }
  // A renamed guide must not leave its old URL in the site or npm package.
  for (const file of readdirSync(output)) {
    if (file.endsWith('.md') && !guides.includes(file)) {
      unlinkSync(join(output, file));
    }
  }
  console.log('Wrote', references.length, 'component references.');
  return { references, pages };
}

if (import.meta.main) {
  generateGuides();
}
