import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';

/**
 * - `rise`: fades in while rising 12px.
 * - `blur`: fades in from a soft blur, barely moving.
 * - `spring`: rises and grows from 96% with a light overshoot.
 */
export type RuEntrance = 'rise' | 'blur' | 'spring';

const FRAMES: Record<RuEntrance, Keyframe[]> = {
  rise: [
    { opacity: 0, transform: 'translateY(12px)' },
    { opacity: 1, transform: 'none' },
  ],
  blur: [
    { opacity: 0, transform: 'translateY(4px)', filter: 'blur(6px)' },
    { opacity: 1, transform: 'none', filter: 'blur(0)' },
  ],
  spring: [
    { opacity: 0, transform: 'translateY(16px) scale(.96)' },
    { opacity: 1, transform: 'none' },
  ],
};

/**
 * Hides `targets` until `host` scrolls into view, then plays their entrance once, `step` ms apart
 * (scaled by the motion speed). At Instant nothing is hidden.
 */
function enterOnView(host: HTMLElement, targets: () => HTMLElement[], variant: () => RuEntrance, step: () => number): void {
  const motion = inject(RuMotion);
  const destroyRef = inject(DestroyRef);
  afterNextRender(() => {
    if (motion.instant()) return;
    const anims = targets().map((el, i) => {
      const anim = el.animate(FRAMES[variant()], {
        duration: motion.ms(variant() === 'spring' ? RU_DURATION.morph : RU_DURATION.enter * 1.5),
        delay: motion.ms(step()) * i,
        easing: variant() === 'spring' ? motion.spring : RU_EASE.out,
        fill: 'backwards',
      });
      anim.pause();
      return anim;
    });
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        anims.forEach((a) => (motion.instant() ? a.cancel() : a.play()));
      },
      { threshold: 0.15 },
    );
    io.observe(host);
    destroyRef.onDestroy(() => io.disconnect());
  });
}

/**
 * Plays an entrance the first time the host scrolls into view.
 *
 *   <section ruInView="blur">…</section>
 */
@Directive({ selector: '[ruInView]' })
export class RuInView {
  readonly variant = input<RuEntrance, RuEntrance | ''>('rise', { alias: 'ruInView', transform: (v) => v || 'rise' });

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    enterOnView(host, () => [host], this.variant, () => 0);
  }
}

/**
 * Plays the children's entrances in sequence the first time the host scrolls into view.
 *
 *   <ul ruStagger="rise">@for (item of items; track item.id) { <li>…</li> }</ul>
 */
@Directive({ selector: '[ruStagger]' })
export class RuStagger {
  readonly variant = input<RuEntrance, RuEntrance | ''>('rise', { alias: 'ruStagger', transform: (v) => v || 'rise' });
  /** Delay between children in ms at the default speed. */
  readonly step = input(50, { alias: 'ruStaggerStep' });

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    enterOnView(host, () => [...host.children] as HTMLElement[], this.variant, this.step);
  }
}
