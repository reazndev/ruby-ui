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
