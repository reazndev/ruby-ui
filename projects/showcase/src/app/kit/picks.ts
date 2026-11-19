import {
  EnvironmentInjector,
  Injectable,
  InjectionToken,
  Injector,
  createComponent,
  effect,
  inject,
  signal,
} from '@angular/core';
import { PAGES, ShowcasePage } from '../pages/registry';

/** The page path a page renders under. The picks scan provides it; routed pages fall back to the route. */
export const SC_PAGE_PATH = new InjectionToken<string>('SC_PAGE_PATH');

export interface ScVersionEntry {
  name: string;
  label: string;
}

/** One `sc-versions` group as last rendered. `key` is unique across the showcase. */
export interface ScVersionGroup {
  key: string;
  label: string;
  versions: ScVersionEntry[];
}

/** Page path → its version groups, in template order. */
export type ScCatalogue = Record<string, ScVersionGroup[]>;
/** Group key → picked version name. */
export type ScPickMap = Record<string, string>;

const CATALOGUE_KEY = 'sc-catalogue';
const PICKS_KEY = 'sc-picks';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or full storage: picks still work for this session.
  }
}

/**
 * Version picks and the catalogue of every `sc-versions` group. Groups register as their page
 * renders, so the catalogue fills as the user browses; `scan()` renders every page once, off
 * screen, to fill it in one go.
 */
@Injectable({ providedIn: 'root' })
export class ScPicks {
  readonly catalogue = signal<ScCatalogue>(load(CATALOGUE_KEY, {}));
  readonly picks = signal<ScPickMap>(load(PICKS_KEY, {}));
  readonly scanning = signal(false);

  private readonly envInjector = inject(EnvironmentInjector);
  private readonly injector = inject(Injector);

  constructor() {
    // The catalogue changes many times per render, so it saves once things settle.
    effect(() => save(CATALOGUE_KEY, this.catalogue()));
  }

  /** A page started rendering: forget its old groups, they register again. */
  beginPage(path: string): void {
    this.catalogue.update((c) => ({ ...c, [path]: [] }));
  }

  addGroup(path: string, key: string, label: string): void {
    this.catalogue.update((c) => ({
      ...c,
      [path]: [...(c[path] ?? []).filter((g) => g.key !== key), { key, label, versions: [] }],
    }));
  }

  addVersion(path: string, key: string, version: ScVersionEntry): void {
    this.catalogue.update((c) => ({
      ...c,
      [path]: (c[path] ?? []).map((g) =>
        g.key === key ? { ...g, versions: [...g.versions.filter((v) => v.name !== version.name), version] } : g,
      ),
    }));
  }

  /** Picks `name` for the group, or clears the pick when it is already the picked one. */
  toggle(key: string, name: string): void {
    this.picks.update(({ [key]: current, ...rest }) => (current === name ? rest : { ...rest, [key]: name }));
    save(PICKS_KEY, this.picks());
  }

  /**
   * Renders every page into a detached, off-screen host and destroys it right away. Rendering runs
   * the templates, so each `sc-versions` registers itself exactly as it does when routed. Pages
   * that throw are skipped. `missing` renders only pages the catalogue has not seen yet.
   */
  async scan(only: 'all' | 'missing' = 'all'): Promise<void> {
    const pages = PAGES.filter((p) => p.group !== 'Start' && (only === 'all' || !(p.path in this.catalogue())));
    if (this.scanning() || !pages.length) return;
    this.scanning.set(true);
    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.inert = true;
    host.style.cssText = 'position:fixed;left:-20000px;top:0;width:1280px;visibility:hidden;pointer-events:none;';
    document.body.append(host);
    try {
      for (const page of pages) {
        await this.renderOnce(page, host);
      }
    } finally {
      host.remove();
      this.scanning.set(false);
    }
  }

  private async renderOnce({ path, load }: ShowcasePage, host: HTMLElement): Promise<void> {
    const slot = host.appendChild(document.createElement('div'));
    const elementInjector = Injector.create({ providers: [{ provide: SC_PAGE_PATH, useValue: path }], parent: this.injector });
    try {
      const ref = createComponent(await load(), { environmentInjector: this.envInjector, elementInjector, hostElement: slot });
      try {
        ref.changeDetectorRef.detectChanges();
      } finally {
        ref.destroy();
      }
      // Remember pages without versions too, so a "missing" scan skips them next time.
      this.catalogue.update((c) => (path in c ? c : { ...c, [path]: [] }));
    } catch (error) {
      console.warn(`Picks scan skipped ${path}`, error);
    }
    slot.remove();
    // Yield so the shell stays responsive between pages.
    await new Promise((resolve) => setTimeout(resolve));
  }
}
