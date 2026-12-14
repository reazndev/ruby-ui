/** Reads the layout it needs and returns the call that writes the result. */
export type RubyMeasure = () => () => void;

/**
 * One ResizeObserver shared by every directive that measures on resize (scroll fades, indicators).
 * Each delivery first runs every due read, then every write, so a page full of them lays out once
 * instead of once per directive: a write followed by the next directive's read forces a new layout.
 */
export class RubySizes {
  private observer?: ResizeObserver;
  /** Two directives can watch the same element, so each target keeps a set. */
  private readonly measures = new Map<Element, Set<RubyMeasure>>();

  observe(target: Element, measure: RubyMeasure): void {
    const set = this.measures.get(target) ?? new Set();
    set.add(measure);
    this.measures.set(target, set);
    this.observer ??= new ResizeObserver((entries) => {
      const due = new Set(entries.flatMap((entry) => [...(this.measures.get(entry.target) ?? [])]));
      [...due].map((read) => read()).forEach((write) => write());
    });
    this.observer.observe(target);
  }

  unobserve(target: Element, measure: RubyMeasure): void {
    const set = this.measures.get(target);
    set?.delete(measure);
    if (set?.size) return;
    this.measures.delete(target);
    this.observer?.unobserve(target);
  }
}

export const rubySizes = new RubySizes();
