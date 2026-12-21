import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

import { resumeAnimation } from './resume-animation';
import { inertCopy } from './swap';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { nonZeroOr } from '../foundations/numeric';
import { layoutSize } from '../foundations/shape/box';
import { requireElement } from '../foundations/targets';

/**
 * Held for the whole tween. Only the height moves, so only y clips, and the clip edge sits a focus
 * ring's reach outside the box, so a focused field inside keeps its whole ring while it grows.
 * The margin is resolved here: Chrome drops `calc(var(...))` in overflow-clip-margin.
 */
function heightTween(el: HTMLElement): Keyframe {
  const style = getComputedStyle(el);
  const ring =
    nonZeroOr(parseFloat(style.getPropertyValue('--focus-width')), 0) +
    nonZeroOr(parseFloat(style.getPropertyValue('--focus-offset')), 0);
  return { boxSizing: 'border-box', overflowY: 'clip', overflowClipMargin: `${ring}px` };
}

/**
 * Attributes that never change the size of the element they sit on: the shape engine's and the
 * indicator's bookkeeping, scroll fades, and interaction states, which only scale (motion rule 6).
 */
const SIZELESS_ATTRS = new Set([
  'data-shaped',
  'data-still',
  'data-empty',
  'data-fade-start',
  'data-fade-end',
  'data-hover',
  'data-hot',
  'data-press',
  'data-focus',
  'data-focus-visible',
  'tabindex',
]);
const isSizelessAttr = (r: MutationRecord) =>
  r.type === 'attributes' &&
  (SIZELESS_ATTRS.has(r.attributeName!) ||
    requireElement(r.target, Element).classList.contains('ruby-indicator'));

/** Shape layers are drawn behind their host's content and take no room. */
const LAYER = '.ruby-shape, .ruby-shape-ring';
const isLayer = (n: Node) => n instanceof Element && n.matches(LAYER);

/**
 * An attribute that ended the batch with the value it started with. ng-primitives rewrites its size
 * variables on every resize of the host, so without this check the animation would retrigger itself
 * every frame.
 */
const isUndone = (r: MutationRecord, batch: MutationRecord[]) =>
  r.type === 'attributes' &&
  batch.find((o) => o.target === r.target && o.attributeName === r.attributeName)!.oldValue ===
    requireElement(r.target, Element).getAttribute(r.attributeName!);

/** A removed child, cloned so it can fade out where it was while the space closes. */
const GHOST = 'ruby-leave-ghost';
const isGhost = (n: Node) => n instanceof Element && n.classList.contains(GHOST);
const onlyGhostsOrLayers = (r: MutationRecord) =>
  r.type === 'childList' &&
  [...r.addedNodes, ...r.removedNodes].every((n) => isGhost(n) || isLayer(n));

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Animates the host's height whenever its content changes size: children added, removed or
 * resized. The height eases out to the new size, new children fade and rise in, and removed
 * children fade out in place while the space closes over them. Width changes
 * (a window resize) apply at once. At Instant nothing animates.
 *
 *   <div rubyAnimateHeight>@if (error()) { <p>{{ error() }}</p> }</div>
 */
@Directive({ selector: '[rubyAnimateHeight]' })
export class RubyAnimateHeight {
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  private height = 0;
  private width = 0;
  private anim?: Animation;
  /** The last layout box of each direct child, for the ghost of a child that gets removed. */
  private readonly boxes = new WeakMap<Element, Box>();
  /** Until the shared observer's first delivery has taken the resting size. */
  private booted = false;
  /** The first resize batch of the children, which only reports the sizes they were born with. */
  private initial = true;
  /** The elements on the shared observer: direct children, and children of `display: contents` ones. */
  private readonly watched = new Set<Element>();

  constructor() {
    const destroyRef = inject(DestroyRef);
    // DOM changes (children and text anywhere inside, attributes like data-open/data-closed/hidden/
    // class/style on the host and its direct children) start the animation in a microtask, before
    // layout and paint. Size changes from anything else (an image loading, a font resolving, a
    // resized child) arrive through the shared ResizeObserver, which also runs before paint; only
    // direct content children are observed so animating the host does not feed back into it.
    // Created after the first render, which never comes on the server: it has no MutationObserver.
    let mutations: MutationObserver | undefined;
    afterNextRender({
      write: () => {
        mutations = new MutationObserver((records) => this.mutated(records));
        // Nothing is read here: during a page build that would lay the page out before the browser
        // does. The resting size comes from the shared observer's first delivery, which every
        // element gets, hidden ones included, before the first paint.
        rubySizes.observe(this.host, this.boot);
        mutations.observe(this.host, {
          childList: true,
          characterData: true,
          attributes: true,
          attributeOldValue: true,
          subtree: true,
        });
      },
    });
    destroyRef.onDestroy(() => {
      rubySizes.cancel(this.retarget);
      this.anim?.cancel();
      mutations?.disconnect();
      rubySizes.unobserve(this.host, this.boot);
      rubySizes.unobserve(this.host, this.widened);
      this.watched.forEach((el) => this.forget(el));
    });
  }

  /**
   * Layout is clean in the observer's delivery, so the size and styles cost nothing to read. The
   * children's first delivery, right after, records their boxes.
   */
  private readonly boot: RubyMeasure = () => {
    rubySizes.unobserve(this.host, this.boot);
    this.booted = true;
    this.follow();
    this.watch(this.host.children);
    rubySizes.observe(this.host, this.widened);
  };

  /**
   * An empty host has no children to report that its column changed width. Without this, the next
   * child added would look like part of a window resize and appear without a tween. The tween's own
   * height changes arrive here too and are ignored.
   */
  private readonly widened: RubyMeasure = () => {
    if (!this.running() && Math.abs(layoutSize(this.host)[0] - this.width) > 0.5) {
      this.follow();
    }
  };

  /**
   * Content that animates its own size (a CSS transition, a nested animate-height) already moves
   * smoothly, so the host just follows it. Tweening over it would put the host back to its old
   * height inside this delivery, resizing ancestors that other observers (the shape engine) just
   * measured: the browser reports that as a ResizeObserver loop. The first batch includes layout
   * changes before the first paint, such as code wrapping, for the same reason.
   */
  private readonly resized: RubyMeasure = (entries) => {
    let tween: (() => void) | void = undefined;
    // Retargeting cancels the running animation to measure the natural height. Doing
    // that during resize delivery changes ancestors the browser has already measured.
    if (this.running()) {
      rubySizes.schedule(this.retarget);
    } else if (
      this.initial ||
      entries.some((e) => e.target.getAnimations({ subtree: true }).length > 0)
    ) {
      this.follow();
    } else {
      tween = this.update();
    }
    this.initial = false;
    this.record();
    return tween;
  };

  private readonly retarget: RubyMeasure = () => this.update();

  private mutated(records: MutationRecord[]): void {
    if (!this.booted) {
      return;
    }
    // An attribute deeper down can only change the height by resizing a direct child, which the
    // shared observer reports; measuring for each one would lay out a page mid-build (a sidebar
    // link turning current during a navigation).
    const deep = (r: MutationRecord) =>
      r.type === 'attributes' &&
      r.target !== this.host &&
      !this.watched.has(requireElement(r.target, Element));
    if (
      records.every(
        (r) => deep(r) || isSizelessAttr(r) || isUndone(r, records) || onlyGhostsOrLayers(r),
      )
    ) {
      return;
    }
    const taken = new Set(records.flatMap((r) => [...r.removedNodes]));
    const added = records
      .flatMap((r) => [...r.addedNodes])
      .filter((n) => !isGhost(n) && !isLayer(n));
    const removed = [...taken].filter((n) => !isGhost(n) && !isLayer(n) && !this.host.contains(n));
    if (removed.length > 0) {
      this.watched.forEach((el) => this.host.contains(el) || this.forget(el));
    }
    // Reads first, on the one layout the change needs; the writes below add only things that take
    // no room (ghosts are absolutely placed, entering children only fade and rise).
    this.watch(
      added.filter(
        (n): n is Element =>
          n instanceof Element &&
          (n.parentElement === this.host ||
            (!!n.parentElement && getComputedStyle(n.parentElement).display === 'contents')),
      ),
    );
    const tween = this.update();
    this.record();
    // A child that only changed place was taken out and added again: it neither leaves nor enters.
    this.fadeOut(removed);
    this.fadeIn(added.filter((n) => !taken.has(n)));
    tween?.();
  }

  private watch(nodes: Iterable<Node>): void {
    for (const n of nodes) {
      if (!(n instanceof Element) || n.matches(LAYER) || isGhost(n)) {
        continue;
      }
      if (getComputedStyle(n).display === 'contents') {
        this.watch(n.children);
      } else {
        this.watched.add(n);
        rubySizes.observe(n, this.resized);
      }
    }
  }

  private forget(el: Element): void {
    this.watched.delete(el);
    rubySizes.unobserve(el, this.resized);
  }

  /** Reads the new height; the returned call starts the tween to it. */
  private update(): (() => void) | void {
    const running = this.running();
    const current = running ? layoutSize(this.host)[1] : this.height;
    const start = running?.startTime ?? null;
    const time = running?.currentTime ?? null;
    running?.cancel();
    const [width, height] = layoutSize(this.host);
    if (running && Math.abs(height - this.height) < 1) {
      resumeAnimation(running, start, time);
      return;
    }
    const widthChanged = Math.abs(width - this.width) > 0.5;
    this.height = height;
    this.width = width;
    this.anim = undefined;
    if (Math.abs(current - height) < 1 || widthChanged || this.motion.instant()) {
      return;
    }

    const hold = heightTween(this.host);
    const duration = this.motion.ms(RUBY_DURATION.move);
    return () => {
      this.anim = this.host.animate(
        [
          { height: `${current}px`, ...hold },
          { height: `${height}px`, ...hold },
        ],
        { duration, easing: RUBY_EASE.out },
      );
    };
  }

  /** Takes the current size as the resting one. */
  private follow(): void {
    [this.width, this.height] = layoutSize(this.host);
  }

  private running(): Animation | undefined {
    return this.anim?.playState === 'running' ? this.anim : undefined;
  }

  private record(): void {
    for (const el of this.host.children) {
      if (el instanceof HTMLElement && !isGhost(el)) {
        const [width, height] = layoutSize(el);
        this.boxes.set(el, { left: el.offsetLeft, top: el.offsetTop, width, height });
      }
    }
  }

  /**
   * Removed children are gone from the DOM, so a clone takes their last place and fades out. It
   * is absolutely placed, so it never takes space itself; a positioned host also clips it.
   */
  private fadeOut(nodes: Node[]): void {
    if (this.motion.instant()) {
      return;
    }
    for (const node of nodes) {
      if (!(node instanceof HTMLElement)) {
        continue;
      }
      const box = this.boxes.get(node);
      if (!box || box.height === 0) {
        continue;
      }
      const ghost = inertCopy(node);
      ghost.classList.add(GHOST);
      Object.assign(ghost.style, {
        position: 'absolute',
        boxSizing: 'border-box',
        left: `${box.left}px`,
        top: `${box.top}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
        margin: '0',
        pointerEvents: 'none',
      });
      this.host.append(ghost);
      ghost
        .animate(
          [
            { opacity: 1, filter: 'blur(0)' },
            { opacity: 0, filter: 'blur(2px)' },
          ],
          {
            duration: this.motion.ms(RUBY_DURATION.hover),
            easing: RUBY_EASE.out,
            fill: 'forwards',
          },
        )
        .finished.then(
          () => ghost.remove(),
          () => ghost.remove(),
        );
    }
  }

  private fadeIn(nodes: Node[]): void {
    if (this.motion.instant()) {
      return;
    }
    nodes
      .filter((n): n is HTMLElement => n instanceof HTMLElement && n.parentElement === this.host)
      .forEach((el) =>
        el.animate(
          [
            { opacity: 0, transform: 'translateY(-4px)', filter: 'blur(2px)' },
            { opacity: 1, transform: 'none', filter: 'blur(0)' },
          ],
          { duration: this.motion.ms(RUBY_DURATION.enter), easing: RUBY_EASE.out },
        ),
      );
  }
}
