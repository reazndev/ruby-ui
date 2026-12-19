import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const archive = pkg.devDependencies['project-design-tokens'];
const match = /^file:\.\/(project-design-tokens-([0-9a-f]{16})\.tgz)$/.exec(archive);
if (
  !match ||
  !createHash('sha256').update(readFileSync(match[1])).digest('hex').startsWith(match[2])
) {
  throw Error('The local archive does not match its filename. Repack from the reviewed source.');
}
