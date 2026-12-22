import { readFileSync, writeFileSync } from 'node:fs';

import { generateCatalog } from './catalog.mjs';
import { generateGuides } from './component-guides.mjs';

const root = new URL('../../projects/showcase/public/', import.meta.url);
const version = JSON.parse(
  readFileSync(new URL('../../projects/ui/package.json', import.meta.url), 'utf8'),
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
Guides marked Experimental can change in a minor release. Everything else follows semantic versioning.
[API reference](api.md)
`;

const { references, pages } = generateGuides();
const links = references.map(
  ({ file, meta }) => `- [${meta.name}](components/${file}): ${meta.summary}`,
);
const all = [header, ...references.map(({ content }) => content)];
writeFileSync(new URL('llms.txt', root), header + '\n' + links.join('\n') + '\n');
writeFileSync(new URL('llms-full.txt', root), all.join('\n'));
await generateCatalog(references, pages);
