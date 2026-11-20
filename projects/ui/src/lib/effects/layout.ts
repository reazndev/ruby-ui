import { DestroyRef, Directive, ElementRef, afterEveryRender, afterNextRender, inject } from '@angular/core';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const sameBox = (a: Box, b: Box) =>
  Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1 && Math.abs(a.w - b.w) < 1 && Math.abs(a.h - b.h) < 1;

/**
 * Animates the host from its old layout box to its new one after every render that moves or
 * resizes it (FLIP): it springs there with transforms (translate and scale) and a motion blur
 * along the path. Reordered list items, a pill that grows, a panel that changes side. A window
 * resize applies at once. At Instant nothing animates.
 *
 *   @for (chip of chips(); track chip.id) { <span ruLayout>{{ chip.label }}</span> }
 */
@Directive({ selector: '[ruLayout]' })
export class RuLayout {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly motion = inject(RuMotion);
  /** The last resting box, relative to the offset parent; transforms do not affect it. */
  private box?: Box;
  private parent: Element | null = null;
  private anim?: Animation;

  constructor() {
    afterEveryRender({ mixedReadWrite: () => this.measure() });
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const win = this.host.ownerDocument.defaultView!;
      const resync = () => (this.box = undefined);
      win.addEventListener('resize', resync);
      destroyRef.onDestroy(() => win.removeEventListener('resize', resync));
    });
  }

  private measure(): void {
    const el = this.host;
    const prev = this.box;
    const anim = this.anim?.playState === 'running' ? this.anim : undefined;

    // Where the element is drawn right now, mid-animation included.
    let visual = prev;
    if (anim && prev) {
      const t = getComputedStyle(el).transform;
      const m = t === 'none' ? new DOMMatrixReadOnly() : new DOMMatrixReadOnly(t);
      visual = { x: prev.x + m.e, y: prev.y + m.f, w: prev.w * m.a, h: prev.h * m.d };
    }

    const next: Box = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
    const sameParent = el.offsetParent === this.parent;
    this.box = next;
    this.parent = el.offsetParent;
    if (!prev || !visual || !sameParent || sameBox(next, prev) || this.motion.instant()) return;
    this.play(visual, next);
  }

  private play(from: Box, to: Box): void {
    const dx = from.x - to.x;
    const dy = from.y - to.y;
    const duration = this.motion.ms(RU_DURATION.morph);
    this.anim?.cancel();
    this.anim = this.host.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${from.w / to.w}, ${from.h / to.h})`, transformOrigin: '0 0' },
        { transform: 'none', transformOrigin: '0 0' },
      ],
      { duration, easing: this.motion.spring },
    );
    const horizontal = Math.abs(dx) >= Math.abs(dy);
    motionBlur(this.host, duration * 0.6, Math.min(1.8, Math.hypot(dx, dy) / 40), horizontal ? 'x' : 'y');
  }
}
