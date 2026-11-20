import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';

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

/**
 * Animates the host's height whenever its content changes size: children added, removed or
 * resized. The height eases out to the new size, and new children fade and rise in. Width changes
 * (a window resize) apply at once. At Instant nothing animates.
 *
 *   <div ruAnimateHeight>@if (error()) { <p>{{ error() }}</p> }</div>
 */
@Directive({ selector: '[ruAnimateHeight]' })
export class RuAnimateHeight {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RuMotion);
  private height = 0;
  private width = 0;
  private anim?: Animation;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      ({ height: this.height, width: this.width } = this.host.getBoundingClientRect());
      const win = this.host.ownerDocument.defaultView!;
      // DOM changes start the animation in a microtask, before paint. Size changes from anything
      // else (an image loading) arrive through the ResizeObserver; they wait a frame, because
      // resizing inside its callback would resize the observed children again.
      const resize = new ResizeObserver(() => !this.running() && win.requestAnimationFrame(() => this.update()));
      const watch = (nodes: Iterable<Node>) => [...nodes].forEach((n) => n instanceof Element && resize.observe(n));
      watch(this.host.children);
      const mutations = new MutationObserver((records) => {
        const added = records.flatMap((r) => [...r.addedNodes]);
        watch(added);
        this.fadeIn(added);
        this.update();
      });
      mutations.observe(this.host, { childList: true, characterData: true, attributeFilter: ['class'], subtree: true });
      destroyRef.onDestroy(() => {
        resize.disconnect();
        mutations.disconnect();
      });
    });
  }

  private update(): void {
    const running = this.running();
    const current = this.host.getBoundingClientRect().height;
    const time = running?.currentTime ?? null;
    running?.cancel();
    const { height, width } = this.host.getBoundingClientRect();
    if (running && Math.abs(height - this.height) < 1) {
      // Same target: keep the running animation where it was.
      running.play();
      running.currentTime = time;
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
      { duration: this.motion.ms(RU_DURATION.move), easing: RU_EASE.out },
    );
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
          { duration: this.motion.ms(RU_DURATION.enter), easing: RU_EASE.out },
        ),
      );
  }
}
