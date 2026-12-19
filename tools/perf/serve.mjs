#!/usr/bin/env node
/** Serves a built SPA folder for benchmarks: `node tools/perf/serve.mjs <dir> [port]`. */
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';

export async function startShowcase(directory, requested = 0) {
  const root = resolve(directory);
  if (!existsSync(join(root, 'index.html'))) {
    throw new Error('Missing index.html in ' + root);
  }
  const id = randomUUID();
  const types = {
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.html': 'text/html',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.jpg': 'image/jpeg',
    '.png': 'image/png',
    '.woff2': 'font/woff2',
    '.md': 'text/markdown',
    '.webm': 'video/webm',
    '.webp': 'image/webp',
  };
  const server = createServer((req, res) => {
    res.setHeader('x-showcase-run', id);
    if (![`127.0.0.1:${port}`, `localhost:${port}`].includes(req.headers.host)) {
      return res.writeHead(403).end();
    }
    let file;
    try {
      file = join(root, decodeURIComponent((req.url ?? '/').split('?')[0]));
    } catch (error) {
      if (!(error instanceof URIError)) {
        throw error;
      }
      return res.writeHead(400).end();
    }
    if (file !== root && !file.startsWith(root + sep)) {
      return res.writeHead(403).end();
    }
    if (!existsSync(file) || statSync(file).isDirectory()) {
      const html = join(file, 'index.html');
      file = existsSync(html) ? html : join(root, 'index.html');
    }
    if (!existsSync(file)) {
      return res.writeHead(404).end();
    }
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    const stream = createReadStream(file);
    stream.on('error', (error) => res.destroy(error));
    stream.pipe(res);
  });
  server.listen(requested, '127.0.0.1');
  await once(server, 'listening');
  const port = server.address().port;
  const origin = 'http://127.0.0.1:' + port;
  function stop() {
    server.close();
    server.closeAllConnections?.();
  }
  try {
    const response = await fetch(origin, { method: 'HEAD', signal: AbortSignal.timeout(5000) });
    if (!response.ok || response.headers.get('x-showcase-run') !== id) {
      throw Error('Wrong showcase build');
    }
    server.unref();
    return { origin, stop, server, id };
  } catch (error) {
    stop();
    throw error;
  }
}

if (import.meta.main) {
  const { origin, server } = await startShowcase(
    process.argv[2] ?? 'dist/showcase/browser',
    Number(process.argv[3] ?? 4290),
  );
  server.ref();
  console.log('serving ' + origin);
}
