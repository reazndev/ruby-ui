import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import { RubySkeletonStyleLoader, skeletonSweepPhase } from './skeleton-styles';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyShape } from '../foundations/shape/shape';

/** The radius family of the content that will replace it: text line, pill control, card, avatar. */
export type RubySkeletonShape = 'text' | 'pill' | 'card' | 'circle';

/**
 * A placeholder block drawn by hand: a −1 field with the G2 corners of the content it stands for
 * and a soft light sweeping across. Size it with CSS. Inside a `rubySkeleton` region it becomes one
 * of the region's bones and shares its sweep. At Instant it stays still.
 *
 * Prefer `rubySkeleton` on the real content; use this for content with no markup yet.
 *
 *   <ruby-skeleton shape="circle" />
 *   <ruby-skeleton shape="text" style="width: 60%" />
 */
@Component({
  selector: 'ruby-skeleton',
  template: `
    @if (!motion.instant()) {
      <span
        class="ruby-skeleton-sweep"
        [style.--phase.ms]="phase()"
      ></span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [RubyShape],
  host: {
    class: 'ruby-skeleton',
    'aria-hidden': 'true',
    'data-layer': '-1',
    '[attr.data-form]': 'shape()',
    '[attr.data-still]': 'motion.instant() ? "" : null',
  },
})
export class RubySkeleton {
  readonly shape = input<RubySkeletonShape>('text');

  protected readonly motion = inject(RubyMotion);
  /** Shared clock with auto-skeleton regions, so skeletons on screen shine together. */
  protected readonly phase = computed(() => skeletonSweepPhase(this.motion));

  constructor() {
    inject(RubySkeletonStyleLoader).load();
  }
}
