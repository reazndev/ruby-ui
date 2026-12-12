import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';
import { RUBY_DURATION, RUBY_EASE, RubyMotion } from '../foundations/motion/motion';

/**
 * Held for the whole tween. Only the height moves, so only y clips, and the clip edge sits a focus
 * ring's reach outside the box, so a focused field inside keeps its whole ring while it grows.
 * The margin is resolved here: Chrome drops `calc(var(...))` in overflow-clip-margin.
 */
function heightTween(el: HTMLElement): Keyframe {
  const style = getComputedStyle(el);
  const ring = (parseFloat(style.getPropertyValue('--focus-width')) || 0) + (parseFloat(style.getPropertyValue('--focus-offset')) || 0);
  return { boxSizing: 'border-box', overflowY: 'clip', overflowClipMargin: `${ring}px` };
}

/** The shape engine redraws its own SVG; that never changes the layout. */
const isShapeAttr = (r: MutationRecord) =>
  r.type === 'attributes' &&
  r.target instanceof SVGElement &&
  (r.target.tagName.toLowerCase() !== 'svg' || !!r.target.closest('.ruby-shape, .ruby-shape-ring'));

/**
 * An attribute that ended the batch with the value it started with. ng-primitives rewrites its size
 * variables on every resize of the host, so without this check the animation would retrigger itself
 * every frame.
 */
const isUndone = (r: MutationRecord, batch: MutationRecord[]) =>
  r.type === 'attributes' &&
  batch.find((o) => o.target === r.target && o.attributeName === r.attributeName)!.oldValue ===
    (r.target as Element).getAttribute(r.attributeName!);

/**
 * Animates the host's height whenever its content changes size: children added, removed or
 * resized. The height eases out to the new size, and new children fade and rise in. Width changes
 * (a window resize) apply at once. At Instant nothing animates.
 *
 *   <div rubyAnimateHeight>@if (error()) { <p>{{ error() }}</p> }</div>
 */
@Directive({ selector: '[rubyAnimateHeight]' })
export class RubyAnimateHeight {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  private height = 0;
  private width = 0;
  private anim?: Animation;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.follow();
      // DOM changes (children, text, attributes like data-open/data-closed/hidden/class/style)
      // start the animation in a microtask, before paint. Size changes from anything else (an image
      // loading, a font resolving, a resized child) arrive through the ResizeObserver, which also
      // runs before paint; only direct content children are observed so animating the host does
      // not feed back into the observer.
      // Content that animates its own size (a CSS transition, a nested animate-height) already
      // moves smoothly, so the host just follows it. Tweening over it would put the host back to
      // its old height inside this callback, resizing ancestors that other observers (the shape
      // engine) just measured: the browser reports that as a ResizeObserver loop.
      const resize = new ResizeObserver((entries) =>
        !this.running() && entries.some((e) => e.target.getAnimations({ subtree: true }).length) ? this.follow() : this.update(),
      );
      const watch = (nodes: Iterable<Node>) => {
        for (const n of nodes) {
          if (!(n instanceof Element) || n.matches('.ruby-shape, .ruby-shape-ring')) continue;
          if (getComputedStyle(n).display === 'contents') watch(n.children);
          else resize.observe(n);
        }
      };
      watch(this.host.children);
      const mutations = new MutationObserver((records) => {
        if (records.every((r) => isShapeAttr(r) || isUndone(r, records))) return;
        const added = records.flatMap((r) => [...r.addedNodes]);
        const removed = records.flatMap((r) => [...r.removedNodes]);
        removed.forEach((n) => n instanceof Element && resize.unobserve(n));
        watch(
          added.filter(
            (n): n is Element =>
              n instanceof Element &&
              (n.parentElement === this.host || (!!n.parentElement && getComputedStyle(n.parentElement).display === 'contents')),
          ),
        );
        this.fadeIn(added);
        this.update();
      });
      mutations.observe(this.host, { childList: true, characterData: true, attributes: true, attributeOldValue: true, subtree: true });
      destroyRef.onDestroy(() => {
        this.anim?.cancel();
        resize.disconnect();
        mutations.disconnect();
      });
    });
  }

  private update(): void {
    const running = this.running();
    const current = this.host.getBoundingClientRect().height;
    const start = running?.startTime ?? null;
    const time = running?.currentTime ?? null;
    running?.cancel();
    const { height, width } = this.host.getBoundingClientRect();
    if (running && Math.abs(height - this.height) < 1) {
      // Same target: keep the running animation where it was. Restoring the start time resumes it
      // in this frame; play() would leave it pending and freeze it for one.
      if (start !== null) running.startTime = start;
      else {
        running.play();
        if (time !== null) running.currentTime = time;
      }
      return;
    }
    const from = running ? current : this.height;
    const widthChanged = Math.abs(width - this.width) > 0.5;
    this.height = height;
    this.width = width;
    this.anim = undefined;
    if (Math.abs(from - height) < 1 || widthChanged || this.motion.instant()) return;

    const hold = heightTween(this.host);
    this.anim = this.host.animate(
      [
        { height: `${from}px`, ...hold },
        { height: `${height}px`, ...hold },
      ],
      { duration: this.motion.ms(RUBY_DURATION.move), easing: RUBY_EASE.out },
    );
  }

  /** Takes the current size as the resting one. */
  private follow(): void {
    ({ height: this.height, width: this.width } = this.host.getBoundingClientRect());
  }

  private running(): Animation | undefined {
    return this.anim?.playState === 'running' ? this.anim : undefined;
  }

  private fadeIn(nodes: Node[]): void {
    if (this.motion.instant()) return;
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
