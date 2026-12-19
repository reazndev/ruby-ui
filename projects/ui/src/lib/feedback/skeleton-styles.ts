import {
  ChangeDetectionStrategy,
  Component,
  type ComponentRef,
  createComponent,
  EnvironmentInjector,
  inject,
  Injectable,
  ViewEncapsulation,
} from '@angular/core';

import { type RubyMotion } from '../foundations/motion/motion';

/** One sweep crosses and rests in this long at speed ×1; shared by block and auto skeletons. */
export const SKELETON_SWEEP_PERIOD = 1800;

/** Negative delay putting a sweep on the shared page clock, so skeletons that load together shine together. */
export function skeletonSweepPhase(motion: RubyMotion): number {
  const period = motion.ms(SKELETON_SWEEP_PERIOD);
  return period !== 0 ? -(performance.now() % period) : 0;
}

/** Holds the global skeleton CSS, shared by the block and the auto skeleton. Never rendered. */
@Component({
  selector: 'ruby-skeleton-styles',
  template: '',
  styleUrl: './skeleton.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RubySkeletonStyles {}

/** Adds the skeleton CSS to the page once. Global, because the auto skeleton styles content it does not own. */
@Injectable({ providedIn: 'root' })
export class RubySkeletonStyleLoader {
  private readonly injector = inject(EnvironmentInjector);
  private ref?: ComponentRef<RubySkeletonStyles>;

  load(): void {
    this.ref ??= createComponent(RubySkeletonStyles, { environmentInjector: this.injector });
  }
}
