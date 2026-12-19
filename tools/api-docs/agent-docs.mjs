import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

import { parseTemplate, TmplAstElement } from '@angular/compiler';

import { generateCatalog } from './catalog.mjs';
import { parseFront } from './guides.cjs';
import { setupExamples } from './setup-examples.mjs';

const root = new URL('../../projects/showcase/public/', import.meta.url);
const files = new URL('../../docs/components/', import.meta.url);
const read = (url) => readFileSync(url, 'utf8');
const pages = JSON.parse(read(new URL('component-docs.json', root)));
const version = JSON.parse(
  read(new URL('../../projects/ui/package.json', import.meta.url)),
).version;
const header = `# Ruby UI ${version}

Run \`ng add @reazndev/ruby-ui\` in an Angular app. For manual setup:

\`\`\`sh
npm install @reazndev/ruby-ui@${version}
\`\`\`

\`\`\`scss
@use '@reazndev/ruby-ui/styles/ruby';
\`\`\`

The stylesheet sets body text to var(--fg), the background to var(--page)
and the font to var(--font). Import standalone components in the template owner.
Elements use ruby-* names and attributes use rubyName. Icons use camel-cased
Lucide names with the ruby prefix, such as rubyArrowUpRight from @reazndev/ruby-ui/icons.
[API reference](api.md)
`;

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
const references = [];
const links = [];
const all = [header];
mkdirSync(new URL('components/', root), { recursive: true });
for (const file of readdirSync(files)
  .filter((file) => file.endsWith('.md') && file !== 'README.md')
  .sort()) {
  const guide = read(new URL(file, files));
  const meta = parseFront(guide);
  const route = meta.showcase?.replace(/^\//, '');
  const page = pages[route] ?? Object.values(pages).find((p) => p.guides?.includes(file));
  const examples = Object.values(page?.examples ?? {}).map((example) => example.full ?? example);
  const names = meta.classes?.match(/Ruby\w+/g) ?? [];
  const example =
    setupExamples[file] ??
    examples.find((e) => names.some((name) => e.ts.includes(name))) ??
    examples[0];
  references.push({ file, meta, page, names, guide, example });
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
  const content = parts.join('\n\n') + '\n';
  writeFileSync(new URL('components/' + file, root), content);
  links.push(`- [${meta.name}](components/${file}): ${meta.summary}`);
  all.push(content);
}
writeFileSync(new URL('llms.txt', root), header + '\n' + links.join('\n') + '\n');
writeFileSync(new URL('llms-full.txt', root), all.join('\n'));
console.log('Wrote', links.length, 'component references.');

await generateCatalog(references, pages);
