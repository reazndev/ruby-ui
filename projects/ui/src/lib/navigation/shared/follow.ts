const loops = new WeakMap<object, number>();

const moving = (el: Element | null | undefined) => !!el?.getAnimations().some((a) => a.playState === 'running');

/**
 * Redraws a shape every frame while any of `movers` animates (a sliding indicator used as the
 * shape's target, a panel resizing), so a join or bump travels with them instead of jumping.
 * Runs at least three frames, which catches transitions that start in the same frame.
 * `key` identifies the loop; a new call with the same key restarts it.
 */
export function redrawWhileMoving(key: object, redraw: () => void, movers: () => readonly (Element | null | undefined)[]): void {
  const win = globalThis.window;
  if (!win) return;
  const running = loops.get(key);
  if (running) win.cancelAnimationFrame(running);
  let frames = 0;
  const tick = () => {
    redraw();
    frames++;
    if (frames < 3 || movers().some(moving)) loops.set(key, win.requestAnimationFrame(tick));
    else loops.delete(key);
  };
  loops.set(key, win.requestAnimationFrame(tick));
}
