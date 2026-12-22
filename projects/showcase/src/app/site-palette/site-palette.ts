import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { RubyPalette } from '@reazndev/ruby-ui';
import { withStorage } from '@showcase/preferences';

/** The Worker in `tools/site-palette`: renders a page and returns its ground and accent. */
const ENDPOINT = 'https://site-palette.reazndev.workers.dev/';
const STORE_KEY = 'sc-site-palette';
/** A render takes up to ten seconds on the Worker; past this the request is given up. */
const TIMEOUT_MS = 15000;

export interface SitePaletteResult {
  readonly url: string;
  readonly bg: `#${string}`;
  readonly accent: `#${string}` | null;
}

export type SitePaletteState =
  | { readonly kind: 'idle' }
  | { readonly kind: 'loading'; readonly url: string }
  | { readonly kind: 'error' | 'note'; readonly message: string };

/** The Worker's answer goes into a stylesheet, so only plain hex colors get through. */
const isHex = (value: unknown): value is `#${string}` =>
  typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);

function parseAddress(url: string): URL | null {
  return URL.parse(/^[a-z][a-z\d+.-]*:\/\//i.test(url) ? url : 'https://' + url);
}

function publicAddress(url: string): boolean {
  const address = parseAddress(url);
  return !(
    !address ||
    !/^https?:$/.test(address.protocol) ||
    address.username !== '' ||
    address.password !== '' ||
    address.port !== '' ||
    !address.hostname.includes('.') ||
    /^[\d.]+$/.test(address.hostname) ||
    /\.(local|localhost|internal|lan|home|arpa)\.?$/.test(address.hostname) ||
    url.length > 2048
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readPalette(value: unknown, url: string): SitePaletteResult | null {
  if (!isRecord(value) || !isHex(value['bg'])) {
    return null;
  }
  const accent = value['accent'];
  return { url, bg: value['bg'], accent: isHex(accent) ? accent : null };
}

const MESSAGES: Record<number, string> = {
  400: 'Enter a public web address',
  429: 'Too many tries. Wait a minute',
  503: 'Busy right now. Try again in a minute',
};

function errorMessage(e: unknown): string {
  return e instanceof Error && Object.values(MESSAGES).includes(e.message)
    ? e.message
    : "Couldn't load that page";
}

/**
 * Themes the showcase like any website: asks the Worker for the site's colors and hands them to
 * the library's `RubyPalette` as ground and accent. The pick is kept in localStorage.
 */
@Injectable({ providedIn: 'root' })
export class SitePalette {
  private readonly colors = inject(RubyPalette);
  private request: AbortController | null = null;

  /** The applied palette, or null for the active appearance. */
  readonly palette = signal<SitePaletteResult | null>(this.stored());
  /** The domain the applied palette came from, or null without one. */
  readonly domain = computed(
    () => parseAddress(this.palette()?.url ?? '')?.hostname.replace(/^www\./, '') ?? null,
  );
  readonly state = signal<SitePaletteState>({ kind: 'idle' });

  constructor() {
    effect(() => this.write(this.palette()));
  }

  async apply(input: string): Promise<void> {
    const url = input.trim();
    this.request?.abort();
    if (!publicAddress(url)) {
      this.state.set({ kind: 'error', message: MESSAGES[400] });
      return;
    }
    const request = (this.request = new AbortController());
    this.state.set({ kind: 'loading', url });
    try {
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(TIMEOUT_MS)]);
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        body: new URLSearchParams({ url }),
        signal,
      });
      if (!res.ok) {
        throw new Error(MESSAGES[res.status] ?? "Couldn't load that page");
      }
      const palette = readPalette(await res.json(), url);
      // A reset or a newer link may have come in while the body was read.
      if (request.signal.aborted) {
        return;
      }
      if (!palette) {
        throw new Error();
      }
      this.palette.set(palette);
      this.state.set(
        palette.accent !== null
          ? { kind: 'idle' }
          : {
              kind: 'note',
              message: 'No accent color found. Your accent stays the same.',
            },
      );
    } catch (e) {
      if (request.signal.aborted) {
        return;
      }
      const message = errorMessage(e);
      this.state.set({ kind: 'error', message });
    } finally {
      if (this.request === request) {
        this.request = null;
      }
    }
  }

  reset(): void {
    this.request?.abort();
    this.palette.set(null);
    this.state.set({ kind: 'idle' });
  }

  /** Drops an old error or note, so a reopened field starts clean. A running request stays. */
  dismissMessage(): void {
    if (this.state().kind !== 'loading') {
      this.state.set({ kind: 'idle' });
    }
  }

  private write(palette: SitePaletteResult | null): void {
    withStorage((storage) => {
      if (palette) {
        storage.setItem(STORE_KEY, JSON.stringify(palette));
      } else {
        storage.removeItem(STORE_KEY);
      }
    });
    if (palette) {
      this.colors.set({ ground: palette.bg, accent: palette.accent });
    } else {
      this.colors.reset();
    }
  }

  private stored(): SitePaletteResult | null {
    const value = withStorage((storage): unknown =>
      JSON.parse(storage.getItem(STORE_KEY) ?? 'null'),
    );
    if (!isRecord(value) || typeof value['url'] !== 'string') {
      return null;
    }
    return readPalette(value, value['url']);
  }
}
