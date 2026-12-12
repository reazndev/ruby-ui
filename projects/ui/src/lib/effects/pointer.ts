import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input, numberAttribute } from '@angular/core';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { loadEffectStyles } from './styles';

/** Pointer effects follow a mouse or pen only; touch and Instant leave the element still. */
function listen(
  target: EventTarget,
  events: Record<string, (e: PointerEvent) => void>,
): void {
  const destroyRef = inject(DestroyRef);
  afterNextRender(() => {
    const entries = Object.entries(events) as [string, EventListener][];
    entries.forEach(([name, fn]) => target.addEventListener(name, fn, { passive: true }));
    destroyRef.onDestroy(() => entries.forEach(([name, fn]) => target.removeEventListener(name, fn)));
  });
}

/**
 * The inline list replaces the element's own transitions, so it carries the push (`scale`, motion
 * rule 6) too, as `interactions.$push-transition` writes it; without it an interactive card would
 * snap in and out on hover and press.
 */
const PUSH = 'scale var(--t-move) var(--ease-out)';

/** Moves `el` with a quick follow while tracking, and springs it back on release. */
function follow(el: HTMLElement, motion: RuMotion, transform: string): void {
  el.style.transition = `transform ${motion.ms(RU_DURATION.hover)}ms ${RU_EASE.out}, ${PUSH}`;
  el.style.transform = transform;
}

function release(el: HTMLElement, motion: RuMotion): void {
  el.style.transition = `transform ${motion.ms(RU_DURATION.morph * 1.4)}ms ${motion.spring}, ${PUSH}`;
  el.style.transform = '';
}

/**
 * Tilts the host in 3D toward the pointer, up to `ruTilt` degrees (default 8).
 *
 *   <div ruTilt>…</div>
 */
@Directive({ selector: '[ruTilt]' })
export class RuTilt {
  readonly max = input(8, { alias: 'ruTilt', transform: (v: unknown) => numberAttribute(v, 8) });

  constructor() {
    const el: HTMLElement = inject(ElementRef).nativeElement;
    const motion = inject(RuMotion);
    listen(el, {
      pointermove: (e) => {
        if (e.pointerType === 'touch' || motion.instant() || !this.max()) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        follow(el, motion, `perspective(800px) rotateX(${-y * this.max()}deg) rotateY(${x * this.max()}deg)`);
      },
      pointerleave: () => release(el, motion),
    });
  }
}

/**
 * A soft light that follows the pointer over a surface: a neutral glow with the surface's own
 * highlight at its centre. Built from a low share of `--fg` and the surface's `--s-hl`, so it
 * works on any layer in both themes.
 *
 *   <div ruShape ruLayer="1" ruSpotlight>…</div>
 */
@Directive({
  selector: '[ruSpotlight]',
  host: { class: 'ru-spotlight' },
})
export class RuSpotlight {
  constructor() {
    loadEffectStyles();
    const el: HTMLElement = inject(ElementRef).nativeElement;
    listen(el, {
      pointermove: (e) => {
        if (e.pointerType === 'touch') return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--ru-spot-x', `${e.clientX - r.left}px`);
        el.style.setProperty('--ru-spot-y', `${e.clientY - r.top}px`);
        el.dataset['spot'] = '';
      },
      pointerleave: () => delete el.dataset['spot'],
    });
  }
}
