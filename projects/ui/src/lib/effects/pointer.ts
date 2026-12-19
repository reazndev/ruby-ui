import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  numberAttribute,
} from '@angular/core';

import { loadEffectStyles } from './styles';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';

/** Pointer effects follow a mouse or pen only; touch and Instant leave the element still. */
function listen(
  target: HTMLElement,
  events: Record<'pointermove' | 'pointerleave', (e: PointerEvent) => void>,
): void {
  const destroyRef = inject(DestroyRef);
  afterNextRender(() => {
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    target.addEventListener('pointermove', events.pointermove, options);
    target.addEventListener('pointerleave', events.pointerleave, options);
    destroyRef.onDestroy(() => controller.abort());
  });
}

/**
 * The inline list replaces the element's own transitions, so it carries the push (`scale`, motion
 * rule 6) too, as `interactions.$push-transition` writes it; without it an interactive card would
 * snap in and out on hover and press.
 */
const PUSH = 'scale var(--t-move) var(--ease-out)';

/** Moves `el` with a quick follow while tracking, and springs it back on release. */
function follow(el: HTMLElement, motion: RubyMotion, transform: string): void {
  el.style.setProperty(
    'transition',
    `transform ${motion.ms(RUBY_DURATION.hover)}ms ${RUBY_EASE.out}, ${PUSH}`,
  );
  el.style.setProperty('transform', transform);
}

function release(el: HTMLElement, motion: RubyMotion): void {
  el.style.setProperty(
    'transition',
    `transform ${motion.ms(RUBY_DURATION.morph * 1.4)}ms ${motion.spring}, ${PUSH}`,
  );
  el.style.setProperty('transform', '');
}

/**
 * Tilts the host in 3D toward the pointer, up to `rubyTilt` degrees (default 8).
 *
 *   <div rubyTilt>…</div>
 */
@Directive({ selector: '[rubyTilt]' })
export class RubyTilt {
  readonly max = input(8, { alias: 'rubyTilt', transform: (v: unknown) => numberAttribute(v, 8) });

  constructor() {
    const el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const motion = inject(RubyMotion);
    listen(el, {
      pointermove: (e) => {
        if (e.pointerType === 'touch' || motion.instant() || this.max() === 0) {
          return;
        }
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        follow(
          el,
          motion,
          `perspective(800px) rotateX(${-y * this.max()}deg) rotateY(${x * this.max()}deg)`,
        );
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
 *   <div rubyShape rubyLayer="1" rubySpotlight>…</div>
 */
@Directive({
  selector: '[rubySpotlight]',
  host: { class: 'ruby-spotlight' },
})
export class RubySpotlight {
  constructor() {
    loadEffectStyles();
    const el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    listen(el, {
      pointermove: (e) => {
        if (e.pointerType === 'touch') {
          return;
        }
        const r = el.getBoundingClientRect();
        el.style.setProperty('--ruby-spot-x', `${e.clientX - r.left}px`);
        el.style.setProperty('--ruby-spot-y', `${e.clientY - r.top}px`);
        el.dataset['spot'] = '';
      },
      pointerleave: () => delete el.dataset['spot'],
    });
  }
}
