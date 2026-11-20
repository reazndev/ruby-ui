/*
 * Tells a canvas loop when its element can be seen. Framework-free.
 */

/**
 * Calls `fn` with true when some of `el` is inside the viewport and the tab is visible, and with
 * false when either stops. Returns a cleanup.
 *
 * An element that only touches the viewport edge counts as off screen: the observer reports it as
 * intersecting, but it shows no pixels (a hero scrolled exactly out of view). The tiny threshold
 * makes the observer call back when the visible area crosses zero, not only when it stops touching.
 */
export function watchVisible(el: Element, fn: (visible: boolean) => void): () => void {
  const doc = el.ownerDocument;
  let onScreen = false;
  const sync = () => fn(onScreen && !doc.hidden);
  const io = new IntersectionObserver(
    (entries) => {
      // A busy main thread can batch several entries for one element; the last one is current.
      const entry = entries[entries.length - 1];
      onScreen = entry.isIntersecting && entry.intersectionRatio > 0;
      sync();
    },
    { threshold: 1e-4 },
  );
  io.observe(el);
  doc.addEventListener('visibilitychange', sync);
  return () => {
    io.disconnect();
    doc.removeEventListener('visibilitychange', sync);
  };
}
