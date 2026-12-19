/**
 * One IntersectionObserver per root margin, shared by every card on the page: a grid of a hundred
 * and fifty cards costs two observers instead of three hundred.
 */
const observers = new Map<
  string,
  { io: IntersectionObserver; callbacks: Map<Element, (inView: boolean) => void> }
>();

/** Calls `callback` whenever `el` enters or leaves the viewport grown by `margin`. Returns the stop. */
export function watchInView(
  el: Element,
  margin: string,
  callback: (inView: boolean) => void,
): () => void {
  let entry = observers.get(margin);
  if (!entry) {
    const callbacks = new Map<Element, (inView: boolean) => void>();
    const io = new IntersectionObserver(
      (changes) => changes.forEach((c) => callbacks.get(c.target)?.(c.isIntersecting)),
      {
        rootMargin: margin,
      },
    );
    entry = { io, callbacks };
    observers.set(margin, entry);
  }
  const { io, callbacks } = entry;
  callbacks.set(el, callback);
  io.observe(el);
  return () => {
    io.unobserve(el);
    callbacks.delete(el);
  };
}
