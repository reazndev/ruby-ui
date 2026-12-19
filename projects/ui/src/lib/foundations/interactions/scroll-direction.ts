/** Ignore small reversals while scrolling, but always report the return to the top. */
export function trackScrollDirection(
  target: Window | HTMLElement,
  change: (down: boolean, y: number) => void,
): () => void {
  const read = () => Math.max(0, 'scrollY' in target ? target.scrollY : target.scrollTop);
  let anchor = read();
  const onScroll = () => {
    const y = read();
    const delta = y - anchor;
    if (delta === 0 || (y > 0 && Math.abs(delta) < 6)) {
      return;
    }
    anchor = y;
    change(delta > 0, y);
  };
  target.addEventListener('scroll', onScroll, { passive: true });
  return () => target.removeEventListener('scroll', onScroll);
}
