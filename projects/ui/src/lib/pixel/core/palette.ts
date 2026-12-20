/*
 * Token colors for canvas effects. Framework-free.
 *
 * Effects take colors as token names (`--ruby-700`) and resolve them against their host, so scoped
 * overrides and both themes work. Every CSS color syntax is normalised through a 1×1 canvas.
 */

export type Rgb = readonly [r: number, g: number, b: number];

let probeCtx: CanvasRenderingContext2D | null = null;

/** Resolves a token name (`--fg`) or any CSS color to sRGB bytes, as seen from `el`. */
export function resolveColor(el: Element, color: string): Rgb {
  const probe = el.ownerDocument.createElement('i');
  probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  probe.style.color = color.startsWith('--') ? `var(${color})` : color;
  el.appendChild(probe);
  const css = getComputedStyle(probe).color;
  probe.remove();
  probeCtx ??= el.ownerDocument
    .createElement('canvas')
    .getContext('2d', { willReadFrequently: true })!;
  probeCtx.clearRect(0, 0, 1, 1);
  probeCtx.fillStyle = css;
  probeCtx.fillRect(0, 0, 1, 1);
  const [r, g, b] = probeCtx.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

/** Relative luminance in 0..1 (sRGB weights on gamma-encoded values, good enough for ramps). */
export const luma = ([r, g, b]: Rgb): number => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

/** Resolves a list of colors and sorts it from dark to light, so shadows stay shadows in both themes. */
export const resolveRamp = (el: Element, colors: readonly string[]): Rgb[] =>
  colors.map((c) => resolveColor(el, c)).sort((a, b) => luma(a) - luma(b));

const listeners = new Set<() => void>();
let teardown: (() => void) | null = null;

/**
 * Calls `fn` when the theme changes (`data-theme`, `data-ruby-palette` or class on <html>, or the
 * system scheme). On the server, where neither can change, it never calls `fn`.
 */
export function onThemeChange(fn: () => void): () => void {
  if (typeof MutationObserver === 'undefined' || typeof matchMedia === 'undefined') {
    return () => {
      /* There is nothing to dispose before setup. */
    };
  }
  listeners.add(fn);
  if (!teardown) {
    const notify = () => listeners.forEach((l) => l());
    const mo = new MutationObserver(notify);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-ruby-appearance', 'data-ruby-palette', 'class'],
    });
    const mq = matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', notify);
    teardown = () => {
      mo.disconnect();
      mq.removeEventListener('change', notify);
      teardown = null;
    };
  }
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0) {
      teardown?.();
    }
  };
}
