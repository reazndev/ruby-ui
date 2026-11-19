import { DestroyRef, Directive, ElementRef, afterEveryRender, afterNextRender, inject, input } from '@angular/core';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';

/**
 * - `glide`: FLIP with transforms (translate and scale), ease in-out. Cheapest; content scales
 *   while the size changes.
 * - `spring`: the same FLIP on the spring, with a motion blur along the path.
 * - `size`: translate plus a real width and height tween, so content never stretches. It moves
 *   siblings while it runs; use it on positioned surfaces such as popovers.
 */
export type RuLayoutVariant = 'glide' | 'spring' | 'size';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Held for the whole size tween. Content laid out for the new size would otherwise wrap and spill
 * out of the box while it is still small, so it is clipped at the box edge until the tween ends.
 */
const SIZE_TWEEN: Keyframe = { boxSizing: 'border-box', overflow: 'clip' };

const sameBox = (a: Box, b: Box) =>
  Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1 && Math.abs(a.w - b.w) < 1 && Math.abs(a.h - b.h) < 1;

/**
 * Animates the host from its old layout box to its new one after every render that moves or
 * resizes it (FLIP). Reordered list items, a pill that grows, a panel that changes side.
 * A window resize applies at once. At Instant nothing animates.
 *
 *   @for (chip of chips(); track chip.id) { <span ruLayout>{{ chip.label }}</span> }
 */
@Directive({ selector: '[ruLayout]' })
export class RuLayout {
  readonly variant = input<RuLayoutVariant, RuLayoutVariant | ''>('glide', {
    alias: 'ruLayout',
    transform: (v) => v || 'glide',
  });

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
    const size = this.variant() === 'size';
    const anim = this.anim?.playState === 'running' ? this.anim : undefined;

    // Where the element is drawn right now, mid-animation included.
    let visual = prev;
    let time: CSSNumberish | null = null;
    if (anim && prev) {
      const t = getComputedStyle(el).transform;
      const m = t === 'none' ? new DOMMatrixReadOnly() : new DOMMatrixReadOnly(t);
      visual = size
        ? { x: prev.x + m.e, y: prev.y + m.f, w: el.offsetWidth, h: el.offsetHeight }
        : { x: prev.x + m.e, y: prev.y + m.f, w: prev.w * m.a, h: prev.h * m.d };
      if (size) {
        time = anim.currentTime;
        anim.cancel();
      }
    }

    const next: Box = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
    const sameParent = el.offsetParent === this.parent;
    this.box = next;
    this.parent = el.offsetParent;
    if (!prev || !visual || !sameParent) return;
    if (sameBox(next, prev)) {
      if (anim && time !== null) {
        anim.play();
        anim.currentTime = time;
      }
      return;
    }
    if (this.motion.instant()) return;
    this.play(visual, next);
  }

  private play(from: Box, to: Box): void {
    const variant = this.variant();
    const dx = from.x - to.x;
    const dy = from.y - to.y;
    const spring = variant === 'spring';
    const duration = this.motion.ms(spring ? RU_DURATION.morph : RU_DURATION.move * 1.3);
    const easing = spring ? this.motion.spring : RU_EASE.io;
    const start: Keyframe =
      variant === 'size'
        ? { transform: `translate(${dx}px, ${dy}px)`, width: `${from.w}px`, height: `${from.h}px`, ...SIZE_TWEEN }
        : { transform: `translate(${dx}px, ${dy}px) scale(${from.w / to.w}, ${from.h / to.h})`, transformOrigin: '0 0' };
    const end: Keyframe =
      variant === 'size'
        ? { transform: 'none', width: `${to.w}px`, height: `${to.h}px`, ...SIZE_TWEEN }
        : { transform: 'none', transformOrigin: '0 0' };
    this.anim?.cancel();
    this.anim = this.host.animate([start, end], { duration, easing });
    if (spring) {
      const horizontal = Math.abs(dx) >= Math.abs(dy);
      motionBlur(this.host, duration * 0.6, Math.min(1.8, Math.hypot(dx, dy) / 40), horizontal ? 'x' : 'y');
    }
  }
}
