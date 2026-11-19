import {
  ChangeDetectionStrategy,
  Component,
  ComponentRef,
  Directive,
  EnvironmentInjector,
  Injectable,
  ViewEncapsulation,
  booleanAttribute,
  createComponent,
  inject,
  input,
} from '@angular/core';
import { RuMotion } from '../foundations/motion/motion';
import { RuShape } from '../foundations/shape';

/** Holds the global skeleton CSS, shared by the block and the in-place directive. Never rendered. */
@Component({
  selector: 'ru-skeleton-styles',
  template: '',
  styleUrl: './skeleton.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RuSkeletonStyles {}

@Injectable({ providedIn: 'root' })
class RuSkeletonStyleLoader {
  private readonly injector = inject(EnvironmentInjector);
  private ref?: ComponentRef<RuSkeletonStyles>;

  load(): void {
    this.ref ??= createComponent(RuSkeletonStyles, { environmentInjector: this.injector });
  }
}

/**
 * - `sweep`: a soft light runs across, in reading direction.
 * - `pulse`: the placeholder slowly dims and brightens.
 */
export type RuSkeletonVariant = 'sweep' | 'pulse';

/** The radius family of the content that will replace it: text line, pill control, card, avatar. */
export type RuSkeletonShape = 'text' | 'pill' | 'card' | 'circle';

/**
 * A placeholder block while content loads: a −1 field with the same G2 corners as the content
 * it stands for. Size it with CSS. At Instant it stays still.
 *
 *   <ru-skeleton shape="circle" />
 *   <ru-skeleton shape="text" style="width: 60%" />
 */
@Component({
  selector: 'ru-skeleton',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [RuShape],
  host: {
    class: 'ru-skeleton',
    'aria-hidden': 'true',
    'data-layer': '-1',
    '[attr.data-form]': 'shape()',
    '[attr.data-variant]': 'variant()',
    '[attr.data-still]': 'motion.instant() ? "" : null',
  },
})
export class RuSkeleton {
  readonly shape = input<RuSkeletonShape>('text');
  readonly variant = input<RuSkeletonVariant>('sweep');

  protected readonly motion = inject(RuMotion);

  constructor() {
    inject(RuSkeletonStyleLoader).load();
  }
}

/**
 * Turns real content into its own placeholder while `ruSkeleton` is true: text goes clear, children
 * hide and the element paints as a −1 field with a sweep. Size and corners are the content's own,
 * so nothing shifts when it loads. Shaped elements keep their G2 outline.
 *
 *   <h3 [ruSkeleton]="loading()">{{ name() }}</h3>
 *   <button ruButton [ruSkeleton]="loading()">Follow</button>
 */
@Directive({
  selector: '[ruSkeleton]',
  host: {
    '[attr.data-skeleton]': 'loading() ? "" : null',
    '[attr.data-still]': 'loading() && motion.instant() ? "" : null',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class RuSkeletonOf {
  readonly loading = input(false, { alias: 'ruSkeleton', transform: booleanAttribute });

  protected readonly motion = inject(RuMotion);

  constructor() {
    inject(RuSkeletonStyleLoader).load();
  }
}
