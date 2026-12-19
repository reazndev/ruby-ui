import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  input,
  type OnChanges,
  type SimpleChanges,
  viewChild,
} from '@angular/core';

import { loadEffectStyles } from './styles';
import { playSwap, snapshotSwap } from './swap';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';

/**
 * Swaps the projected content when `key` changes: the old content leaves and the new one arrives
 * in `direction` (1 forward, -1 back, 0 cross-fade), and the slot's width follows. Use it for
 * button labels, icon swaps (copy → check) and panels.
 *
 *   <ruby-content-swap [key]="copied()" [direction]="0">
 *     @if (copied()) { Copied } @else { Copy }
 *   </ruby-content-swap>
 */
@Component({
  selector: 'ruby-content-swap',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span
    #body
    class="ruby-swap-body"
    ><ng-content
  /></span>`,
  host: { class: 'ruby-content-swap', '[attr.data-axis]': 'axis()' },
})
export class RubyContentSwap implements OnChanges {
  readonly key = input.required<unknown>();
  readonly direction = input(1);
  readonly axis = input<'x' | 'y'>('x');
  /** Travel distance as a CSS length. */
  readonly distance = input('12px');

  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly motion = inject(RubyMotion);

  constructor() {
    loadEffectStyles();
  }

  /** Runs before the projected content updates, so the old content can still be cloned. */
  ngOnChanges(changes: SimpleChanges): void {
    if (!Object.hasOwn(changes, 'key') || changes['key'].firstChange || this.motion.instant()) {
      return;
    }
    const body = this.body().nativeElement;
    const snap = snapshotSwap(this.host, body);
    afterNextRender(
      {
        write: () => {
          const dir = Math.sign(this.direction());
          playSwap(this.host, body, snap, {
            dir,
            axis: this.axis(),
            distance: this.distance(),
            duration: this.motion.ms(dir !== 0 ? RUBY_DURATION.move : RUBY_DURATION.enter),
            easing: dir !== 0 ? RUBY_EASE.io : RUBY_EASE.out,
          });
        },
      },
      { injector: this.injector },
    );
  }
}
