/** Longest fade in CSS pixels. */
export const RUBY_SCROLL_FADE = 28;

/** Measure from the physical left or top, including RTL scrollLeft and elastic overscroll. */
export function scrollMetrics(
  viewport: HTMLElement,
  x: boolean,
): { size: number; full: number; max: number; pos: number; start: number; end: number } {
  const size = x ? viewport.clientWidth : viewport.clientHeight;
  const full = x ? viewport.scrollWidth : viewport.scrollHeight;
  const max = Math.max(0, full - size);
  const raw = x
    ? viewport.scrollLeft + (viewport.matches(':dir(rtl)') ? max : 0)
    : viewport.scrollTop;
  const pos = Math.min(max, Math.max(0, raw));
  return {
    size,
    full,
    max,
    pos,
    start: Math.min(pos, RUBY_SCROLL_FADE),
    end: Math.min(max - pos, RUBY_SCROLL_FADE),
  };
}

export function fadeGradient(x: boolean, prefix = '--fade'): string {
  return `linear-gradient(to ${x ? 'right' : 'bottom'}, transparent, #000 var(${prefix}-start, 0px), #000 calc(100% - var(${prefix}-end, 0px)), transparent)`;
}
