import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  numberAttribute,
  viewChildren,
} from '@angular/core';

import { g2Box } from './g2';
import { cancelAnimations } from '../../foundations/dom';
import { RUBY_EASE } from '../../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../../foundations/motion/motion';
import { RubyLayer } from '../../foundations/shape/layer';
import { RubyShape } from '../../foundations/shape/shape';
import { type RubyIconData } from '../../icons/format';
import { RubyIcon } from '../../icons/icon';

/**
 * - `photo`: G2-clipped photos pop up along the path, tilted toward the travel, and shrink away.
 * - `icon`: raised round chips holding icons.
 */
export type RubyCursorTrailVariant = 'photo' | 'icon';

/** Pointer travel in px between two drops, and the item size, per variant. */
const SPEC: Record<RubyCursorTrailVariant, { every: number; w: number; h: number; r: number }> = {
  photo: { every: 84, w: 104, h: 128, r: 16 },
  icon: { every: 52, w: 44, h: 44, r: 22 },
};

/**
 * Drops a trail behind the pointer inside its parent (which must be positioned). Items come from a
 * fixed pool, reused round robin. Decoration only: hidden from screen readers, mouse and pen only,
 * and off at Instant.
 *
 *   <section class="hero">                         position: relative
 *     <ruby-cursor-trail [images]="covers" />
 *   </section>
 */
@Component({
  selector: 'ruby-cursor-trail',
  imports: [RubyShape, RubyLayer, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './cursor-trail.scss',
  template: `
    @for (slot of slots(); track $index) {
      <span
        #item
        class="item"
        [style.width.px]="spec().w"
        [style.height.px]="spec().h"
      >
        @switch (variant()) {
          @case ('photo') {
            <img
              [src]="slot.image"
              alt=""
              draggable="false"
              [style.clip-path]="clip()"
            />
            <svg
              class="edge"
              [attr.viewBox]="'0 0 ' + spec().w + ' ' + spec().h"
            >
              <path
                transform="translate(.75 .75)"
                [attr.d]="edge()"
              />
            </svg>
          }
          @default {
            <span
              class="chip"
              rubyShape
              rubyLayer="1"
              rubyPaint="control"
              [class.ruby]="$index % 3 === 0"
            >
              @if (slot.icon) {
                <ruby-icon [icon]="slot.icon" />
              }
            </span>
          }
        }
      </span>
    }
  `,
  host: { class: 'ruby-cursor-trail', 'aria-hidden': 'true', '[attr.data-variant]': 'variant()' },
})
export class RubyCursorTrail {
  readonly variant = input<RubyCursorTrailVariant>('photo');
  /** Photo URLs for `photo`. */
  readonly images = input<readonly string[]>([]);
  /** Icons for `icon`. */
  readonly icons = input<readonly RubyIconData[]>([]);
  /** Items on screen at once. */
  readonly max = input(8, { transform: numberAttribute });

  protected readonly spec = computed(() => SPEC[this.variant()]);
  protected readonly slots = computed(() =>
    Array.from({ length: this.max() }, (_, i) => ({
      image: this.images()[i % Math.max(1, this.images().length)] ?? '',
      icon: this.icons()[i % Math.max(1, this.icons().length)],
    })),
  );
  protected readonly clip = computed(
    () => `path('${g2Box(this.spec().w, this.spec().h, this.spec().r)}')`,
  );
  /** The edge light drawn over a photo, inset half a stroke. */
  protected readonly edge = computed(() => {
    const { w, h, r } = this.spec();
    return g2Box(w - 1.5, h - 1.5, r - 0.75);
  });

  private readonly items = viewChildren<ElementRef<HTMLElement>>('item');
  private readonly motion = inject(RubyMotion);

  constructor() {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    let last: { x: number; y: number } | null = null;
    let travelled = 0;
    let next = 0;
    let z = 0;

    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || this.motion.instant()) {
        return;
      }
      const box = host.getBoundingClientRect();
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      if (!last) {
        last = { x, y };
        return;
      }
      const dx = x - last.x;
      travelled += Math.hypot(dx, y - last.y);
      if (travelled < this.spec().every) {
        return;
      }
      travelled = 0;
      const items = this.items();
      const item = items.at(next++ % items.length)?.nativeElement;
      if (item) {
        this.drop(item, x, y, x - last.x, ++z);
      }
      last = { x, y };
    };
    const leave = () => (last = null);

    afterNextRender(() => {
      const region = host.parentElement;
      if (!region) {
        return;
      }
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
    cancelAnimations(item);
    item.style.setProperty('left', `${x - w / 2}px`);
    item.style.setProperty('top', `${y - h / 2}px`);
    item.style.setProperty('z-index', String(z));
    const life = this.motion.ms(RUBY_DURATION.morph * 2.4);
    // Tilt toward the travel, up to 10°.
    const tilt = Math.max(-10, Math.min(10, dx * 0.4));
    const at = (scale: number, rot: number) => `rotate(${rot}deg) scale(${scale})`;
    item.animate(
      [
        { transform: at(0, 0), opacity: 1, easing: this.motion.bouncy, offset: 0 },
        { transform: at(1, tilt), opacity: 1, easing: 'linear', offset: 0.32 },
        { transform: at(1, tilt), opacity: 1, easing: RUBY_EASE.io, offset: 0.62 },
        { transform: at(0.2, tilt * 0.5), opacity: 0, offset: 1 },
      ],
      { duration: life },
    );
  }
}
