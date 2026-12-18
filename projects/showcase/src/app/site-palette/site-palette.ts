import { Injectable, effect, inject, signal } from '@angular/core';
import { RubyPalette } from '@reazndev/ruby-ui';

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

const MESSAGES: Record<number, string> = {
  403: 'Verification failed. Try again',
  400: 'Enter a public web address',
  429: 'Too many tries. Wait a minute',
  503: 'Busy right now. Try again in a minute',
};

/**
 * Themes the showcase like any website: asks the Worker for the site's colors and hands them to
 * the library's `RubyPalette` as ground and accent. The pick is kept in localStorage.
 */
@Injectable({ providedIn: 'root' })
export class SitePalette {
  private readonly colors = inject(RubyPalette);
  private request: AbortController | null = null;

  /** The applied palette, or null for ruby. */
  readonly palette = signal<SitePaletteResult | null>(this.stored());
  readonly state = signal<SitePaletteState>({ kind: 'idle' });

  constructor() {
    effect(() => this.write(this.palette()));
  }

  async apply(input: string, token?: string): Promise<void> {
    const url = input.trim();
    this.request?.abort();
    const address = URL.parse(/^[a-z][a-z\d+.-]*:\/\//i.test(url) ? url : 'https://' + url);
    if (!address || !/^https?:$/.test(address.protocol) || address.username || address.password || address.port ||
        !address.hostname.includes('.') || /^[\d.]+$/.test(address.hostname) || /\.(local|localhost|internal|lan|home|arpa)\.?$/.test(address.hostname) || url.length > 2048) {
      this.state.set({ kind: 'error', message: MESSAGES[400] });
      return;
    }
    const request = (this.request = new AbortController());
    this.state.set({ kind: 'loading', url });
    try {
      const signal = AbortSignal.any([request.signal, AbortSignal.timeout(TIMEOUT_MS)]);
      const res = token
        ? await fetch(ENDPOINT, { method: 'POST', body: new URLSearchParams({ url, token }), signal })
        : await fetch(`${ENDPOINT}?url=${encodeURIComponent(url)}`, { signal });
      if (!res.ok) throw new Error(MESSAGES[res.status] ?? "Couldn't load that page");
      const { bg, accent } = await res.json();
      // A reset or a newer link may have come in while the body was read.
      if (request.signal.aborted) return;
      if (!isHex(bg)) throw new Error();
      this.palette.set({ url, bg, accent: isHex(accent) ? accent : null });
      this.state.set(
        isHex(accent)
          ? { kind: 'idle' }
          : { kind: 'note', message: 'No accent color found, so ruby stays' },
      );
    } catch (e) {
      if (request.signal.aborted) return;
      const message =
        e instanceof Error && Object.values(MESSAGES).includes(e.message)
          ? e.message
          : "Couldn't load that page";
      this.state.set({ kind: 'error', message });
    } finally {
      if (this.request === request) this.request = null;
    }
  }

  reset(): void {
    this.request?.abort();
    this.palette.set(null);
    this.state.set({ kind: 'idle' });
  }

  /** Drops an old error or note, so a reopened field starts clean. A running request stays. */
  dismissMessage(): void {
    if (this.state().kind !== 'loading') this.state.set({ kind: 'idle' });
  }

  private write(palette: SitePaletteResult | null): void {
    try {
      if (palette) localStorage.setItem(STORE_KEY, JSON.stringify(palette));
      else localStorage.removeItem(STORE_KEY);
    } catch {
      // Storage blocked: the palette lasts for this visit only.
    }
    if (palette) this.colors.set({ ground: palette.bg, accent: palette.accent });
    else this.colors.reset();
  }

  private stored(): SitePaletteResult | null {
    try {
      const value = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null');
      if (!isHex(value?.bg) || typeof value?.url !== 'string') return null;
      return { url: value.url, bg: value.bg, accent: isHex(value.accent) ? value.accent : null };
    } catch {
      return null;
    }
  }
}
