import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';
import { Mode, Tokens, paletteCss } from './palette-css';

/** The Worker in `tools/site-palette`: renders a page and returns its ground and accent. */
const ENDPOINT = 'https://site-palette.reazndev.workers.dev/';
const STORE_KEY = 'sc-site-palette';
const STYLE_ID = 'sc-site-palette';

export interface SitePaletteResult {
  readonly url: string;
  readonly bg: string;
  readonly accent: string | null;
}

export type SitePaletteState =
  | { readonly kind: 'idle' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'error' | 'note'; readonly message: string };

/** The Worker's answer goes into a stylesheet, so only plain hex colors get through. */
const isHex = (value: unknown): value is string =>
  typeof value === 'string' && /^#[\da-f]{6}$/i.test(value);

const MESSAGES: Record<number, string> = {
  400: 'Enter a public web address',
  429: 'Too many tries. Wait a minute',
  503: 'Busy right now. Try again in a minute',
};

/**
 * Themes the showcase like any website: asks the Worker for the site's colors, then writes a
 * stylesheet that overrides the theme tokens. The pick is kept in localStorage.
 */
@Injectable({ providedIn: 'root' })
export class SitePalette {
  private readonly doc = inject(DOCUMENT);
  private base: Record<Mode, Tokens> | null = null;
  private request: AbortController | null = null;

  /** The applied palette, or null for ruby. */
  readonly palette = signal<SitePaletteResult | null>(this.stored());
  readonly state = signal<SitePaletteState>({ kind: 'idle' });

  constructor() {
    effect(() => this.write(this.palette()));
  }

  async apply(url: string): Promise<void> {
    this.request?.abort();
    const request = (this.request = new AbortController());
    this.state.set({ kind: 'loading' });
    try {
      const res = await fetch(`${ENDPOINT}?url=${encodeURIComponent(url.trim())}`, {
        signal: request.signal,
      });
      if (!res.ok) throw new Error(MESSAGES[res.status] ?? "Couldn't load that page");
      const { bg, accent } = await res.json();
      if (!isHex(bg)) throw new Error();
      this.palette.set({ url: url.trim(), bg, accent: isHex(accent) ? accent : null });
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
    }
  }

  reset(): void {
    this.request?.abort();
    this.palette.set(null);
    this.state.set({ kind: 'idle' });
  }

  private write(palette: SitePaletteResult | null): void {
    this.doc.getElementById(STYLE_ID)?.remove();
    try {
      if (palette) localStorage.setItem(STORE_KEY, JSON.stringify(palette));
      else localStorage.removeItem(STORE_KEY);
    } catch {
      // Storage blocked: the palette lasts for this visit only.
    }
    if (!palette) return;
    this.base ??= { light: this.read('light'), dark: this.read('dark') };
    const style = this.doc.createElement('style');
    style.id = STYLE_ID;
    style.textContent = paletteCss(this.base, palette.bg, palette.accent);
    this.doc.head.append(style);
  }

  /** The theme's own tokens in one mode, read before any override is in the page. */
  private read(mode: Mode): Tokens {
    const probe = this.doc.createElement('div');
    probe.dataset['theme'] = mode;
    probe.hidden = true;
    this.doc.body.append(probe);
    const style = getComputedStyle(probe);
    const tokens = new Map(
      Array.from(style)
        .filter((name) => name.startsWith('--'))
        .map((name) => [name, style.getPropertyValue(name).trim()] as const),
    );
    probe.remove();
    return tokens;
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
