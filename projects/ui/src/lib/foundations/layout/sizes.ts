/**
 * Reads the layout it needs and returns the call that writes the result, if there is one. Resize
 * jobs get the entries of the targets they watch that resized in this delivery.
 */
export type RubyMeasure = (entries: readonly ResizeObserverEntry[]) => (() => void) | void;

/**
 * The library's frame pipeline: one ResizeObserver and one animation-frame batch shared by every
 * component that measures. Each batch first runs every due read, then every write, so a page full of
 * components lays out once instead of once per component: a write followed by the next component's
 * read forces a new layout.
 *
 *   rubySizes.observe(el, (entries) => {      // on resize, before paint; reads are free here
 *     const width = el.clientWidth;           // read
 *     return () => (thumb.style.width = …);   // write, after every read of the batch
 *   });
 *   rubySizes.afterLayout(job);               // once, after the coming frame's layout
 *   rubySizes.schedule(job);                  // once in the next animation frame's batch
 *
 * Resize jobs run after the browser's own layout, so their reads cost nothing: that is the place to
 * take the first measure of a new component, or to measure after a render, not an after-render hook,
 * whose first read lays out a page the browser is about to lay out again. A write
 * there must not resize an observed element that is not deeper than the one that reported (an
 * ancestor of it, for example): the browser would call that a ResizeObserver loop. Such writes go
 * through `schedule`. A job registered on several targets runs once per batch.
 */
export class RubySizes {
  private observer?: ResizeObserver;
  /** Several jobs can watch the same element, so each target keeps a set. */
  private readonly jobs = new Map<Element, Set<RubyMeasure>>();
  private readonly due = new Set<RubyMeasure>();
  private frame = 0;
  private readonly next = new Set<RubyMeasure>();
  /** A detached element: observing it again always brings one delivery in the coming frame. */
  private sentinel?: Element;

  observe(target: Element, measure: RubyMeasure): void {
    const set = this.jobs.get(target) ?? new Set();
    set.add(measure);
    this.jobs.set(target, set);
    this.observer ??= new ResizeObserver((entries) => {
      const batch = new Map<RubyMeasure, ResizeObserverEntry[]>();
      for (const entry of entries) {
        this.jobs
          .get(entry.target)
          ?.forEach((job) => batch.set(job, [...(batch.get(job) ?? []), entry]));
      }
      run(
        [...batch].map(
          ([job, own]) =>
            () =>
              job(own),
        ),
      );
    });
    this.observer.observe(target);
  }

  unobserve(target: Element, measure: RubyMeasure): void {
    const set = this.jobs.get(target);
    set?.delete(measure);
    if ((set?.size ?? 0) > 0) {
      return;
    }
    this.jobs.delete(target);
    this.observer?.unobserve(target);
  }

  /**
   * Runs `measure` once in the shared observer's next delivery, with no entries: after the coming
   * frame's layout and before its paint, in the same batch as every resize job. Not from inside a
   * job: the delivery is already under way.
   */
  afterLayout(measure: RubyMeasure): void {
    this.next.add(measure);
    if (this.next.size > 1) {
      return;
    }
    this.sentinel ??= document.createElement('div');
    this.observe(this.sentinel, this.flush);
  }

  private readonly flush: RubyMeasure = () => {
    this.unobserve(this.sentinel!, this.flush);
    const jobs = [...this.next];
    this.next.clear();
    const writes = jobs.map((job) => attempt(() => job([])));
    return () => writes.forEach((write) => write && attempt(write));
  };

  /** Runs `measure` once in the next animation frame's batch, with no entries. */
  schedule(measure: RubyMeasure): void {
    this.due.add(measure);
    this.frame ||= requestAnimationFrame(() => {
      this.frame = 0;
      const jobs = [...this.due];
      this.due.clear();
      run(jobs.map((job) => () => job([])));
    });
  }

  /** Drops a job queued with `schedule` or `afterLayout` that has not run yet. */
  cancel(measure: RubyMeasure): void {
    this.due.delete(measure);
    this.next.delete(measure);
  }
}

/** Every read, then every write. One failing job must not stop the rest of the page from measuring. */
function run(reads: Array<() => (() => void) | void>): void {
  reads.map(attempt).forEach((write) => write && attempt(write));
}

function attempt<T>(job: () => T): T | void {
  try {
    return job();
  } catch (error) {
    reportError(error);
  }
}

export const rubySizes = new RubySizes();
