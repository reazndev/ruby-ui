import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RuMotion } from '../foundations/motion/motion';
import { RuShape } from '../foundations/shape';
import { RuSkeletonStyleLoader, skeletonSweepPhase } from './skeleton-styles';

/** The radius family of the content that will replace it: text line, pill control, card, avatar. */
export type RuSkeletonShape = 'text' | 'pill' | 'card' | 'circle';

/**
 * A placeholder block drawn by hand: a −1 field with the G2 corners of the content it stands for
 * and a soft light sweeping across. Size it with CSS. Inside a `ruSkeleton` region it becomes one
 * of the region's bones and shares its sweep. At Instant it stays still.
 *
 * Prefer `ruSkeleton` on the real content; use this for content with no markup yet.
 *
 *   <ru-skeleton shape="circle" />
 *   <ru-skeleton shape="text" style="width: 60%" />
 */
@Component({
  selector: 'ru-skeleton',
  template: `
    @if (!motion.instant()) {
      <span class="ru-skeleton-sweep" [style.--phase.ms]="phase()"></span>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [RuShape],
  host: {
    class: 'ru-skeleton',
    'aria-hidden': 'true',
    'data-layer': '-1',
    '[attr.data-form]': 'shape()',
    '[attr.data-still]': 'motion.instant() ? "" : null',
  },
})
export class RuSkeleton {
  readonly shape = input<RuSkeletonShape>('text');

  protected readonly motion = inject(RuMotion);
  /** Shared clock with auto-skeleton regions, so skeletons on screen shine together. */
  protected readonly phase = computed(() => skeletonSweepPhase(this.motion));

  constructor() {
    inject(RuSkeletonStyleLoader).load();
  }
}
