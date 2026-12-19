import type { RubyAutoSkeleton } from './auto-skeleton';

/**
 * Regions whose delay ran out show their bones together in the next frame. Each region measures
 * its content, which is slow enough that separate timers would let a paint fall between regions
 * that started loading together.
 */
const dueRegions = new Set<() => void>();
export function showNextFrame(show: () => void): void {
  if (dueRegions.size === 0) {
    requestAnimationFrame(() => {
      const due = [...dueRegions];
      dueRegions.clear();
      due.forEach((fn) => fn());
    });
  }
  dueRegions.add(show);
}

/** What the bone layer copies from the host's ancestors. Styles, so read once per measure, not per scroll. */
export interface Stacking {
  /** Highest positive z-index on the host or its ancestors (minimum 1 = `--z-raised`), so portaled bones match dialogs and popovers. */
  zIndex: number;
  /** Ancestors that clip overflow; the layer is cut to where they overlap. */
  clippers: HTMLElement[];
  /** A nested themed section's theme. The layer inherits <html>'s, so only a nested one is copied. */
  theme: string | null;
}

export function readStacking(host: HTMLElement): Stacking {
  const root = document.documentElement;
  let zIndex = 1;
  const clippers: HTMLElement[] = [];
  for (let cur: HTMLElement | null = host; cur && cur !== root; cur = cur.parentElement) {
    const cs = getComputedStyle(cur);
    const z = parseInt(cs.zIndex, 10);
    if (!Number.isNaN(z) && z > zIndex) {
      zIndex = z;
    }
    if (cur !== host && (cs.overflowX !== 'visible' || cs.overflowY !== 'visible')) {
      clippers.push(cur);
    }
  }
  const themed = host.closest('[data-theme]');
  const theme = themed && themed !== root ? themed.getAttribute('data-theme') : null;
  return { zIndex, clippers, theme };
}

/** Where a layer goes: over `rect`, cut by `clipPath`; null hides it. */
export type Placement = { rect: DOMRect; clipPath: string } | null;

/**
 * One set of listeners moves the bone layers of every loading region. All hosts are read first,
 * then every layer is written, so regions never force a layout one after another. Scroll events
 * already come at most once per frame and before paint, so the layers move in the same frame.
 */
const tracked = new Set<RubyAutoSkeleton>();
let bodyObserver: ResizeObserver | undefined;

function syncTracked(): void {
  const placements = [...tracked].map((region) => [region, region.readPlacement()] as const);
  placements.forEach(([region, placement]) => region.writePlacement(placement));
}

function remeasureTracked(): void {
  tracked.forEach((region) => region.schedule());
  syncTracked();
}

export function track(region: RubyAutoSkeleton): void {
  if (tracked.size === 0) {
    window.addEventListener('scroll', syncTracked, { capture: true, passive: true });
    window.addEventListener('resize', remeasureTracked, { passive: true });
    bodyObserver = new ResizeObserver(syncTracked);
    bodyObserver.observe(document.body);
  }
  tracked.add(region);
}

export function untrack(region: RubyAutoSkeleton): void {
  if (!tracked.delete(region) || tracked.size !== 0) {
    return;
  }
  window.removeEventListener('scroll', syncTracked, { capture: true });
  window.removeEventListener('resize', remeasureTracked);
  bodyObserver?.disconnect();
  bodyObserver = undefined;
}
