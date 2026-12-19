import puppeteer from '@cloudflare/puppeteer';

import { extractPalette } from './extract.js';

/** Pages allowed to call the Worker: the deployed showcase and local, LAN or Tailscale dev servers. */
const ORIGINS = [
  /^https:\/\/ui\.rubylabs\.design$/,
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
  /^https?:\/\/(192\.168|10)\.\d+\.\d+(\.\d+)?(:\d+)?$/,
  /^https?:\/\/100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+(:\d+)?$/,
];
/** Results live in KV: the Cache API does nothing on workers.dev. */
const KEEP_SECONDS = 60 * 60 * 24;
const KEEP_FAILURE_SECONDS = 60 * 10;
/** Browser time is the quota (ten minutes a day on the free plan), so every render has a hard end. */
const NAVIGATION_MS = 8000;
const RENDER_MS = 10000;
/**
 * The free plan starts one new browser every 20 seconds, so a browser stays open this long after a
 * render and the next request reuses it. Idle time counts toward the daily minutes.
 */
const KEEP_ALIVE_MS = 30000;
const ACQUIRE_TRIES = 5;
const ACQUIRE_WAIT_MS = 1000;
const VIEWPORT = { width: 1280, height: 800 };
/** Only the document and its styles are needed to read the palette. */
const ALLOWED = new Set(['document', 'stylesheet']);
const HEX = /^#[\da-f]{6}$/i;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') ?? '';
    const allowed = ORIGINS.some((re) => re.test(origin));
    const cors = allowed ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {};
    const reply = (status, body) =>
      Response.json(body, { status, headers: { ...cors, 'Cache-Control': 'no-store' } });

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: allowed ? 204 : 403,
        headers: { ...cors, 'Access-Control-Allow-Methods': 'POST' },
      });
    }
    if (!allowed) {
      return reply(403, { error: 'origin' });
    }
    if (request.method !== 'POST') {
      return reply(405, { error: 'method' });
    }
    if (!env.TURNSTILE_SECRET) {
      return reply(503, { error: 'unavailable' });
    }
    const form = await request.formData().catch(() => null);
    const target = publicUrl(form?.get('url'));
    if (!target) {
      return reply(400, { error: 'url' });
    }

    return verifyAndRender({ form, request, env, origin, target, reply });
  },
};

async function verifyAndRender({ form, request, env, origin, target, reply }) {
  const token = form?.get('token');
  if (typeof token !== 'string' || !token || token.length > 2048) {
    return reply(403, { error: 'verification' });
  }
  const ip = request.headers.get('CF-Connecting-IP');
  const visitor = { key: ip ?? 'unknown' };
  if (!(await env.VERIFY_LIMITER.limit(visitor)).success) {
    return reply(429, { error: 'rate' });
  }
  const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token });
  if (ip) {
    body.set('remoteip', ip);
  }
  const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(5000),
  })
    .then((response) => (response.ok ? response.json() : null))
    .catch(() => null);
  if (
    !verification?.success ||
    verification.hostname !== new URL(origin).hostname ||
    verification.action !== 'palette'
  ) {
    return reply(403, { error: 'verification' });
  }

  return cachedPalette(env, target, visitor, reply);
}

async function cachedPalette(env, target, visitor, reply) {
  // KV keys hold at most 512 bytes, so the key is a hash of the URL.
  const key = await sha256(target);
  const kept = await env.RESULTS.get(key, 'json').catch(() => null);
  if (kept) {
    return kept.error ? reply(502, kept) : reply(200, kept);
  }
  const keep = (value, ttl) =>
    env.RESULTS.put(key, JSON.stringify(value), { expirationTtl: ttl }).catch((e) =>
      console.error('kv', e?.message),
    );

  // One visitor, and everyone together, can only start so many renders a minute. A visitor over
  // their own limit does not use up everyone's.
  if (!(await env.LIMITER.limit(visitor)).success) {
    return reply(429, { error: 'rate' });
  }
  if (!(await env.LIMITER_ALL.limit({ key: 'all' })).success) {
    return reply(429, { error: 'rate' });
  }

  // No browser free (the plan's concurrency or daily time is used up) says nothing about the site.
  let browser;
  try {
    browser = await acquire(env);
  } catch (e) {
    console.error('launch', e?.message);
    return reply(503, { error: 'busy' });
  }
  let palette;
  try {
    palette = await render(browser, target);
  } catch (error) {
    console.error('render', new URL(target).hostname, error?.name);
    await keep({ error: 'load' }, KEEP_FAILURE_SECONDS);
    return reply(502, { error: 'load' });
  }
  await keep(palette, KEEP_SECONDS);
  return reply(200, palette);
}

async function sha256(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * An idle browser from an earlier request, or a new one. A browser just released can take a moment
 * to show as idle, and a new one can only start every 20 seconds, so this tries for a few seconds.
 */
async function acquire(env) {
  for (let attempt = 0; ; attempt++) {
    try {
      const idle = (await puppeteer.sessions(env.BROWSER)).find((s) => !s.connectionId);
      return idle
        ? await puppeteer.connect(env.BROWSER, idle.sessionId)
        : await puppeteer.launch(env.BROWSER, { keep_alive: KEEP_ALIVE_MS });
    } catch (e) {
      if (attempt >= ACQUIRE_TRIES - 1) {
        throw e;
      }
      await new Promise((resolve) => setTimeout(resolve, ACQUIRE_WAIT_MS));
    }
  }
}

/**
 * Reads the page within RENDER_MS. The browser stays open for the next request, unless the page ran
 * out of time.
 */
async function render(browser, url) {
  let context;
  let timer;
  let closed = false;
  try {
    context = await browser.createBrowserContext();
    const page = await context.newPage();
    await page.setJavaScriptEnabled(false);
    const deadline = new Promise(
      (_, reject) => (timer = setTimeout(() => reject(new Error('deadline')), RENDER_MS)),
    );
    return await Promise.race([deadline, visit(page, url)]);
  } catch (e) {
    // A page that ran out of time may still be busy; its browser goes with it.
    if (e?.message === 'deadline') {
      closed = true;
      await browser.close().catch(() => {});
    }
    throw e;
  } finally {
    clearTimeout(timer);
    if (!closed) {
      await context?.close().catch(() => {});
      await browser.disconnect().catch(() => {});
    }
  }
}

async function visit(page, url) {
  await page.setViewport(VIEWPORT);
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    // Redirects and frames must stay on the public web, like the URL the visitor typed.
    const allowed =
      ALLOWED.has(req.resourceType()) && req.frame() === page.mainFrame() && publicUrl(req.url());
    const handled = allowed ? req.continue() : req.abort();
    handled.catch(() => {});
  });
  const response = await page
    .goto(url, { waitUntil: 'networkidle2', timeout: NAVIGATION_MS })
    .catch((e) => {
      // A page that never goes quiet is still worth reading; one that never loaded is not.
      if (e?.name === 'TimeoutError') {
        return null;
      }
      throw e;
    });
  if (response && !response.ok()) {
    throw new Error(`HTTP ${response.status()}`);
  }
  // A host that never answered leaves the blank page, which would read as white.
  if (!response && page.url() === 'about:blank') {
    throw new Error('no response');
  }
  const result = await page.evaluate(extractPalette);
  // The page runs the extraction in its own realm and can make it return anything.
  if (!HEX.test(result?.bg ?? '')) {
    throw new Error('no palette');
  }
  return {
    bg: result.bg.toLowerCase(),
    accent: HEX.test(result.accent ?? '') ? result.accent.toLowerCase() : null,
  };
}

function parseAddress(input) {
  let url;
  try {
    url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(input) ? input : `https://${input}`);
    // oxlint-disable-next-line preserve-caught-error -- Malformed addresses become a validation result without logging the submitted URL.
  } catch {
    return null;
  }
  return url;
}

function validDomain(host) {
  if (!host.includes('.') || host.startsWith('[') || /^[\d.]+$/.test(host)) {
    return false;
  }
  if (/(^|\.)(local|localhost|internal|lan|home|arpa)$/.test(host)) {
    return false;
  }
  return true;
}

/**
 * The URL as a string when it is a public web page on the default port, else null. A bare domain
 * gets https. IP literals, single-label hosts and local names are refused.
 */
export function publicUrl(input) {
  if (typeof input !== 'string' || !input || input.length > 2048) {
    return null;
  }
  const url = parseAddress(input);
  if (!url) {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    return null;
  }
  if (url.username || url.password || url.port) {
    return null;
  }
  url.hostname = url.hostname.replace(/\.$/, '');
  const host = url.hostname.toLowerCase();
  if (!validDomain(host)) {
    return null;
  }
  url.hash = '';
  return url.href;
}
