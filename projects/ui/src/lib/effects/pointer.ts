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

/** Moves `el` with a quick follow while tracking, and springs it back on release. */
function follow(el: HTMLElement, motion: RuMotion, transform: string): void {
  el.style.transition = `transform ${motion.ms(RU_DURATION.hover)}ms ${RU_EASE.out}`;
  el.style.transform = transform;
}

function release(el: HTMLElement, motion: RuMotion): void {
  el.style.transition = `transform ${motion.ms(RU_DURATION.morph * 1.4)}ms ${motion.spring}`;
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
 * Pulls the host toward the pointer when it comes within `ruMagneticRadius` px of its edge.
 *
 *   <button ruMagnetic>…</button>
 */
@Directive({ selector: '[ruMagnetic]' })
export class RuMagnetic {
  /** Share of the pointer's offset the host follows, 0–1. */
  readonly strength = input(0.25, { alias: 'ruMagnetic', transform: (v: unknown) => numberAttribute(v, 0.25) });
  readonly radius = input(48, { alias: 'ruMagneticRadius' });

  constructor() {
    const el: HTMLElement = inject(ElementRef).nativeElement;
    const motion = inject(RuMotion);
    let pulled = false;
    listen(el.ownerDocument, {
      pointermove: (e) => {
        if (e.pointerType === 'touch' || motion.instant()) return;
        // The layout box ignores our own transform, so the pull never feeds back into itself.
        const r = el.getBoundingClientRect();
        const t = new DOMMatrixReadOnly(getComputedStyle(el).transform === 'none' ? undefined : getComputedStyle(el).transform);
        const cx = r.left - t.e + r.width / 2;
        const cy = r.top - t.f + r.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const near = Math.abs(dx) < r.width / 2 + this.radius() && Math.abs(dy) < r.height / 2 + this.radius();
        if (near) {
          pulled = true;
          follow(el, motion, `translate(${dx * this.strength()}px, ${dy * this.strength()}px)`);
        } else if (pulled) {
          pulled = false;
          release(el, motion);
        }
      },
    });
  }
}

/**
 * - `glow`: a neutral light with the surface's own highlight at its centre.
 * - `tint`: a faint ruby light.
 */
export type RuSpotlightVariant = 'glow' | 'tint';

/**
 * A soft light that follows the pointer over a surface. Built from a low share of `--fg` and
 * the surface's `--s-hl`, so it works on any layer in both themes.
 *
 *   <div ruShape ruLayer="1" ruSpotlight>…</div>
 */
@Directive({
  selector: '[ruSpotlight]',
  host: { class: 'ru-spotlight', '[attr.data-spotlight]': 'variant()' },
})
export class RuSpotlight {
  readonly variant = input<RuSpotlightVariant, RuSpotlightVariant | ''>('glow', {
    alias: 'ruSpotlight',
    transform: (v) => v || 'glow',
  });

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
