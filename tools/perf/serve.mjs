#!/usr/bin/env node
/** Serves a built SPA folder for benchmarks: `node tools/perf/serve.mjs <dir> [port]`. */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';

const root = resolve(process.argv[2] ?? 'dist/showcase/browser');
const port = Number(process.argv[3] ?? 4290);
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.md': 'text/markdown', '.webm': 'video/webm', '.webp': 'image/webp' };
createServer((req, res) => {
  if (![`127.0.0.1:${port}`, `localhost:${port}`].includes(req.headers.host)) {
    return res.writeHead(403).end();
  }
  let file;
  try {
    file = join(root, decodeURIComponent((req.url ?? '/').split('?')[0]));
  } catch {
    return res.writeHead(400).end();
  }
  if (file !== root && !file.startsWith(root + sep)) return res.writeHead(403).end();
  if (!existsSync(file) || statSync(file).isDirectory()) {
    const html = join(file, 'index.html');
    file = existsSync(html) ? html : join(root, 'index.html');
  }
  if (!existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`serving ${root} on http://127.0.0.1:${port}`));
