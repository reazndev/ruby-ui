import {
  ChangeDetectionStrategy,
  Component,
  ComponentRef,
  EnvironmentInjector,
  Injectable,
  ViewEncapsulation,
  createComponent,
  inject,
} from '@angular/core';
import { RuMotion } from '../foundations/motion/motion';

/** One sweep crosses and rests in this long at speed ×1; shared by block and auto skeletons. */
export const SKELETON_SWEEP_PERIOD = 1800;

/** Negative delay putting a sweep on the shared page clock, so skeletons that load together shine together. */
export function skeletonSweepPhase(motion: RuMotion): number {
  const period = motion.ms(SKELETON_SWEEP_PERIOD);
  return period ? -(performance.now() % period) : 0;
}

/** Holds the global skeleton CSS, shared by the block and the auto skeleton. Never rendered. */
@Component({
  selector: 'ru-skeleton-styles',
  template: '',
  styleUrl: './skeleton.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RuSkeletonStyles {}

/** Adds the skeleton CSS to the page once. Global, because the auto skeleton styles content it does not own. */
@Injectable({ providedIn: 'root' })
export class RuSkeletonStyleLoader {
  private readonly injector = inject(EnvironmentInjector);
  private ref?: ComponentRef<RuSkeletonStyles>;

  load(): void {
    this.ref ??= createComponent(RuSkeletonStyles, { environmentInjector: this.injector });
  }
}
