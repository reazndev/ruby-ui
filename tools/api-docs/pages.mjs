import fs from 'node:fs';
import path from 'node:path';

import { showcasePages } from './guides.cjs';

const output = 'dist/showcase/browser';
const shell = path.join(output, 'index.html');
// Pages serves a directory index with a successful status. Unknown paths still get a 404.
for (const page of showcasePages()) {
  const dir = path.join(output, page.path);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(shell, path.join(dir, 'index.html'));
}
fs.copyFileSync(shell, path.join(output, '404.html'));
