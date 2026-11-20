import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  numberAttribute,
  viewChildren,
} from '@angular/core';
import { RU_DURATION, RU_EASE, RuMotion } from '../../foundations/motion/motion';
import { RuLayer } from '../../foundations/shape/layer';
import { RuShape } from '../../foundations/shape/shape';
import { RuIcon } from '../../icons/icon';
import { RuIconData } from '../../icons/format';
import { g2Box } from './g2';

/**
 * - `photo`: G2-clipped photos pop up along the path, tilted toward the travel, and shrink away.
 * - `chip`: raised round chips holding icons.
 * - `stamp`: G2 rings that expand and fade where the pointer passed.
 */
export type RuCursorTrailVariant = 'photo' | 'chip' | 'stamp';

/** Pointer travel in px between two drops, and the item size, per variant. */
const SPEC: Record<RuCursorTrailVariant, { every: number; w: number; h: number; r: number }> = {
  photo: { every: 84, w: 104, h: 128, r: 16 },
  chip: { every: 52, w: 44, h: 44, r: 22 },
  stamp: { every: 40, w: 40, h: 40, r: 12 },
};

/**
 * Drops a trail behind the pointer inside its parent (which must be positioned). Items come from a
 * fixed pool, reused round robin. Decoration only: hidden from screen readers, mouse and pen only,
 * and off at Instant.
 *
 *   <section class="hero">                         position: relative
 *     <ru-cursor-trail [images]="covers" />
 *   </section>
 */
@Component({
  selector: 'ru-cursor-trail',
  imports: [RuShape, RuLayer, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './cursor-trail.scss',
  template: `
    @for (slot of slots(); track $index) {
      <span #item class="item" [style.width.px]="spec().w" [style.height.px]="spec().h">
        @switch (variant()) {
          @case ('photo') {
            <img [src]="slot.image" alt="" draggable="false" [style.clip-path]="clip()" />
            <svg class="edge" [attr.viewBox]="'0 0 ' + spec().w + ' ' + spec().h"><path transform="translate(.75 .75)" [attr.d]="edge()" /></svg>
          }
          @case ('chip') {
            <span class="chip" ruShape ruLayer="1" ruPaint="control" [class.ruby]="$index % 3 === 0">
              @if (slot.icon) {
                <ru-icon [icon]="slot.icon" />
              }
            </span>
          }
          @default {
            <svg class="stamp" [attr.viewBox]="'0 0 ' + spec().w + ' ' + spec().h"><path transform="translate(.75 .75)" [attr.d]="edge()" /></svg>
          }
        }
      </span>
    }
  `,
  host: { class: 'ru-cursor-trail', 'aria-hidden': 'true', '[attr.data-variant]': 'variant()' },
})
export class RuCursorTrail {
  readonly variant = input<RuCursorTrailVariant>('photo');
  /** Photo URLs for `photo`. */
  readonly images = input<readonly string[]>([]);
  /** Icons for `chip`. */
  readonly icons = input<readonly RuIconData[]>([]);
  /** Items on screen at once. */
  readonly max = input(8, { transform: numberAttribute });

  protected readonly spec = computed(() => SPEC[this.variant()]);
  protected readonly slots = computed(() =>
    Array.from({ length: this.max() }, (_, i) => ({
      image: this.images()[i % Math.max(1, this.images().length)] ?? '',
      icon: this.icons()[i % Math.max(1, this.icons().length)],
    })),
  );
  protected readonly clip = computed(() => `path('${g2Box(this.spec().w, this.spec().h, this.spec().r)}')`);
  /** The outline drawn over a photo (its edge light) or as a stamp, inset half a stroke. */
  protected readonly edge = computed(() => {
    const { w, h, r } = this.spec();
    return g2Box(w - 1.5, h - 1.5, r - 0.75);
  });

  private readonly items = viewChildren<ElementRef<HTMLElement>>('item');
  private readonly motion = inject(RuMotion);

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    let last: { x: number; y: number } | null = null;
    let travelled = 0;
    let next = 0;
    let z = 0;

    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || this.motion.instant()) return;
      const box = host.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      if (!last) {
        last = { x, y };
        return;
      }
      const dx = x - last.x;
      travelled += Math.hypot(dx, y - last.y);
      if (travelled < this.spec().every) return;
      travelled = 0;
      const items = this.items();
      const item = items[next++ % items.length]?.nativeElement;
      if (item) this.drop(item, x, y, x - last.x, ++z);
      last = { x, y };
    };
    const leave = () => (last = null);

    afterNextRender(() => {
      const region = host.parentElement;
      if (!region) return;
      region.addEventListener('pointermove', move, { passive: true });
      region.addEventListener('pointerleave', leave, { passive: true });
      destroyRef.onDestroy(() => {
        region.removeEventListener('pointermove', move);
        region.removeEventListener('pointerleave', leave);
      });
    });
  }

  /** One item's whole life: it pops from the pointer, holds, then shrinks away at the tail. */
  private drop(item: HTMLElement, x: number, y: number, dx: number, z: number): void {
    const { w, h } = this.spec();
    const variant = this.variant();
    item.getAnimations().forEach((a) => a.cancel());
    item.style.left = `${x - w / 2}px`;
    item.style.top = `${y - h / 2}px`;
    item.style.zIndex = String(z);
    const life = this.motion.ms(variant === 'stamp' ? RU_DURATION.morph * 1.6 : RU_DURATION.morph * 2.4);
    if (variant === 'stamp') {
      item.animate(
        [
          { transform: 'scale(0.35)', opacity: 0.9 },
          { transform: 'scale(1.5)', opacity: 0 },
        ],
        { duration: life, easing: RU_EASE.out },
      );
      return;
    }
    // Tilt toward the travel, up to 10°.
    const tilt = Math.max(-10, Math.min(10, dx * 0.4));
    const at = (scale: number, rot: number) => `rotate(${rot}deg) scale(${scale})`;
    item.animate(
      [
        { transform: at(0, 0), opacity: 1, easing: this.motion.bouncy, offset: 0 },
        { transform: at(1, tilt), opacity: 1, easing: 'linear', offset: 0.32 },
        { transform: at(1, tilt), opacity: 1, easing: RU_EASE.io, offset: 0.62 },
        { transform: at(0.2, tilt * 0.5), opacity: 0, offset: 1 },
      ],
      { duration: life },
    );
  }
}
